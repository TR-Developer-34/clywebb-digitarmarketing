import { createServerFn } from "@tanstack/react-start";
import { getRequestHeaders, getRequestIP } from "@tanstack/react-start/server";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

type Geo = {
  ip: string | null;
  country: string | null;
  region: string | null;
  city: string | null;
  latitude: number | null;
  longitude: number | null;
};

/** Proxy/CDN başlıklarından gerçek istemci IP'sini çıkarır. */
function resolveIp(h: Headers): string | null {
  const direct =
    h.get("cf-connecting-ip") ??
    h.get("true-client-ip") ??
    h.get("x-real-ip") ??
    null;
  if (direct) return direct.trim();

  const xff = h.get("x-forwarded-for");
  if (xff) {
    const first = xff.split(",")[0]?.trim();
    if (first) return first;
  }
  try {
    return getRequestIP({ xForwardedFor: true }) ?? null;
  } catch {
    return null;
  }
}

const isPrivate = (ip: string | null) =>
  !ip ||
  ip === "::1" ||
  ip.startsWith("127.") ||
  ip.startsWith("10.") ||
  ip.startsWith("192.168.") ||
  /^172\.(1[6-9]|2\d|3[01])\./.test(ip);

/** CDN coğrafi başlıkları + gerekirse IP tabanlı arama ile konumu çözer. */
async function resolveGeo(h: Headers, ip: string | null): Promise<Geo> {
  const cfCountry = h.get("cf-ipcountry");
  const cfCity = h.get("cf-ipcity");
  const cfRegion = h.get("cf-region");
  const cfLat = h.get("cf-iplatitude");
  const cfLng = h.get("cf-iplongitude");

  const geo: Geo = {
    ip,
    country: cfCountry && cfCountry !== "XX" ? cfCountry : null,
    region: cfRegion,
    city: cfCity,
    latitude: cfLat ? Number(cfLat) : null,
    longitude: cfLng ? Number(cfLng) : null,
  };

  const incomplete = !geo.city || !geo.country || geo.latitude === null;
  if (incomplete && !isPrivate(ip)) {
    try {
      const res = await fetch(`https://ipapi.co/${ip}/json/`, {
        headers: { accept: "application/json" },
      });
      if (res.ok) {
        const j = (await res.json()) as Record<string, unknown>;
        if (!j["error"]) {
          geo.country = (j["country_name"] as string) ?? geo.country;
          geo.region = (j["region"] as string) ?? geo.region;
          geo.city = (j["city"] as string) ?? geo.city;
          if (typeof j["latitude"] === "number") geo.latitude = j["latitude"];
          if (typeof j["longitude"] === "number") geo.longitude = j["longitude"];
        }
      }
    } catch {
      // konum çözülemezse IP yine de kaydedilir
    }
  }

  if (Number.isNaN(geo.latitude)) geo.latitude = null;
  if (Number.isNaN(geo.longitude)) geo.longitude = null;
  return geo;
}

/**
 * Giriş/kayıt olayını sunucu tarafında, gerçek istek IP'si ve konumuyla kaydeder.
 * İstemciden gelen IP verisine güvenilmez.
 */
export const recordAccess = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { action: "sign_in" | "sign_up" | "page_view"; userAgent?: string; path?: string }) => {
    if (input?.action !== "sign_in" && input?.action !== "sign_up" && input?.action !== "page_view") {
      throw new Error("Invalid action");
    }
    const path = typeof input.path === "string" && input.path.startsWith("/") ? input.path.slice(0, 200) : null;
    return { action: input.action, userAgent: (input.userAgent ?? "").slice(0, 400), path };
  })
  .handler(async ({ data, context }): Promise<{ ok: boolean }> => {
    const headers = getRequestHeaders() as unknown as Headers;
    const ip = resolveIp(headers);
    const geo = await resolveGeo(headers, ip);

    const { error } = await context.supabase.from("access_logs").insert({
      user_id: context.userId,
      action: data.action,
      path: data.path,
      ip_address: geo.ip,
      country: geo.country,
      region: geo.region,
      city: geo.city,
      latitude: geo.latitude,
      longitude: geo.longitude,
      user_agent: data.userAgent || headers.get("user-agent") || null,
    });

    if (error) {
      console.error("[access-log] insert failed:", error.message);
      return { ok: false };
    }
    return { ok: true };
  });
