import { createHmac } from "node:crypto";

export type PaidTier = "pro" | "proPlus";

/** Aylık fiyatlar (TRY, KDV dahil). */
export const TIER_PRICE_TRY: Record<PaidTier, number> = { pro: 500, proPlus: 1500 };
/** PayPal işlemleri için kullanılan sabit kur. */
export const USD_TRY = 34;

export const tierName = (t: PaidTier) => (t === "pro" ? "Pro" : "Pro Plus");

export function usdAmount(tier: PaidTier) {
  return (TIER_PRICE_TRY[tier] / USD_TRY).toFixed(2);
}

export function newMerchantOid() {
  // PayTR yalnızca harf+rakam kabul eder
  return `CW${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`.replace(
    /[^a-zA-Z0-9]/g,
    "",
  );
}

function paytrEnv() {
  const id = process.env["PAYTR_MERCHANT_ID"];
  const key = process.env["PAYTR_MERCHANT_KEY"];
  const salt = process.env["PAYTR_MERCHANT_SALT"];
  if (!id || !key || !salt) return null;
  return { id, key, salt, testMode: process.env["PAYTR_TEST_MODE"] === "1" ? "1" : "0" };
}

export function isPaytrConfigured() {
  return paytrEnv() !== null;
}

const b64hmac = (payload: string, key: string) =>
  createHmac("sha256", key).update(payload).digest("base64");

/** PayTR ödeme sayfası (kart ile ödeme) için yönlendirme adresi üretir. */
export async function createPaytrCheckout(args: {
  tier: PaidTier;
  merchantOid: string;
  email: string;
  userIp: string;
  userName: string;
  okUrl: string;
  failUrl: string;
}): Promise<{ url: string } | { error: string }> {
  const env = paytrEnv();
  if (!env) return { error: "paytr_not_configured" };

  const amount = String(Math.round(TIER_PRICE_TRY[args.tier] * 100)); // kuruş
  const basket = Buffer.from(
    JSON.stringify([[`ClyWebb ${tierName(args.tier)}`, TIER_PRICE_TRY[args.tier].toFixed(2), 1]]),
  ).toString("base64");
  const noInstallment = "0";
  const maxInstallment = "0";
  const currency = "TL";

  const hashStr =
    env.id +
    args.userIp +
    args.merchantOid +
    args.email +
    amount +
    basket +
    noInstallment +
    maxInstallment +
    currency +
    env.testMode;
  const paytrToken = b64hmac(hashStr + env.salt, env.key);

  const body = new URLSearchParams({
    merchant_id: env.id,
    user_ip: args.userIp,
    merchant_oid: args.merchantOid,
    email: args.email,
    payment_amount: amount,
    paytr_token: paytrToken,
    user_basket: basket,
    debug_on: "1",
    no_installment: noInstallment,
    max_installment: maxInstallment,
    user_name: args.userName,
    user_address: "ClyWebb",
    user_phone: "0000000000",
    merchant_ok_url: args.okUrl,
    merchant_fail_url: args.failUrl,
    timeout_limit: "30",
    currency,
    test_mode: env.testMode,
    lang: "tr",
  });

  const res = await fetch("https://www.paytr.com/odeme/api/get-token", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body,
  });
  const json = (await res.json()) as { status?: string; token?: string; reason?: string };
  if (json.status !== "success" || !json.token) {
    console.error("[paytr] token failed:", json.reason);
    return { error: "paytr_token_failed" };
  }
  return { url: `https://www.paytr.com/odeme/guvenli/${json.token}` };
}

/** PayTR bildiriminin imzasını doğrular. */
export function verifyPaytrCallback(fields: {
  merchant_oid: string;
  status: string;
  total_amount: string;
  hash: string;
}) {
  const env = paytrEnv();
  if (!env) return false;
  const expected = b64hmac(
    fields.merchant_oid + env.salt + fields.status + fields.total_amount,
    env.key,
  );
  return expected === fields.hash;
}

// ---------------- PayPal ----------------

