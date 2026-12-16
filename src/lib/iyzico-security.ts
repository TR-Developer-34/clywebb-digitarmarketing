export function validIyzicoToken(value: unknown): value is string {
  return typeof value === "string" && /^[A-Za-z0-9_-]{10,200}$/.test(value);
}

export type IyzicoLocalOrder = {
  merchant_oid: string; provider: string; provider_order_id: string | null;
  status: string; amount_try: number; tier: string;
};
export type IyzicoResult = { merchantOid: string; paid: boolean; currency?: string; price?: number; reason?: string };

export function canRetrieveIyzico(order: IyzicoLocalOrder | null, tokenHash: string): order is IyzicoLocalOrder {
  return Boolean(order && order.provider === "iyzico" && order.status === "pending" && order.provider_order_id === tokenHash);
}

export function matchesIyzicoPayment(order: IyzicoLocalOrder, result: IyzicoResult): boolean {
  return result.paid && result.merchantOid === order.merchant_oid && result.currency === "TRY"
    && typeof result.price === "number" && Number.isFinite(result.price)
    && Math.round(result.price * 100) === Math.round(Number(order.amount_try) * 100);
}