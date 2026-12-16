import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";

// Only run with an explicitly supplied test session and a fixture created for this test.
const enabled = Boolean(process.env.ACCESS_RETENTION_SESSION && process.env.ACCESS_RETENTION_OTHER_ID);
const live = enabled ? test : test.skip;
live("a logging action removes only the acting account's old records", async () => {
  const session = JSON.parse(readFileSync(process.env.ACCESS_RETENTION_SESSION, "utf8"));
  const base = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY || process.env.VITE_SUPABASE_PUBLISHABLE_KEY;
  const headers = { apikey: key, Authorization: `Bearer ${session.access_token}`, "Content-Type": "application/json" };
  const read = async id => {
    const response = await fetch(`${base}/rest/v1/access_logs?id=eq.${id}&select=id`, { headers });
    expect(response.ok).toBe(true);
    return response.json();
  };
  const other = process.env.ACCESS_RETENTION_OTHER_ID;
  expect(await read(other)).toHaveLength(1);
  const ownOld = "d45328ae-f7b8-4a33-a732-c5907e810b04";
  for (const [id, date] of [[ownOld, "2026-01-01T00:00:00Z"], ["d45328ae-f7b8-4a33-a732-c5907e810b05", new Date().toISOString()]]) {
    const response = await fetch(`${base}/rest/v1/access_logs`, {
      method: "POST", headers,
      body: JSON.stringify({ id, user_id: session.user_id, action: "security-retention-test", created_at: date }),
    });
    expect(response.ok).toBe(true);
  }
  expect(await read(ownOld)).toEqual([]);
  expect(await read(other)).toHaveLength(1);
});