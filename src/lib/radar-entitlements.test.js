import { describe, expect, test } from "bun:test";
import { radarResultForTier } from "./radar-entitlements";

const place = { id: "place-1", name: "İşletme", lat: 41, lng: 29, adNeed: 90,
  reason: "web sitesi yok, düşük yorum sayısı", address: "Özel adres", phone: "555",
  website: "https://example.com", rating: 3, userRatingCount: 12, primaryType: "cafe",
  businessStatus: "OPERATIONAL", openNow: true };

describe("server radar entitlements", () => {
  test("Free gets map identity and score, never paid details or revealing reason", () => {
    const result = radarResultForTier(place, "free", false);
    expect(result).toEqual({ id: "place-1", name: "İşletme", lat: 41, lng: 29,
      adNeed: 90, reason: "İşletme detayları Pro planda açılır." });
    expect(JSON.stringify(result)).not.toContain("Özel adres");
  });
  test("Pro retains business details", () => expect(radarResultForTier(place, "pro", false)).toEqual(place));
  test("Pro Plus retains business details", () => expect(radarResultForTier(place, "proPlus", false)).toEqual(place));
  test("current staff retain unlimited-tier details", () => expect(radarResultForTier(place, "free", true)).toEqual(place));
  test("missing or unknown tier fails closed", () => {
    for (const tier of [null, undefined, "admin", "unknown"]) {
      expect(radarResultForTier(place, tier, false).phone).toBeUndefined();
    }
  });
});