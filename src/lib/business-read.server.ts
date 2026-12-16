import { createClient } from "@supabase/supabase-js";
import { getRequestHeader, setResponseHeader } from "@tanstack/react-start/server";
import type { Database } from "@/integrations/supabase/types";
import { catalogueBusinesses } from "./business-catalogue.server";
import { projectCatalogue, type Visibility, type CatalogueOverride } from "./business-visibility";

export async function readBusinessCatalogue(includeHidden: boolean) {
  setResponseHeader("Cache-Control", "private, no-store");
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"]!;
  const authorization = getRequestHeader("authorization");
  const client = createClient<Database>(process.env["SUPABASE_URL"]!, key, {
    auth: { persistSession: false, autoRefreshToken: false, storage: undefined },
    global: { fetch: (input, init) => {
      const headers = new Headers(init?.headers);
      if (authorization) headers.set("Authorization", authorization);
      else if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) headers.delete("Authorization");
      headers.set("apikey", key);
      return fetch(input, { ...init, headers });
    } },
  });
  let signedIn = false;
  let staff = false;
  if (authorization) {
    const token = authorization.startsWith("Bearer ") ? authorization.slice(7) : "";
    if (!token) throw new Error("İşletmeler yüklenemedi.");
    const { data, error } = await client.auth.getUser(token);
    if (error || !data.user) throw new Error("İşletmeler yüklenemedi.");
    signedIn = true;
    const role = await client.rpc("is_staff");
    if (role.error) throw new Error("İşletmeler yüklenemedi.");
    staff = role.data === true;
  }
  const catalogue = catalogueBusinesses();
  const ids = catalogue.map(row => row.id);
  const visibility: Visibility[] = [];
  let after = "";
  for (;;) {
    let query = client.rpc("get_business_visibility").in("business_id", ids).order("business_id").limit(200);
    if (after) query = query.gt("business_id", after);
    const page = await query;
    if (page.error) throw new Error("İşletmeler yüklenemedi.");
    const rows = page.data ?? [];
    if (!rows.length) break;
    visibility.push(...rows);
    after = rows[rows.length - 1]!.business_id;
  }
  const edits: CatalogueOverride[] = [];
  if (signedIn) {
    after = "";
    for (;;) {
      let query = client.rpc("get_business_overrides").in("business_id", ids).order("business_id").limit(200);
      if (after) query = query.gt("business_id", after);
      const page = await query;
      if (page.error) throw new Error("İşletmeler yüklenemedi.");
      const rows = page.data ?? [];
      if (!rows.length) break;
      edits.push(...rows);
      after = rows[rows.length - 1]!.business_id;
    }
  }
  return projectCatalogue(catalogue, visibility, edits, staff, includeHidden);
}