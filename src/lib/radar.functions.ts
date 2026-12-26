import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { radarResultForTier } from "@/lib/radar-entitlements";
import { unlockRadarResults, unlockDiscoverResults } from "@/lib/radar-credit-rules";

export type RadarPlace = {
  id: string;
  name: string;
  lat: number;
  lng: number;
  address?: string;
  rating?: number;
  userRatingCount?: number;
  primaryType?: string;
  website?: string;
  phone?: string;
  /** OPERATIONAL | CLOSED_TEMPORARILY | CLOSED_PERMANENTLY */
  businessStatus?: string;
  openNow?: boolean;
  adNeed: number; // 0-100 percentage
  reason: string;
};

function computeAdNeed(p: {
  rating?: number;
  userRatingCount?: number;
  website?: string;
  primaryType?: string;
}): { score: number; reason: string } {
  let score = 50;
  const reasons: string[] = [];

  if (!p.website) {
    score += 25;
    reasons.push("web sitesi yok");
  } else {
    score -= 10;
  }
  if (!p.userRatingCount || p.userRatingCount < 30) {
    score += 15;
    reasons.push("düşük yorum sayısı");
  } else if (p.userRatingCount > 300) {
    score -= 15;
  }
  if (p.rating !== undefined) {
    if (p.rating < 4.0) {
      score += 12;
      reasons.push("zayıf puan");
    } else if (p.rating >= 4.6) {
      score -= 10;
    }
  }

  score = Math.max(5, Math.min(98, Math.round(score)));
  const reason =
    reasons.length > 0
      ? reasons.slice(0, 2).join(", ")
      : "iyi konumda, optimize edilebilir";
  return { score, reason };
}

