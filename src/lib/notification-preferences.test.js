import { expect, test } from "bun:test";
import { DEFAULT_NOTIFICATION_PREFERENCES, shouldShowNotification } from "./notification-preferences";

test("all notification channels are enabled by default", () => {
  expect(shouldShowNotification(DEFAULT_NOTIFICATION_PREFERENCES, "announcement")).toBe(true);
  expect(shouldShowNotification(DEFAULT_NOTIFICATION_PREFERENCES, "support")).toBe(true);
  expect(shouldShowNotification(DEFAULT_NOTIFICATION_PREFERENCES, "staff")).toBe(true);
});

test("disabled announcement preference hides announcements only", () => {
  const preferences = { ...DEFAULT_NOTIFICATION_PREFERENCES, announcements_enabled: false };
  expect(shouldShowNotification(preferences, "announcement")).toBe(false);
  expect(shouldShowNotification(preferences, "support")).toBe(true);
});

test("support and staff preferences control their own channels", () => {
  const preferences = { ...DEFAULT_NOTIFICATION_PREFERENCES, support_replies_enabled: false, staff_alerts_enabled: false };
  expect(shouldShowNotification(preferences, "support")).toBe(false);
  expect(shouldShowNotification(preferences, "staff")).toBe(false);
});
