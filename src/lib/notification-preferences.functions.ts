import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import {
  DEFAULT_NOTIFICATION_PREFERENCES,
  type NotificationPreferences,
} from "@/lib/notification-preferences";

const preferenceFields = "announcements_enabled,support_replies_enabled,staff_alerts_enabled,updated_at";

export const getNotificationPreferences = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<NotificationPreferences> => {
    const { data, error } = await context.supabase
      .from("user_notification_preferences")
      .select(preferenceFields)
      .eq("user_id", context.userId)
      .maybeSingle();
    if (error) throw new Error("Bildirim ayarları yüklenemedi.");
    return data ?? DEFAULT_NOTIFICATION_PREFERENCES;
  });

export const updateNotificationPreferences = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: NotificationPreferences) => {
    if (
      !input ||
      typeof input.announcements_enabled !== "boolean" ||
      typeof input.support_replies_enabled !== "boolean" ||
      typeof input.staff_alerts_enabled !== "boolean"
    ) {
      throw new Error("Geçersiz bildirim ayarı.");
    }
    return {
      announcements_enabled: input.announcements_enabled,
      support_replies_enabled: input.support_replies_enabled,
      staff_alerts_enabled: input.staff_alerts_enabled,
    };
  })
  .handler(async ({ data, context }): Promise<NotificationPreferences> => {
    const { data: saved, error } = await context.supabase
      .from("user_notification_preferences")
      .upsert(
        { user_id: context.userId, ...data, updated_at: new Date().toISOString() },
        { onConflict: "user_id" },
      )
      .select(preferenceFields)
      .single();
    if (error) throw new Error("Bildirim ayarları kaydedilemedi.");
    return saved;
  });
