import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export const getAccessLogs = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabase, userId } = context;

    const [{ data: isMod }, { data: isAdmin }] = await Promise.all([
      supabase.rpc("has_role", { _user_id: userId, _role: "moderator" }),
      supabase.rpc("has_role", { _user_id: userId, _role: "admin" }),
    ]);

    if (!isMod && !isAdmin) {
      throw new Error("Forbidden: moderator or admin required");
    }

    const { data: logs, error } = await supabase
      .from("access_logs")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(500);

    if (error) {
      console.error("access_logs query failed:", error);
      throw new Error("Unable to load access logs.");
    }

    const userIds = [...new Set((logs ?? []).map((l) => l.user_id))];
    const { data: profiles } = await supabase
      .from("profiles")
      .select("id, full_name")
      .in("id", userIds);

    const nameMap = new Map((profiles ?? []).map((p) => [p.id, p.full_name]));

    return {
      logs: (logs ?? []).map((l) => ({
        id: l.id,
        user_id: l.user_id,
        user_name: nameMap.get(l.user_id) ?? null,
        action: l.action,
        ip_address: l.ip_address,
        country: l.country,
        region: l.region,
        city: l.city,
        latitude: l.latitude,
        longitude: l.longitude,
        user_agent: l.user_agent,
        created_at: l.created_at,
      })),
    };
  });
