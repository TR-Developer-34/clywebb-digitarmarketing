import { expect, test } from "bun:test";
import { unlockRadarResults } from "./radar-credit-rules";

test("only businesses unlocked within remaining credits reach the caller", async () => {
  const result = await unlockRadarResults([{ id: "a" }, { id: "b" }, { id: "c" }], async () => ({
    allowed: ["a"], packageCharged: 1, addonCharged: 0, blocked: 2, unlimited: false,
  }));
  expect(result.places).toEqual([{ id: "a" }]);
  expect(result.credits.packageCharged).toBe(1);
});
test("duplicate businesses are submitted once", async () => {
  let ids;
  await unlockRadarResults([{ id: "a" }, { id: "a" }], async (input) => {
    ids = input;
    return { allowed: ["a"], packageCharged: 1, addonCharged: 0, blocked: 0, unlimited: false };
  });
  expect(ids).toEqual(["a"]);
});
test("failed or empty provider results do not spend credits", async () => {
  let charged = false;
  await expect(unlockRadarResults([], async () => { charged = true; })).rejects.toThrow();
  expect(charged).toBe(false);
});
test("exhausted credits return no locked business", async () => {
  await expect(unlockRadarResults([{ id: "locked" }], async () => ({
    allowed: [], packageCharged: 0, addonCharged: 0, blocked: 1, unlimited: false,
  }))).rejects.toThrow("Yeni işletme hakkınız bitti");
});
test("previously unlocked businesses return without charging again", async () => {
  const result = await unlockRadarResults([{ id: "known" }], async () => ({
    allowed: ["known"], packageCharged: 0, addonCharged: 0, blocked: 0, unlimited: false,
  }));
  expect(result.places).toEqual([{ id: "known" }]);
  expect(result.credits.packageCharged + result.credits.addonCharged).toBe(0);
});