export type NotificationPreferences = {
  announcements_enabled: boolean;
  support_replies_enabled: boolean;
  staff_alerts_enabled: boolean;
  updated_at?: string;
};

export const DEFAULT_NOTIFICATION_PREFERENCES: NotificationPreferences = {
  announcements_enabled: true,
  support_replies_enabled: true,
  staff_alerts_enabled: true,
};

export type NotificationKind = "announcement" | "support" | "staff";

export function shouldShowNotification(
  preferences: NotificationPreferences,
  kind: NotificationKind,
): boolean {
  if (kind === "announcement") return preferences.announcements_enabled;
  if (kind === "support") return preferences.support_replies_enabled;
  return preferences.staff_alerts_enabled;
}
