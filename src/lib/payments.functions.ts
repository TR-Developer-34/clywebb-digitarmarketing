import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export type PaidTier = "pro" | "proPlus";
export type Provider = "paytr" | "paypal" | "iyzico";

type CheckoutInput = { tier: PaidTier; provider: Provider; origin: string };

/** Ödeme sağlayıcılarının kullanılabilirliği (anahtar tanımlı mı). */
export const getPaymentOptions = createServerFn({ method: "GET" }).handler(async () => {
  const { isPaypalConfigured, isPaytrConfigured, isIyzicoConfigured } = await import("@/lib/payments.server");
  return { paytr: isPaytrConfigured(), paypal: isPaypalConfigured(), iyzico: isIyzicoConfigured() };
});

/** Ödeme başlatır ve sağlayıcının güvenli ödeme sayfasına yönlendirme adresi döner. */
export const startCheckout = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: CheckoutInput) => {
    if (!input || !["pro", "proPlus"].includes(input.tier)) throw new Error("Geçersiz paket");
    if (!["paytr", "paypal", "iyzico"].includes(input.provider)) throw new Error("Geçersiz sağlayıcı");
    if (!/^https?:\/\//.test(input.origin ?? "")) throw new Error("Geçersiz adres");
    return input;
  })
  .handler(async ({ data, context }): Promise<{ url: string } | { error: string }> => {
    const payments = await import("@/lib/payments.server");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const merchantOid = payments.newMerchantOid();
    const slug = data.tier === "pro" ? "pro" : "pro-plus";

    const { error: insErr } = await supabaseAdmin.from("payment_orders").insert({
      user_id: context.userId,
      merchant_oid: merchantOid,
      provider: data.provider,
      tier: data.tier,
      amount_try: payments.TIER_PRICE_TRY[data.tier],
    });
    if (insErr) {
      console.error("[payments] order insert failed:", insErr.message);
      return { error: "order_failed" };
    }

    if (data.provider === "paypal") {
      const res = await payments.createPaypalCheckout({
        tier: data.tier,
        merchantOid,
        returnUrl: `${data.origin}/plans/${slug}?paypal=return`,
        cancelUrl: `${data.origin}/plans/${slug}?payment=cancel`,
      });
      return "error" in res ? { error: res.error } : { url: res.url };
    }

    const req = getRequest();
    const ip =
      req?.headers.get("cf-connecting-ip") ??
      req?.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
      "1.1.1.1";
    const email = String(context.claims["email"] ?? "musteri@clywebb.io");

    if (data.provider === "iyzico") {
      const r = await payments.createIyzicoCheckout({
        tier: data.tier,
        merchantOid,
        userId: context.userId,
        email,
        userIp: ip,
        callbackUrl: `${data.origin}/api/public/iyzico-callback?plan=${slug}`,
      });
      return "error" in r ? { error: r.error } : { url: r.url };
    }

    const res = await payments.createPaytrCheckout({
      tier: data.tier,
      merchantOid,
      email,
      userIp: ip,
      userName: email.split("@")[0] ?? "ClyWebb",
      okUrl: `${data.origin}/plans/${slug}?payment=success`,
      failUrl: `${data.origin}/plans/${slug}?payment=fail`,
    });
    return "error" in res ? { error: res.error } : { url: res.url };
  });

/** PayPal dönüşünde ödemeyi tahsil eder ve paketi yükseltir. */
export const capturePaypal = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { orderId: string }) => {
    if (!input?.orderId) throw new Error("Geçersiz istek");
    return input;
  })
  .handler(async ({ data, context }): Promise<{ ok: boolean; tier?: string }> => {
    const payments = await import("@/lib/payments.server");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const res = await payments.capturePaypalOrder(data.orderId);
    if (!res.ok) {
      console.error("[payments] paypal capture failed:", res.error);
      return { ok: false };
    }
    const { data: order } = await supabaseAdmin
      .from("payment_orders")
      .select("user_id, tier")
      .eq("merchant_oid", res.merchantOid)
      .maybeSingle();
    if (!order || order.user_id !== context.userId) return { ok: false };

    const { error } = await supabaseAdmin.rpc("apply_paid_order", {
      _merchant_oid: res.merchantOid,
    });
    if (error) {
      console.error("[payments] apply_paid_order failed:", error.message);
      return { ok: false };
    }
    return { ok: true, tier: order.tier };
  });

/** Kullanıcının son ödeme kaydının durumu (PayTR dönüşünde kontrol için). */
export const getLatestOrder = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data } = await context.supabase
      .from("payment_orders")
      .select("merchant_oid, tier, status, created_at")
      .eq("user_id", context.userId)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    return data ?? null;
  });
