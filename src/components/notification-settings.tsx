import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Loader2 } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import {
  getNotificationPreferences,
  updateNotificationPreferences,
} from "@/lib/notification-preferences.functions";
import {
  DEFAULT_NOTIFICATION_PREFERENCES,
  type NotificationPreferences,
} from "@/lib/notification-preferences";

type PreferenceKey = keyof Pick<
  NotificationPreferences,
  "announcements_enabled" | "support_replies_enabled" | "staff_alerts_enabled"
>;

export function NotificationSettings() {
  const { user, isModerator } = useAuth();
  const { lang } = useI18n();
  const tr = lang === "tr";
  const queryClient = useQueryClient();
  const getPreferences = useServerFn(getNotificationPreferences);
  const savePreferences = useServerFn(updateNotificationPreferences);
  const [saving, setSaving] = useState<PreferenceKey | null>(null);
  const [error, setError] = useState<string | null>(null);
  const queryKey = ["notification-preferences", user?.id ?? "anon"] as const;
  const { data, isLoading } = useQuery({
    queryKey,
    enabled: Boolean(user),
    queryFn: () => getPreferences(),
    staleTime: 30_000,
  });
  const preferences = data ?? DEFAULT_NOTIFICATION_PREFERENCES;

  const options: { key: PreferenceKey; title: string; body: string; staff?: boolean }[] = [
    {
      key: "announcements_enabled",
      title: tr ? "Duyurular ve ürün yenilikleri" : "Announcements and product updates",
      body: tr ? "Yeni duyuruları bildirim kutusunda göster." : "Show new announcements in the notification centre.",
    },
    {
      key: "support_replies_enabled",
      title: tr ? "ClyBot ve destek yanıtları" : "ClyBot and support replies",
      body: tr ? "Sohbetinize gelen yanıtlar için bildirim göster." : "Show alerts for replies to your conversations.",
    },
    {
      key: "staff_alerts_enabled",
      title: tr ? "Çözüm moderatörü bildirimleri" : "Support specialist alerts",
      body: tr ? "Destek alanınıza gelen yeni talepleri göster." : "Show new requests assigned to your support area.",
      staff: true,
    },
  ];

  const toggle = async (key: PreferenceKey) => {
    if (!data || saving) return;
    const previous = preferences;
    const next = { ...preferences, [key]: !preferences[key] };
    setSaving(key);
    setError(null);
    queryClient.setQueryData(queryKey, next);
    try {
      const saved = await savePreferences({ data: next });
      queryClient.setQueryData(queryKey, saved);
    } catch {
      queryClient.setQueryData(queryKey, previous);
      setError(tr ? "Ayar kaydedilemedi. Tekrar deneyin." : "Could not save the setting. Please retry.");
    } finally {
      setSaving(null);
    }
  };

  if (isLoading) {
    return <div className="flex items-center gap-2 rounded-xl border border-border p-4 text-xs text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" />{tr ? "Ayarlar yükleniyor…" : "Loading settings…"}</div>;
  }

  return (
    <div className="space-y-2">
      {options.filter((option) => !option.staff || isModerator).map((option) => {
        const enabled = preferences[option.key];
        return (
          <div key={option.key} className="flex items-center gap-4 rounded-xl border border-border bg-muted/20 px-4 py-3">
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium">{option.title}</p>
              <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">{option.body}</p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={enabled}
              aria-label={option.title}
              disabled={!data || saving !== null}
              onClick={() => void toggle(option.key)}
              className="relative h-6 w-11 shrink-0 rounded-full border border-border bg-muted transition-colors data-[on=true]:border-primary data-[on=true]:bg-primary disabled:opacity-50"
              data-on={enabled}
            >
              <span className={`absolute top-0.5 h-4.5 w-4.5 rounded-full bg-card shadow-sm transition-transform ${enabled ? "translate-x-5" : "translate-x-0.5"}`} />
              {saving === option.key && <span className="sr-only">{tr ? "Kaydediliyor" : "Saving"}</span>}
            </button>
          </div>
        );
      })}
      {error && <p role="alert" className="text-xs text-destructive">{error}</p>}
      <p className="text-[11px] leading-relaxed text-muted-foreground">
        {tr
          ? "Tercihleriniz hesabınıza kaydedilir ve bildirim kutusunda hemen uygulanır. Güvenlik ve yasal zorunlu e-postalar bu ayardan etkilenmez."
          : "Preferences are saved to your account and applied immediately in the notification centre. Mandatory security and legal emails are unaffected."}
      </p>
    </div>
  );
}
