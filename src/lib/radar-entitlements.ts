import type { RadarPlace } from "./radar.functions";

/** Only explicit, server-read paid entitlements unlock business details. */
export function radarResultForTier(place: RadarPlace, tier: unknown, staff: boolean): RadarPlace {
  if (staff || tier === "pro" || tier === "proPlus") return place;
  return { id: place.id, name: place.name, lat: place.lat, lng: place.lng,
    adNeed: place.adNeed, reason: "İşletme detayları Pro planda açılır." };
}