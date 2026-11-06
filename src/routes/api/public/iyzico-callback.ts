import { createFileRoute } from "@tanstack/react-router";

/**
 * iyzico ödeme dönüşü. Token iyzico'dan sunucu tarafında doğrulanır;
 * başarılıysa paket otomatik yükselir, değilse sipariş "Bekliyor" kalır ve yönetici onayı bekler.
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
        const token = String(form?.get("token") ?? "");
        const back = (q: string) =>
          new Response(null, { status: 303, headers: { location: `${url.origin}${path}?payment=${q}` } });
        if (!token || token.length > 200) return back("fail");

        const { retrieveIyzicoPayment } = await import("@/lib/payments.server");
        const result = await retrieveIyzicoPayment(token);
        if (!result) return back("fail");

        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        if (result.paid) {
          const { error } = await supabaseAdmin.rpc("apply_paid_order", { _merchant_oid: result.merchantOid });
          if (error) console.error("[iyzico] apply_paid_order failed:", error.message);
          return back("success");
        }
        await supabaseAdmin
          .from("payment_orders")
          .update({ failed_reason: (result.reason ?? "iyzico: ödeme tamamlanmadı").slice(0, 300) })
          .eq("merchant_oid", result.merchantOid)
          .eq("status", "pending");
        return back("pending");
      },
    },
  },
});
