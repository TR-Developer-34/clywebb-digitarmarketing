import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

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
  .inputValidator((d: { lat: number; lng: number; radius?: number }) => {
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
    const radius = Math.min(Math.max(d.radius ?? 50000, 100), 50000);
    return { lat: d.lat, lng: d.lng, radius };
  })
  .handler(async ({ data }) => {
    const apiKey = process.env.GOOGLE_MAPS_API_KEY;
    const lovableKey = process.env.LOVABLE_API_KEY;
    if (!apiKey || !lovableKey) {
      throw new Error("Google Maps connector not configured");
    }

    const url =
      "https://connector-gateway.lovable.dev/google_maps/places/v1/places:searchNearby";

    const body = {
      includedTypes: [
        "restaurant",
        "cafe",
        "bakery",
        "bar",
        "store",
        "clothing_store",
        "beauty_salon",
        "hair_care",
        "dentist",
        "doctor",
        "gym",
        "lodging",
        "car_repair",
        "real_estate_agency",
      ],
      maxResultCount: 20,
      locationRestriction: {
        circle: {
          center: { latitude: data.lat, longitude: data.lng },
          radius: data.radius,
        },
      },
    };

    const res = await fetch(url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${lovableKey}`,
        "X-Connection-Api-Key": apiKey,
        "Content-Type": "application/json",
        "X-Goog-FieldMask":
          "places.id,places.displayName,places.formattedAddress,places.location,places.rating,places.userRatingCount,places.primaryType,places.websiteUri,places.nationalPhoneNumber,places.businessStatus,places.currentOpeningHours.openNow",
      },
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      const text = await res.text();
      console.error(`Places API error ${res.status}: ${text}`);
      throw new Error("Business search temporarily unavailable.");
    }
    const json = (await res.json()) as {
      places?: Array<{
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
      }>;
    };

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

    return { places };
  });
