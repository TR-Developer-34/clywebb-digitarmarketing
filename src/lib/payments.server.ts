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
