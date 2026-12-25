import { describe, expect, test } from "bun:test";
import { TIER_QUOTAS } from "./tier";
import { findPack } from "./addons";

describe("package limits", () => {
  test("Free radar 250 m", () => expect(TIER_QUOTAS.free.radarRadiusM).toBe(250));
  test("Pro 50 scans, 1 km", () => { expect(TIER_QUOTAS.pro.monthlyScans).toBe(50); expect(TIER_QUOTAS.pro.radarRadiusM).toBe(1000); });
  test("Pro Plus 200 scans, 2 km", () => { expect(TIER_QUOTAS.proPlus.monthlyScans).toBe(200); expect(TIER_QUOTAS.proPlus.radarRadiusM).toBe(2000); });
});
test("free-roam views match the enforced 8 and 12", () => { expect(TIER_QUOTAS.pro.discoverMonthlyViews).toBe(8); expect(TIER_QUOTAS.proPlus.discoverMonthlyViews).toBe(12); });
describe("add-on prices", () => {
  test("1 roam 100₺", () => expect(findPack("roam1")?.priceTry).toBe(100));
  test("25 views 125₺", () => expect(findPack("view25")?.priceTry).toBe(125));
  test("100 views 250₺", () => expect(findPack("view100")?.priceTry).toBe(250));
});
