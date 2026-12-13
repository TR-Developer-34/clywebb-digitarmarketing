import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";

// Explicit ephemeral session only. Seed purchased credits in the test account, never a real account.
const phase = process.env.RADAR_CREDIT_TEST_PHASE;
const active = (name) => phase === name && process.env.SECURITY_TEST_SESSION ? test : test.skip;
async function rpc(name, body = {}) {
  const session = JSON.parse(readFileSync(process.env.SECURITY_TEST_SESSION, "utf8"));
  const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const key = process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_PUBLISHABLE_KEY;
  const response = await fetch(`${url}/rest/v1/rpc/${name}`, { method: "POST",
    headers: { apikey: key, Authorization: `Bearer ${session.access_token}`, "Content-Type": "application/json" },
    body: JSON.stringify(body) });
  expect(response.ok).toBe(true);
  return response.json();
}
active("initial")("Free starts with 10 business credits", async () => {
  const balance = await rpc("get_my_radar_credits");
  expect(balance.limit).toBe(10);
  expect(balance.packageRemaining).toBe(10);
});
active("initial")("12 new businesses are capped at 10 and duplicates cost nothing", async () => {
  const ids = Array.from({ length: 12 }, (_, i) => `credit-test-business-${i}`);
  const result = await rpc("consume_radar_businesses", { _place_ids: [...ids, ids[0]] });
  expect(result.allowed).toHaveLength(10);
  expect(result.packageCharged).toBe(10);
  expect(result.addonCharged).toBe(0);
  expect(result.blocked).toBe(2);
  const repeat = await rpc("consume_radar_businesses", { _place_ids: ids });
  expect(repeat.allowed).toHaveLength(10);
  expect(repeat.packageCharged + repeat.addonCharged).toBe(0);
  expect((await rpc("get_my_radar_credits")).remaining).toBe(0);
});
active("addon")("parallel new unlocks cannot overspend two purchased credits", async () => {
  const results = await Promise.all(["a", "b", "c"].map(id => rpc("consume_radar_businesses", {
    _place_ids: [`credit-test-extra-${id}`],
  })));
  expect(results.reduce((n, r) => n + r.addonCharged, 0)).toBe(2);
  expect(results.reduce((n, r) => n + r.allowed.length, 0)).toBe(2);
  const balance = await rpc("get_my_radar_credits");
  expect(balance.addonRemaining).toBe(0);
  expect(balance.packageRemaining).toBe(0);
});
active("reset")("old monthly usage does not reduce the current month", async () => {
  const balance = await rpc("get_my_radar_credits");
  expect(balance.packageRemaining).toBe(10);
  expect(balance.addonRemaining).toBe(3);
  const result = await rpc("consume_radar_businesses", { _place_ids: ["credit-test-next-month"] });
  expect(result.packageCharged).toBe(1);
  expect(result.addonCharged).toBe(0);
});
active("pro")("Pro has 50 monthly businesses", async () => expect((await rpc("get_my_radar_credits")).limit).toBe(50));
active("plus")("Pro Plus has 200 monthly businesses", async () => expect((await rpc("get_my_radar_credits")).limit).toBe(200));
active("staff")("staff unlock without spending monthly or extra credits", async () => {
  const before = await rpc("get_my_radar_credits");
  expect(before.unlimited).toBe(true);
  const result = await rpc("consume_radar_businesses", { _place_ids: ["credit-test-staff"] });
  expect(result.allowed).toEqual(["credit-test-staff"]);
  expect(result.packageCharged + result.addonCharged).toBe(0);
  const after = await rpc("get_my_radar_credits");
  expect(after.used).toBe(before.used);
  expect(after.addonRemaining).toBe(before.addonRemaining);
});