import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";

// Run only with an explicit ephemeral test session; never use a real user's token.
const enabled = Boolean(process.env.SECURITY_TEST_SESSION);
const testUserId = enabled ? JSON.parse(readFileSync(process.env.SECURITY_TEST_SESSION, "utf8")).user_id : "";
const staffPhase = process.env.SECURITY_TEST_STAFF === "true";
const integration = enabled && !staffPhase ? test : test.skip;
const staffIntegration = enabled && staffPhase ? test : test.skip;
async function request(path, body, method) {
  const session = JSON.parse(readFileSync(process.env.SECURITY_TEST_SESSION, "utf8"));
  const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const key = process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_PUBLISHABLE_KEY;
  const response = await fetch(`${url}/rest/v1/${path}`, {
    method: method || (body ? "POST" : "GET"),
    headers: { apikey: key, Authorization: `Bearer ${session.access_token}`,
      "Content-Type": "application/json", Prefer: "return=representation" },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  return { response, data: await response.json() };
}

integration("ordinary users receive hidden tombstones without business details", async () => {
  const { response, data } = await request("rpc/get_business_overrides", {});
  expect(response.ok).toBe(true);
  const hidden = data.find(row => row.business_id === "security-test-f634d963-hidden");
  expect(hidden).toBeDefined();
  expect(hidden.hidden).toBe(true);
  for (const field of ["name", "industry", "city", "phone", "email"]) expect(hidden[field]).toBeNull();
  const visible = data.find(row => row.business_id === "security-test-f634d963-visible");
  expect(visible.name).toBe("Security visible fixture");
  expect(visible.phone).toBeNull();
  expect(visible.email).toBeNull();
});

integration("nonstaff cannot read their own stored staff notifications", async () => {
  const { response, data } = await request("moderator_notifications?id=eq.6655d811-3519-4482-8f08-65c8b6d213da");
  expect(response.ok).toBe(true);
  expect(data).toEqual([]);
});

integration("nonstaff cannot grant beta membership", async () => {
  const { response } = await request("rpc/grant_role", {
    _target: testUserId, _role: "beta",
  });
  expect(response.ok).toBe(false);
});

integration("removed staff cannot mark stored notifications as read", async () => {
  const { response, data } = await request("moderator_notifications?id=eq.6655d811-3519-4482-8f08-65c8b6d213da",
    { read_at: new Date().toISOString() }, "PATCH");
  expect(response.ok).toBe(true);
  expect(data).toEqual([]);
});

staffIntegration("current moderators retain hidden business detail access", async () => {
  const { response, data } = await request("rpc/get_business_overrides", {});
  expect(response.ok).toBe(true);
  const hidden = data.find(row => row.business_id === "security-test-f634d963-hidden");
  expect(hidden.name).toBe("Security hidden fixture");
  expect(hidden.phone).toBe("555-secret");
});

staffIntegration("current moderators read their own notifications", async () => {
  const { response, data } = await request("moderator_notifications?id=eq.6655d811-3519-4482-8f08-65c8b6d213da");
  expect(response.ok).toBe(true);
  expect(data).toHaveLength(1);
});

staffIntegration("moderators cannot award themselves beta membership", async () => {
  const { response, data } = await request("rpc/grant_role", {
    _target: testUserId, _role: "beta",
  });
  expect(response.ok).toBe(false);
  expect(data.message).toBe("cannot grant own role");
});