function paypalEnv() {
  const id = process.env["PAYPAL_CLIENT_ID"];
  const secret = process.env["PAYPAL_SECRET"];
  if (!id || !secret) return null;
  const live = process.env["PAYPAL_MODE"] === "live";
  return {
    id,
    secret,
    base: live ? "https://api-m.paypal.com" : "https://api-m.sandbox.paypal.com",
  };
}

export function isPaypalConfigured() {
  return paypalEnv() !== null;
}

async function paypalToken(env: NonNullable<ReturnType<typeof paypalEnv>>) {
  const res = await fetch(`${env.base}/v1/oauth2/token`, {
    method: "POST",
    headers: {
      authorization: `Basic ${Buffer.from(`${env.id}:${env.secret}`).toString("base64")}`,
      "content-type": "application/x-www-form-urlencoded",
    },
    body: "grant_type=client_credentials",
  });
  const json = (await res.json()) as { access_token?: string };
  return json.access_token ?? null;
}

export async function createPaypalCheckout(args: {
  tier: PaidTier;
  merchantOid: string;
  returnUrl: string;
  cancelUrl: string;
}): Promise<{ url: string; orderId: string } | { error: string }> {
  const env = paypalEnv();
  if (!env) return { error: "paypal_not_configured" };
  const token = await paypalToken(env);
  if (!token) return { error: "paypal_auth_failed" };

  const res = await fetch(`${env.base}/v2/checkout/orders`, {
    method: "POST",
    headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
    body: JSON.stringify({
      intent: "CAPTURE",
      purchase_units: [
        {
          custom_id: args.merchantOid,
          description: `ClyWebb ${tierName(args.tier)}`,
          amount: { currency_code: "USD", value: usdAmount(args.tier) },
        },
      ],
      application_context: {
        brand_name: "ClyWebb",
        user_action: "PAY_NOW",
        return_url: args.returnUrl,
        cancel_url: args.cancelUrl,
      },
    }),
  });
  const json = (await res.json()) as {
    id?: string;
    links?: { rel: string; href: string }[];
  };
  const approve = json.links?.find((l) => l.rel === "approve")?.href;
  if (!json.id || !approve) {
    console.error("[paypal] order create failed");
    return { error: "paypal_order_failed" };
  }
  return { url: approve, orderId: json.id };
}

/** PayPal ödemesini tahsil eder; başarılıysa merchantOid döner. */
/** PayPal siparişinin bizim referansımızı (custom_id) yakalamadan önce okur. */
export async function getPaypalOrderRef(orderId: string): Promise<string | null> {
  if (!/^[A-Za-z0-9-]{5,64}$/.test(orderId)) return null;
  const env = paypalEnv();
  if (!env) return null;
  const token = await paypalToken(env);
  if (!token) return null;
  const res = await fetch(`${env.base}/v2/checkout/orders/${orderId}`, {
    headers: { authorization: `Bearer ${token}` },
  });
  if (!res.ok) return null;
  const json = (await res.json()) as { purchase_units?: { custom_id?: string }[] };
  return json.purchase_units?.[0]?.custom_id ?? null;
}

export async function capturePaypalOrder(
  orderId: string,
): Promise<{ ok: true; merchantOid: string } | { ok: false; error: string }> {
  const env = paypalEnv();
  if (!env) return { ok: false, error: "paypal_not_configured" };
  const token = await paypalToken(env);
  if (!token) return { ok: false, error: "paypal_auth_failed" };

  const res = await fetch(`${env.base}/v2/checkout/orders/${orderId}/capture`, {
    method: "POST",
    headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
  });
  const json = (await res.json()) as {
    status?: string;
    purchase_units?: { payments?: { captures?: { custom_id?: string; status?: string }[] } }[];
  };
  const capture = json.purchase_units?.[0]?.payments?.captures?.[0];
  if (json.status !== "COMPLETED" || capture?.status !== "COMPLETED" || !capture.custom_id) {
    return { ok: false, error: "paypal_not_completed" };
  }
  return { ok: true, merchantOid: capture.custom_id };
}

// ---------------- iyzico (banka / kredi kartı) ----------------

