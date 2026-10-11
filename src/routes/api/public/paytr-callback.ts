import { createFileRoute } from "@tanstack/react-router";

/**
 * PayTR ödeme bildirimi. İmza doğrulanmadan hiçbir işlem yapılmaz.
 * PayTR yalnızca gövdesi "OK" olan bir yanıt bekler.
 */
export const Route = createFileRoute("/api/public/paytr-callback")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const form = await request.formData();
        const merchant_oid = String(form.get("merchant_oid") ?? "");
        const status = String(form.get("status") ?? "");
        const total_amount = String(form.get("total_amount") ?? "");
        const hash = String(form.get("hash") ?? "");
        const failed_reason_msg = String(form.get("failed_reason_msg") ?? "");

        const { verifyPaytrCallback } = await import("@/lib/payments.server");
        if (!merchant_oid || !verifyPaytrCallback({ merchant_oid, status, total_amount, hash })) {
          console.error("[paytr] invalid callback signature");
          return new Response("PAYTR notification failed: bad hash", { status: 400 });
        }

        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        if (status === "success") {
          const { error } = await supabaseAdmin.rpc("apply_paid_order", {
            _merchant_oid: merchant_oid,
          });
          if (error) console.error("[paytr] apply_paid_order failed:", error.message);
        } else {
          await supabaseAdmin
            .from("payment_orders")
            .update({ failed_reason: failed_reason_msg || "PayTR: ödeme tamamlanmadı" })
            .eq("merchant_oid", merchant_oid)
            .eq("status", "pending"); // Bekliyor kalır, yönetici onayı beklenir
        }
        return new Response("OK");
      },
    },
  },
});
