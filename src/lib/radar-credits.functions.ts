import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { radarCreditBalanceSchema } from "@/lib/radar-credit-rules";

export const getRadarCredits = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const [{ data, error }, { data: history, error: historyError }] = await Promise.all([
      context.supabase.rpc("get_my_radar_credits"),
      context.supabase.from("radar_business_unlocks").select("place_id,source,created_at")
        .eq("user_id", context.userId).order("created_at", { ascending: false }).limit(5),
    ]);
    if (error || historyError) throw new Error("Radar kredi bakiyesi yüklenemedi.");
    return { ...radarCreditBalanceSchema.parse(data), history: history ?? [] };
  });