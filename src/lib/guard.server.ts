import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { guardDecisionSchema, guardWaitMessage, type GuardAction } from "./guard-rules";

/** Atomic, persistent admission; never hold a Worker open with a sleep. */
export async function enforceActionGuard(db: SupabaseClient<Database>, action: GuardAction) {
  const { data, error } = await db.rpc("check_action_guard", { _action: action });
  if (error) throw new Error("İşlem güvenliği kontrol edilemedi. Lütfen daha sonra tekrar deneyin.");
  const decision = guardDecisionSchema.parse(data);
  if (!decision.allowed) throw new Error(guardWaitMessage(decision.retrySeconds));
}