export const searchNearbyBusinesses = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { lat: number; lng: number; radius?: number; purpose?: "radar" | "discover" }) => {
    if (
      typeof d.lat !== "number" ||
      typeof d.lng !== "number" ||
      d.lat < -90 ||
      d.lat > 90 ||
      d.lng < -180 ||
      d.lng > 180
    ) {
      throw new Error("Invalid coordinates");
    }
    if (d.purpose !== undefined && d.purpose !== "radar" && d.purpose !== "discover") throw new Error("Invalid search purpose");
    const radius = Math.min(Math.max(d.radius ?? 50000, 100), 50000);
    return { lat: d.lat, lng: d.lng, radius, purpose: d.purpose ?? "radar" };
  })
  .handler(async ({ data: input, context }) => {
    const { enforceActionGuard } = await import("@/lib/guard.server");
    await enforceActionGuard(context.supabase, "radar");
    // Paket yarıçap sınırını sunucuda uygula (istemciye güvenme).
    const { data: tierData, error: tierError } = await context.supabase.rpc("get_my_tier");
    const { data: staff, error: staffError } = await context.supabase.rpc("is_staff");
    if (tierError || staffError) throw new Error("Paket hakları doğrulanamadı.");
    const maxR = staff ? 50000 : tierData === "proPlus" ? 2000 : tierData === "pro" ? 1000 : 250;
    const data = { ...input, radius: Math.min(input.radius, maxR) };
    const apiKey = process.env.GOOGLE_MAPS_API_KEY;
    const lovableKey = process.env.LOVABLE_API_KEY;
    if (!apiKey || !lovableKey) {
      throw new Error("Google Maps connector not configured");
    }

    const url =
      "https://connector-gateway.lovable.dev/google_maps/places/v1/places:searchNearby";

    // Google tek aramada en fazla 20 sonuç döndürür. Daha fazla dükkan yakalamak için
    // alanı merkez + çevre halkası alt dairelere bölüp, türleri gruplara ayırıp
    // her kombinasyonu ayrı (yakınlığa göre sıralı) arıyoruz, sonra birleştiriyoruz.
    const TYPE_GROUPS: string[][] = [
      ["restaurant", "cafe", "bakery", "bar", "meal_takeaway", "fast_food_restaurant", "coffee_shop", "ice_cream_shop"],
      ["store", "clothing_store", "shoe_store", "jewelry_store", "electronics_store", "furniture_store", "home_goods_store", "hardware_store", "book_store", "florist", "pet_store", "grocery_store", "supermarket", "convenience_store"],
      ["beauty_salon", "hair_care", "barber_shop", "nail_salon", "spa", "gym", "dentist", "doctor", "pharmacy", "veterinary_care", "physiotherapist"],
      ["lodging", "car_repair", "car_wash", "car_dealer", "real_estate_agency", "travel_agency", "insurance_agency", "lawyer", "accounting", "laundry", "electrician", "plumber"],
    ];
    type Raw = {
      id: string;
      displayName?: { text?: string };
      formattedAddress?: string;
      location?: { latitude: number; longitude: number };
      rating?: number;
      userRatingCount?: number;
      primaryType?: string;
      websiteUri?: string;
      nationalPhoneNumber?: string;
      businessStatus?: string;
      currentOpeningHours?: { openNow?: boolean };
    };

    const R = data.radius;
    const points: Array<{ lat: number; lng: number; r: number }> = [{ lat: data.lat, lng: data.lng, r: R > 1500 ? R * 0.45 : R }];
    if (R > 1500) {
      const ringCount = R > 6000 ? 8 : 6;
      const d = R * 0.6;
      for (let i = 0; i < ringCount; i++) {
        const a = (2 * Math.PI * i) / ringCount;
        const dLat = (d * Math.cos(a)) / 111320;
        const dLng = (d * Math.sin(a)) / (111320 * Math.cos((data.lat * Math.PI) / 180));
        points.push({ lat: data.lat + dLat, lng: data.lng + dLng, r: R * 0.45 });
      }
    }

    const fieldMask =
      "places.id,places.displayName,places.formattedAddress,places.location,places.rating,places.userRatingCount,places.primaryType,places.websiteUri,places.nationalPhoneNumber,places.businessStatus,places.currentOpeningHours.openNow";

    const one = async (pt: { lat: number; lng: number; r: number }, types: string[]): Promise<Raw[]> => {
      try {
        const res = await fetch(url, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${lovableKey}`,
            "X-Connection-Api-Key": apiKey,
            "Content-Type": "application/json",
            "X-Goog-FieldMask": fieldMask,
          },
          body: JSON.stringify({
            includedTypes: types,
            maxResultCount: 20,
            rankPreference: "DISTANCE",
            locationRestriction: { circle: { center: { latitude: pt.lat, longitude: pt.lng }, radius: Math.max(100, pt.r) } },
          }),
        });
        if (!res.ok) {
          console.error(`Places API error ${res.status}: ${await res.text()}`);
          return [];
        }
        const j = (await res.json()) as { places?: Raw[] };
        return j.places ?? [];
      } catch (e) {
        console.error("Places fetch failed", e);
        return [];
      }
    };

    const jobs: Array<() => Promise<Raw[]>> = [];
    for (const pt of points) for (const g of TYPE_GROUPS) jobs.push(() => one(pt, g));
    // 6'lı paralel gruplar halinde çalıştır
    const results: Raw[] = [];
    for (let i = 0; i < jobs.length; i += 6) {
      const batch = await Promise.all(jobs.slice(i, i + 6).map((f) => f()));
      batch.forEach((b) => results.push(...b));
    }
    if (results.length === 0) throw new Error("Business search temporarily unavailable.");
    const seen = new Map<string, Raw>();
    for (const p of results) if (p.id && !seen.has(p.id)) seen.set(p.id, p);
    const json = { places: [...seen.values()] };

    const places: RadarPlace[] = (json.places ?? [])
      .filter((p) => p.location)
      .map((p) => {
        const { score, reason } = computeAdNeed({
          rating: p.rating,
          userRatingCount: p.userRatingCount,
          website: p.websiteUri,
          primaryType: p.primaryType,
        });
        return {
          id: p.id,
          name: p.displayName?.text ?? "—",
          lat: p.location!.latitude,
          lng: p.location!.longitude,
          address: p.formattedAddress,
          rating: p.rating,
          userRatingCount: p.userRatingCount,
          primaryType: p.primaryType,
          website: p.websiteUri,
          phone: p.nationalPhoneNumber,
          businessStatus: p.businessStatus,
          openNow: p.currentOpeningHours?.openNow,
          adNeed: score,
          reason,
        };
      });

    // Refunded add-on purchases lose their credits before anything is debited.
    try {
      const { reconcileAddonRefunds } = await import("@/lib/payments.server");
      await reconcileAddonRefunds(context.userId);
    } catch {
      console.error("[radar] add-on refund check failed");
    }
    // Guard and provider success precede all quota debits. Discover caps and debits atomically.
    const projected = places.sort((a, b) => b.adNeed - a.adNeed).map((place) => radarResultForTier(place, tierData, staff === true));
    if (input.purpose === "discover") {
      return unlockDiscoverResults(projected, async (ids) => {
        const { data: charged, error } = await context.supabase.rpc("consume_discover_businesses", { _place_ids: ids });
        if (error) {
          if (error.message.includes("discover quota exhausted")) throw new Error("Serbest gezinme hakkınız bitti.");
          if (error.message.includes("radar credits exhausted")) throw new Error("Yeni işletme hakkınız bitti; gezinme hakkınız kullanılmadı.");
          throw new Error("Keşfet kredi kontrolü tamamlanamadı; haklar kullanılmadı.");
        }
        return charged;
      });
    }
    const result = await unlockRadarResults(
      projected,
      async (ids) => {
        const { data: credits, error } = await context.supabase.rpc("consume_radar_businesses", { _place_ids: ids });
        if (error) throw new Error("Radar kredi kontrolü tamamlanamadı; sonuçlar açılmadı.");
        return credits;
      },
    );
    return { ...result, discover: null };
  });
