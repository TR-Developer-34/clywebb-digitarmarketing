import { expect, test } from "bun:test";
import { canRetrieveIyzico, matchesIyzicoPayment, validIyzicoToken } from "./iyzico-security";

const order = { merchant_oid: "local-order", provider: "iyzico", provider_order_id: "bound-hash", status: "pending", amount_try: 500, tier: "pro" };
test("only a bound pending local order authorizes provider lookup", () => {
  expect(canRetrieveIyzico(order, "bound-hash")).toBe(true);
  expect(canRetrieveIyzico(null, "bound-hash")).toBe(false);
  expect(canRetrieveIyzico(order, "other-hash")).toBe(false);
  expect(canRetrieveIyzico({ ...order, status: "paid" }, "bound-hash")).toBe(false);
  expect(canRetrieveIyzico({ ...order, provider: "paypal" }, "bound-hash")).toBe(false);
});
test("fulfilment requires the same merchant, exact local price and currency", () => {
  const result = { merchantOid: "local-order", paid: true, currency: "TRY", price: 500 };
  expect(matchesIyzicoPayment(order, result)).toBe(true);
  for (const patch of [{ merchantOid: "other-order" }, { paid: false }, { currency: "USD" }, { price: 499 }, { price: NaN }]) {
    expect(matchesIyzicoPayment(order, { ...result, ...patch })).toBe(false);
  }
});
test("malformed tokens cannot reach provider lookup", () => {
  expect(validIyzicoToken("valid-token-123456")).toBe(true);
  for (const token of ["", "../orders/1234", "a".repeat(201), {}, null]) expect(validIyzicoToken(token)).toBe(false);
});