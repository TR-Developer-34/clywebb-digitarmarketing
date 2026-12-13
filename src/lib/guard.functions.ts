import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export const getGuardIncidents = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: admin, error: roleError } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (roleError || admin !== true) throw new Error("Güvenlik raporları yalnızca admin hesaplarına açıktır.");
    const { data, error } = await context.supabase.from("guard_incidents")
      .select("id, user_id, action, level, retry_seconds, created_at")
      .order("created_at", { ascending: false }).limit(50);
    if (error) throw new Error("Güvenlik raporları yüklenemedi.");
    return data ?? [];
  });
