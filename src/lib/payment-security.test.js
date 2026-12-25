import { describe, expect, test } from "bun:test";
import { validateCheckoutOrigin, validPaypalOrderId, ownsPendingPaypalOrder } from "./payment-security";
import { trustedAccessIp } from "./access-ip";

describe("checkout security", () => {
  test("published checkout stays on the app", () => {
    expect(validateCheckoutOrigin("https://clywebio.lovable.app")).toBe("https://clywebio.lovable.app");
    expect(validateCheckoutOrigin("https://clywebio.dev")).toBe("https://clywebio.dev");
    expect(validateCheckoutOrigin("https://www.clywebio.dev")).toBe("https://www.clywebio.dev");
    expect(() => validateCheckoutOrigin("https://clywebio.dev.attacker.example")).toThrow();
    expect(validateCheckoutOrigin("https://clywebb-digitarmarketing.lovable.app")).toBe("https://clywebb-digitarmarketing.lovable.app");
    expect(() => validateCheckoutOrigin("https://attacker.example")).toThrow();
    expect(() => validateCheckoutOrigin("https://clywebb-digitarmarketing.lovable.app.attacker.example")).toThrow();
    expect(() => validateCheckoutOrigin("https://attacker@clywebb-digitarmarketing.lovable.app")).toThrow();
  });
  test("editor preview checkout remains allowed", () => {
    expect(validateCheckoutOrigin("https://id-preview--a0687034-b440-4ac5-a8d9-798f03766c6c.lovable.app")).toBe("https://id-preview--a0687034-b440-4ac5-a8d9-798f03766c6c.lovable.app");
  });
  test("only an owned pending provider reference authorizes lookup", () => {
    const order = { user_id: "owner", status: "pending", provider: "paypal", provider_order_id: "ORDER123" };
    expect(ownsPendingPaypalOrder(order, "owner", "ORDER123")).toBe(true);
    expect(ownsPendingPaypalOrder(order, "other", "ORDER123")).toBe(false);
    expect(ownsPendingPaypalOrder(order, "owner", "OTHER123")).toBe(false);
    expect(ownsPendingPaypalOrder({ ...order, status: "paid" }, "owner", "ORDER123")).toBe(false);
    expect(ownsPendingPaypalOrder(null, "owner", "ORDER123")).toBe(false);
  });
  test("provider references cannot contain paths", () => {
    expect(validPaypalOrderId("ORDER123")).toBe(true);
    expect(validPaypalOrderId("../orders/123")).toBe(false);
  });
});

describe("access log IP trust", () => {
  test("caller forwarding headers never choose the logged IP", () => {
    const headers = new Headers({ "x-forwarded-for": "8.8.8.8", "x-real-ip": "8.8.4.4", "true-client-ip": "1.1.1.1" });
    expect(trustedAccessIp(headers, {})).toBeNull();
    headers.set("cf-connecting-ip", "9.9.9.9");
    expect(trustedAccessIp(headers, null)).toBeNull();
    expect(trustedAccessIp(headers, {})).toBe("9.9.9.9");
  });
  test("edge IP must be a valid address, not an outbound path", () => {
    expect(trustedAccessIp(new Headers({ "cf-connecting-ip": "8.8.8.8/../other" }), {})).toBeNull();
    expect(trustedAccessIp(new Headers({ "cf-connecting-ip": "2001:4860:4860::8888" }), {})).toBe("2001:4860:4860::8888");
  });
});