function iyzicoEnv() {
  const apiKey = process.env["IYZICO_API_KEY"];
  const secret = process.env["IYZICO_SECRET_KEY"];
  if (!apiKey || !secret) return null;
  const base = process.env["IYZICO_BASE_URL"] || "https://sandbox-api.iyzipay.com";
  return { apiKey, secret, base: base.replace(/\/$/, "") };
}

export function isIyzicoConfigured() {
  return iyzicoEnv() !== null;
}

async function iyzicoPost<T>(path: string, body: Record<string, unknown>): Promise<T | null> {
  const env = iyzicoEnv();
  if (!env) return null;
  const json = JSON.stringify(body);
  const rnd = `${Date.now()}${Math.random().toString(36).slice(2, 10)}`;
  const signature = createHmac("sha256", env.secret).update(rnd + path + json).digest("hex");
  const auth = Buffer.from(
    `apiKey:${env.apiKey}&randomKey:${rnd}&signature:${signature}`,
  ).toString("base64");
  const res = await fetch(env.base + path, {
    method: "POST",
    headers: {
      authorization: `IYZWSv2 ${auth}`,
      "x-iyzi-rnd": rnd,
      "content-type": "application/json",
      accept: "application/json",
    },
    body: json,
  });
  if (!res.ok) {
    console.error(`[iyzico] ${path} failed [${res.status}]`);
    return null;
  }
  return (await res.json()) as T;
}

/** iyzico ortak ödeme formu (banka/kredi kartı) başlatır. */
export async function createIyzicoCheckout(args: {
  tier: PaidTier;
  merchantOid: string;
  userId: string;
  email: string;
  userIp: string;
  callbackUrl: string;
  /** Ek paket satışlarında fiyat ve ürün adı */
  custom?: { priceTry: number; name: string; id: string };
}): Promise<{ url: string; token: string } | { error: string }> {
  if (!iyzicoEnv()) return { error: "iyzico_not_configured" };
  const price = (args.custom ? args.custom.priceTry : TIER_PRICE_TRY[args.tier]).toFixed(2);
  const name = args.email.split("@")[0] || "ClyWebb";
  const address = { contactName: name, city: "Istanbul", country: "Turkey", address: "ClyWebb dijital abonelik" };
  const res = await iyzicoPost<{ status?: string; paymentPageUrl?: string; token?: string; errorMessage?: string }>(
    "/payment/iyzipos/checkoutform/initialize/auth/ecom",
    {
      locale: "tr",
      conversationId: args.merchantOid,
      price,
      paidPrice: price,
      currency: "TRY",
      basketId: args.merchantOid,
      paymentGroup: "SUBSCRIPTION",
      callbackUrl: args.callbackUrl,
      enabledInstallments: [1],
      buyer: {
        id: args.userId,
        name,
        surname: "ClyWebb",
        email: args.email,
        identityNumber: "11111111111",
        registrationAddress: address.address,
        ip: args.userIp,
        city: address.city,
        country: address.country,
      },
      billingAddress: address,
      basketItems: [
        {
          id: args.custom?.id ?? args.tier,
          name: args.custom?.name ?? `ClyWebb ${tierName(args.tier)}`,
          category1: "Yazilim",
          itemType: "VIRTUAL",
          price,
        },
      ],
    },
  );
  const { validIyzicoToken } = await import("./iyzico-security");
  if (res?.status !== "success" || !res.paymentPageUrl || !validIyzicoToken(res.token)) {
    console.error("[iyzico] initialize failed:", res?.errorMessage);
    return { error: "iyzico_init_failed" };
  }
  return { url: res.paymentPageUrl, token: res.token };
}

export function iyzicoTokenHash(token: string): string {
  return createHmac("sha256", "clywebb-iyzico-reference-v1").update(token).digest("hex");
}

/** Persist a capability binding before exposing the payment redirect. */
export async function persistIyzicoReference(merchantOid: string, userId: string, token: string): Promise<boolean> {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await supabaseAdmin.from("payment_orders")
    .update({ provider_order_id: iyzicoTokenHash(token) })
    .eq("merchant_oid", merchantOid).eq("user_id", userId).eq("provider", "iyzico").eq("status", "pending")
    .select("id").maybeSingle();
  return !error && Boolean(data);
}

