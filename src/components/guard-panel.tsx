import { useUiCopy } from "@/lib/ui-copy";
import { useI18n } from "@/lib/i18n";
import { ShieldCheck, RefreshCw } from "lucide-react";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/lib/auth";
import { getGuardIncidents } from "@/lib/guard.functions";

export function GuardPanel() {
  const copy = useUiCopy();
  const { lang } = useI18n();
  const { user, roles } = useAuth();
  const admin = roles.includes("admin");
  const load = useServerFn(getGuardIncidents);
  const incidents = useQuery({ queryKey: ["guard-incidents", user?.id], queryFn: () => load(), enabled: Boolean(user && admin), refetchInterval: 30_000, retry: false });
  if (!admin) return null;
  return <section aria-label={copy("Guard güvenlik raporları")} className="mb-5 rounded-2xl border border-border bg-card p-5">
    <div className="flex items-center justify-between gap-3"><h2 className="flex items-center gap-2 font-semibold"><ShieldCheck className="h-5 w-5 text-primary" />{copy("Guard güvenlik raporları")}</h2><button type="button" aria-label={copy("Güvenlik raporlarını yenile")} disabled={incidents.isFetching} onClick={() => void incidents.refetch()} className="rounded-lg border border-border p-2"><RefreshCw className="h-4 w-4" /></button></div>
    <p className="mt-2 text-sm text-muted-foreground">{copy("Radar, destek ve ödeme başlatmada aşırı tekrarlar otomatik olarak bekletilir. Bu koruma paket hakkını değiştirmez, hesap silmez ve rol vermez.")}</p>
    <p className="mt-1 text-xs text-muted-foreground">{copy("Son 50 gerçek olay · 30 saniyede yenilenir · yalnızca adminler görebilir.")}</p>
    {incidents.isPending && <p role="status" className="mt-4 text-sm">{copy("Raporlar yükleniyor…")}</p>}
    {incidents.isError && <p role="alert" className="mt-4 text-sm text-destructive">{copy("Güvenlik raporları yüklenemedi.")}</p>}
    {incidents.data?.length === 0 && <p className="mt-4 text-sm">{copy("Henüz kaydedilmiş aşırı işlem olayı yok.")}</p>}
    <ul className="mt-4 space-y-2">{incidents.data?.map(event => <li key={event.id} className="rounded-xl border border-border bg-background p-3 text-sm">
      <div className="flex flex-wrap justify-between gap-2"><strong>{event.action === "radar" ? "Radar" : event.action === "support" ? copy("Destek") : copy("Ödeme başlatma")} · {copy("{n} saniye mola").replace("{n}", String(event.retry_seconds))}</strong><time className="text-xs text-muted-foreground">{new Date(event.created_at).toLocaleString(lang === "tr" ? "tr-TR" : "en-US")}</time></div>
      <p className="mt-1 break-all text-xs text-muted-foreground">{copy("Hesap:")} {event.user_id} {copy("· Koruma seviyesi")} {event.level}/4</p>
    </li>)}</ul>
  </section>;
}
