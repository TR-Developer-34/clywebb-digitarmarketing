const CHECKOUT_ORIGINS = new Set([
  "https://clywebio.dev",
  "https://www.clywebio.dev",
  "https://clywebio.lovable.app",
  "https://clywebb-digitarmarketing.lovable.app",
  "https://id-preview--a0687034-b440-4ac5-a8d9-798f03766c6c.lovable.app",
  "http://localhost:8080",
]);

export function validateCheckoutOrigin(value: string): string {
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new Error("Geçersiz adres");
  }
  if (url.username || url.password || url.pathname !== "/" || url.search || url.hash || !CHECKOUT_ORIGINS.has(url.origin)) {
    throw new Error("Geçersiz adres");
  }
  return url.origin;
}

export function validPaypalOrderId(value: unknown): value is string {
  return typeof value === "string" && /^[A-Za-z0-9-]{5,64}$/.test(value);
}

export function ownsPendingPaypalOrder(
  order: { user_id: string; status: string; provider: string; provider_order_id: string | null } | null,
  userId: string,
  orderId: string,
): boolean {
  return Boolean(order && order.user_id === userId && order.status === "pending" && order.provider === "paypal" && order.provider_order_id === orderId);
}