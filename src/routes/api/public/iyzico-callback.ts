import { createFileRoute } from "@tanstack/react-router";
import { validIyzicoToken, canRetrieveIyzico, matchesIyzicoPayment } from "@/lib/iyzico-security";

/**
 * iyzico ödeme dönüşü. Token iyzico'dan sunucu tarafında doğrulanır;
 * yalnız yerel bekleyen siparişe bağlı token için doğrulama yapılır.
 */
export const Route = createFileRoute("/api/public/iyzico-callback")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const url = new URL(request.url);
        const plan = url.searchParams.get("plan");
        const slug = plan === "pro-plus" ? "pro-plus" : "pro";
        const path = plan === "addon" ? "/store" : `/plans/${slug}`;
        const form = await request.formData().catch(() => null);
        const token = form?.get("token");
        const back = (q: string) =>
          new Response(null, { status: 303, headers: { location: `${url.origin}${path}?payment=${q}`, "Cache-Control": "no-store" } });
        if (!validIyzicoToken(token)) return back("fail");

        const { retrieveIyzicoPayment, iyzicoTokenHash } = await import("@/lib/payments.server");
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const hash = iyzicoTokenHash(token);
        const { data: order, error: lookupError } = await supabaseAdmin.from("payment_orders")
          .select("merchant_oid, provider, provider_order_id, status, amount_try, tier")
          .eq("provider", "iyzico").eq("provider_order_id", hash).eq("status", "pending").maybeSingle();
        if (lookupError || !canRetrieveIyzico(order, hash)) return back("fail");
        const result = await retrieveIyzicoPayment(token);
        if (!result || result.merchantOid !== order.merchant_oid) return back("fail");
        if (result.paid) {
          if (!matchesIyzicoPayment(order, result)) return back("fail");
          const { error } = await supabaseAdmin.rpc("apply_paid_order", { _merchant_oid: order.merchant_oid });
          if (error) {
            console.error("[iyzico] verified fulfilment failed");
            return back("fail");
          }
          return back("success");
        }
        await supabaseAdmin
          .from("payment_orders")
          .update({ failed_reason: (result.reason ?? "iyzico: ödeme tamamlanmadı").slice(0, 300) })
          .eq("merchant_oid", order.merchant_oid)
          .eq("provider", "iyzico")
          .eq("provider_order_id", hash)
          .eq("status", "pending");
        return back("pending");
      },
    },
  },
});
