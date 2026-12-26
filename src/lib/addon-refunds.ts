/** Decides, from iyzico's payment report, whether a paid add-on order was refunded or cancelled. */
export type IyzicoReportPayment = {
  paymentConversationId?: string;
  paymentRefundStatus?: string;
  cancels?: unknown[];
  itemTransactions?: { refunds?: unknown[] }[];
};
export type RefundDecision = "refunded" | "kept" | "unknown";

/** A paid add-on order is re-checked with the provider at most this often. */
export const REFUND_CHECK_INTERVAL_MS = 60 * 60 * 1000;
/** Orders older than this are no longer re-checked. */
export const REFUND_CHECK_WINDOW_MS = 365 * 24 * 60 * 60 * 1000;

const has = (list: unknown) => Array.isArray(list) && list.length > 0;

/** Only a report that names this exact order can decide; anything else stays "unknown". */
export function refundDecision(merchantOid: string, payments: IyzicoReportPayment[] | null | undefined): RefundDecision {
  if (!merchantOid || !Array.isArray(payments)) return "unknown";
  const own = payments.filter((p) => p && p.paymentConversationId === merchantOid);
  if (own.length === 0) return "unknown";
  const refunded = own.some(
    (p) =>
      p.paymentRefundStatus === "TOTALLY_REFUNDED" ||
      p.paymentRefundStatus === "PARTIALLY_REFUNDED" ||
      has(p.cancels) ||
      (Array.isArray(p.itemTransactions) && p.itemTransactions.some((t) => has(t?.refunds))),
  );
  if (refunded) return "refunded";
  return own.every((p) => p.paymentRefundStatus === "NOT_REFUNDED") ? "kept" : "unknown";
}

export function dueForRefundCheck(checkedAt: string | null, createdAt: string, now: number): boolean {
  if (now - Date.parse(createdAt) > REFUND_CHECK_WINDOW_MS) return false;
  return !checkedAt || now - Date.parse(checkedAt) >= REFUND_CHECK_INTERVAL_MS;
}
