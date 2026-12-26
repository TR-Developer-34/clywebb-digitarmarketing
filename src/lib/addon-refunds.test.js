import { expect, test } from "bun:test";
import { dueForRefundCheck, refundDecision, REFUND_CHECK_INTERVAL_MS } from "./addon-refunds";

const oid = "CWorder1";
const pay = (patch = {}) => ({ paymentConversationId: oid, paymentRefundStatus: "NOT_REFUNDED", cancels: [], itemTransactions: [{ refunds: [] }], ...patch });

test("a refunded or cancelled add-on payment loses its credits", () => {
  expect(refundDecision(oid, [pay({ paymentRefundStatus: "TOTALLY_REFUNDED" })])).toBe("refunded");
  expect(refundDecision(oid, [pay({ paymentRefundStatus: "PARTIALLY_REFUNDED" })])).toBe("refunded");
  expect(refundDecision(oid, [pay({ cancels: [{ refundPrice: 100 }] })])).toBe("refunded");
  expect(refundDecision(oid, [pay({ itemTransactions: [{ refunds: [{ refundPrice: 50 }] }] })])).toBe("refunded");
});
test("an untouched payment keeps its credits", () => {
  expect(refundDecision(oid, [pay()])).toBe("kept");
});
test("a report about another order or an unreadable report decides nothing", () => {
  expect(refundDecision(oid, [pay({ paymentConversationId: "other", paymentRefundStatus: "TOTALLY_REFUNDED" })])).toBe("unknown");
  expect(refundDecision(oid, [])).toBe("unknown");
  expect(refundDecision(oid, null)).toBe("unknown");
  expect(refundDecision(oid, [pay({ paymentRefundStatus: undefined })])).toBe("unknown");
});
test("orders are re-checked hourly within one year", () => {
  const now = Date.parse("2026-12-26T00:00:00Z");
  const created = "2026-12-01T00:00:00Z";
  expect(dueForRefundCheck(null, created, now)).toBe(true);
  expect(dueForRefundCheck(new Date(now - REFUND_CHECK_INTERVAL_MS + 1000).toISOString(), created, now)).toBe(false);
  expect(dueForRefundCheck(new Date(now - REFUND_CHECK_INTERVAL_MS).toISOString(), created, now)).toBe(true);
  expect(dueForRefundCheck(null, "2025-01-01T00:00:00Z", now)).toBe(false);
});
