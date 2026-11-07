import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export type ServerTier = "free" | "pro" | "proPlus";

export type DiscoverStatus = {
  tier: ServerTier;
  used: number;
  limit: number;
  remaining: number;
};

const asTier = (v: unknown): ServerTier =>
  v === "pro" || v === "proPlus" ? v : "free";

const limitFor = (tier: ServerTier) => (tier === "proPlus" ? 12 : tier === "pro" ? 8 : 0);

/** Kullanıcının sunucu tarafında doğrulanmış abonelik paketi. */
export const getMyTier = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<{ tier: ServerTier }> => {
    const { data, error } = await context.supabase.rpc("get_my_tier");
    if (error) {
      console.error("[tier] get_my_tier failed:", error.message);
      return { tier: "free" };
    }
    return { tier: asTier(data) };
  });

/** Paket değiştirme — yalnızca moderatör/admin (RPC içinde doğrulanır). */
export const setUserTier = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { userId: string; tier: ServerTier }) => {
    if (!input?.userId || !["free", "pro", "proPlus"].includes(input.tier)) {
      throw new Error("Geçersiz istek");
    }
    return input;
  })
  .handler(async ({ data, context }): Promise<{ ok: true }> => {
    const { error } = await context.supabase.rpc("set_user_tier", {
      _target: data.userId,
      _tier: data.tier,
    });
    if (error) {
      console.error("[tier] set_user_tier failed:", error.message);
      throw new Error("Bu işlem için yetkiniz yok.");
    }
    return { ok: true };
  });

/** Serbest gezinme kotası — okuma (sunucu tarafı). */
export const getDiscoverStatus = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<DiscoverStatus> => {
    const { data: tierData } = await context.supabase.rpc("get_my_tier");
    const tier = asTier(tierData);
    const month = new Date().toISOString().slice(0, 7);
    const { data } = await context.supabase
      .from("discover_usage")
      .select("count")
      .eq("user_id", context.userId)
      .eq("month", month)
      .maybeSingle();
    const used = data?.count ?? 0;
    const limit = limitFor(tier);
    const { data: cred } = await context.supabase
      .from("user_credits")
      .select("roam_credits")
      .eq("user_id", context.userId)
      .maybeSingle();
    const bonus = cred?.roam_credits ?? 0;
    const { data: staff } = await context.supabase.rpc("is_staff");
    if (staff) return { tier, used: 0, limit: 9999, remaining: 9999 };
    return { tier, used, limit, remaining: Math.max(0, limit - used) + bonus };
  });

/** Serbest gezinme kotası — atomik tüketim; kota bitmişse allowed:false. */
export const consumeDiscoverView = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<DiscoverStatus & { allowed: boolean }> => {
    const { data, error } = await context.supabase.rpc("consume_discover_view");
    if (error) {
      console.error("[tier] consume_discover_view failed:", error.message);
      throw new Error("Kota kontrolü yapılamadı.");
    }
    const r = (data ?? {}) as Record<string, unknown>;
    const tier = asTier(r.tier);
    return {
      allowed: Boolean(r.allowed),
      tier,
      used: Number(r.used ?? 0),
      limit: Number(r.limit ?? limitFor(tier)),
      remaining: Number(r.remaining ?? 0),
    };
  });