/** iyzico dönüş token'ını sunucudan doğrular. */
export async function retrieveIyzicoPayment(
  token: string,
): Promise<{ merchantOid: string; paid: boolean; currency?: string; price?: number; reason?: string } | null> {
  const res = await iyzicoPost<{
    status?: string;
    paymentStatus?: string;
    basketId?: string;
    conversationId?: string;
    errorMessage?: string;
    currency?: string;
    price?: number | string;
  }>("/payment/iyzipos/checkoutform/auth/ecom/detail", { locale: "tr", token });
  const oid = res?.basketId ?? res?.conversationId;
  if (!res || !oid) return null;
  return {
    merchantOid: oid,
    paid: res.status === "success" && res.paymentStatus === "SUCCESS",
    ...(res.errorMessage ? { reason: res.errorMessage } : {}),
    ...(res.currency ? { currency: res.currency } : {}),
    ...(res.price !== undefined ? { price: Number(res.price) } : {}),
  };
}

/** Reads iyzico's report for one of our orders (status, cancels and refunds). */
async function retrieveIyzicoReport(merchantOid: string) {
  const env = iyzicoEnv();
  if (!env || !/^[A-Za-z0-9]{6,64}$/.test(merchantOid)) return null;
  const path = "/v2/reporting/payment/details";
  const rnd = `${Date.now()}${Math.random().toString(36).slice(2, 10)}`;
  const signature = createHmac("sha256", env.secret).update(rnd + path).digest("hex");
  const auth = Buffer.from(`apiKey:${env.apiKey}&randomKey:${rnd}&signature:${signature}`).toString("base64");
  const res = await fetch(`${env.base}${path}?paymentConversationId=${merchantOid}`, {
    headers: { authorization: `IYZWSv2 ${auth}`, "x-iyzi-rnd": rnd, "content-type": "application/json", accept: "application/json" },
  });
  if (!res.ok) {
    console.error(`[iyzico] refund report failed [${res.status}]`);
    return null;
  }
  const json = (await res.json()) as { status?: string; payments?: import("./addon-refunds").IyzicoReportPayment[] };
  if (json.status !== "success") {
    console.error("[iyzico] refund report rejected");
    return null;
  }
  return json.payments ?? [];
}

/**
 * Before add-on credits are shown or spent, asks iyzico whether the account's paid
 * add-on orders were refunded or cancelled and takes those credits back.
 * A provider outage decides nothing: the order is re-checked on the next use.
 */
export async function reconcileAddonRefunds(userId: string): Promise<void> {
  if (!iyzicoEnv()) return;
  const refunds = await import("./addon-refunds");
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const now = Date.now();
  const { data: orders, error } = await supabaseAdmin
    .from("payment_orders")
    .select("merchant_oid, created_at, refund_checked_at")
    .eq("user_id", userId).eq("tier", "addon").eq("status", "paid").eq("provider", "iyzico")
    .gte("created_at", new Date(now - refunds.REFUND_CHECK_WINDOW_MS).toISOString())
    .order("refund_checked_at", { ascending: true, nullsFirst: true })
    .limit(5);
  if (error || !orders) return;
  await Promise.all(
    orders
      .filter((o) => refunds.dueForRefundCheck(o.refund_checked_at, o.created_at, now))
      .map(async (o) => {
        const decision = refunds.refundDecision(o.merchant_oid, await retrieveIyzicoReport(o.merchant_oid));
        if (decision === "refunded") {
          const { error: reverseError } = await supabaseAdmin.rpc("reverse_refunded_addon_order", {
            _merchant_oid: o.merchant_oid,
            _reason: "iyzico: iade/iptal",
          });
          if (reverseError) console.error("[iyzico] refund reversal failed");
        } else if (decision === "kept") {
          await supabaseAdmin.from("payment_orders")
            .update({ refund_checked_at: new Date(now).toISOString() })
            .eq("merchant_oid", o.merchant_oid).eq("status", "paid");
        }
      }),
  );
}
