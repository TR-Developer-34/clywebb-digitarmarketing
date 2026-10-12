import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Clock, MessageCircle, Building2, CheckCircle2, Loader2 } from "lucide-react";
import { DashboardLayout } from "@/components/dashboard-layout";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import { approvePendingOrder, listSupportThreads, type ModeratorThread } from "@/lib/support.functions";
import { businesses } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/moderator")({
  head: () => ({
    meta: [
      { title: "Moderatör Paneli — ClyWebb" },
      { name: "description", content: "Bekleyen paket yükseltmeleri, ClyBot sohbetleri ve işletme listesi yönetimi." },
      { property: "og:title", content: "Moderatör Paneli — ClyWebb" },
      { property: "og:description", content: "Moderatörler için yükseltme onayı, destek ve işletme yönetimi." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ModeratorPanel,
});

function ModeratorPanel() {
  const { user, isModerator, loading } = useAuth();
  const { lang } = useI18n();
  const TR = lang === "tr";
  const approve = useServerFn(approvePendingOrder);
  const fetchThreads = useServerFn(listSupportThreads);
  const [q, setQ] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  const enabled = Boolean(user && isModerator);

  const pending = useQuery({
    queryKey: ["mod-pending-orders"],
    enabled,
    refetchInterval: 20_000,
    queryFn: async () => {
      const { data } = await supabase
        .from("payment_orders")
        .select("id, merchant_oid, user_id, tier, provider, amount_try, failed_reason, created_at")
        .eq("status", "pending")
        .order("created_at", { ascending: false })
        .limit(100);
      const rows = data ?? [];
      const ids = [...new Set(rows.map((r) => r.user_id))];
      const { data: profs } = ids.length
        ? await supabase.from("profiles").select("id, full_name").in("id", ids)
        : { data: [] as { id: string; full_name: string | null }[] };
      const names = new Map((profs ?? []).map((p) => [p.id, p.full_name]));
      return rows.map((r) => ({ ...r, name: names.get(r.user_id) ?? r.user_id.slice(0, 8) }));
    },
  });

  const threads = useQuery({
    queryKey: ["mod-threads"],
    enabled,
    refetchInterval: 20_000,
    queryFn: () => fetchThreads() as Promise<ModeratorThread[]>,
  });

  const bizList = useMemo(() => {
    const s = q.trim().toLocaleLowerCase("tr");
    return (s
      ? businesses.filter((b) => `${b.name} ${b.city} ${b.industry}`.toLocaleLowerCase("tr").includes(s))
      : businesses
    ).slice(0, 50);
  }, [q]);

  if (loading) return <DashboardLayout title="…"><Loader2 className="h-4 w-4 animate-spin" /></DashboardLayout>;
  if (!enabled) {
    return (
      <DashboardLayout title={TR ? "Moderatör paneli" : "Moderator panel"}>
        <p className="text-sm text-muted-foreground">{TR ? "Bu sayfa yalnızca moderatörler içindir." : "Moderators only."}</p>
      </DashboardLayout>
    );
  }

  const tierName = (t: string) => (t === "proPlus" ? "Pro Plus" : "Pro");
  const date = (d: string) => new Date(d).toLocaleString(TR ? "tr-TR" : "en-US");
  const openThreads = (threads.data ?? []).filter((t) => t.status !== "closed");

  return (
    <DashboardLayout
      title={TR ? "Moderatör paneli" : "Moderator panel"}
      subtitle={TR ? "Yükseltme onayları, destek sohbetleri ve işletmeler" : "Upgrade approvals, support chats and businesses"}
    >
      <div className="grid gap-3 sm:grid-cols-3 mb-5">
        <Kpi icon={Clock} label={TR ? "Bekleyen yükseltme" : "Pending upgrades"} value={pending.data?.length ?? 0} />
        <Kpi icon={MessageCircle} label={TR ? "Açık sohbet" : "Open chats"} value={openThreads.length} />
        <Kpi icon={Building2} label={TR ? "İşletme" : "Businesses"} value={businesses.length} />
      </div>

      <section className="rounded-2xl glass p-5 mb-5">
        <h2 className="text-sm font-semibold mb-3">{TR ? "Bekleyen paket yükseltmeleri" : "Pending upgrades"}</h2>
        {pending.data?.length ? (
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead className="text-muted-foreground text-left">
                <tr>
                  <th className="py-2 pr-3">{TR ? "Üye" : "Member"}</th>
                  <th className="pr-3">{TR ? "Paket" : "Plan"}</th>
                  <th className="pr-3">{TR ? "Tutar" : "Amount"}</th>
                  <th className="pr-3">{TR ? "Yöntem" : "Method"}</th>
                  <th className="pr-3">{TR ? "Tarih" : "Date"}</th>
                  <th className="pr-3">{TR ? "İşlem no" : "Txn no"}</th>
                  <th className="pr-3">{TR ? "Not" : "Note"}</th>
                  <th />
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {pending.data.map((o) => (
                  <tr key={o.id}>
                    <td className="py-2 pr-3 font-medium">{o.name}</td>
                    <td className="pr-3">{tierName(o.tier)}</td>
                    <td className="pr-3">{Number(o.amount_try).toLocaleString("tr-TR")} ₺</td>
                    <td className="pr-3">{o.provider}</td>
                    <td className="pr-3">{date(o.created_at)}</td>
                    <td className="pr-3 font-mono">{o.merchant_oid}</td>
                    <td className="pr-3 text-muted-foreground">{o.failed_reason ?? "—"}</td>
                    <td>
                      <button
                        type="button"
                        disabled={busyId === o.id}
                        onClick={async () => {
                          setBusyId(o.id);
                          const r = await approve({ data: { merchantOid: o.merchant_oid } });
                          setBusyId(null);
                          if (r.ok) toast.success(TR ? "Onaylandı, paket açıldı." : "Approved, plan activated.");
                          else toast.error(TR ? "Onaylanamadı." : "Could not approve.");
                          void pending.refetch();
                        }}
                        className="inline-flex items-center gap-1 rounded-md bg-primary px-2 py-1 font-semibold text-primary-foreground disabled:opacity-50"
                      >
                        <CheckCircle2 className="h-3 w-3" />
                        {TR ? "Onayla" : "Approve"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-xs text-muted-foreground">{TR ? "Bekleyen yükseltme yok." : "No pending upgrades."}</p>
        )}
      </section>

      <div className="grid gap-5 lg:grid-cols-2">
        <section className="rounded-2xl glass p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold">{TR ? "ClyBot sohbetleri" : "ClyBot chats"}</h2>
            <Link to="/support" className="text-xs text-primary hover:underline">
              {TR ? "Destek kutusunda aç" : "Open support inbox"}
            </Link>
          </div>
          <ul className="space-y-2 text-xs max-h-[420px] overflow-y-auto">
            {(threads.data ?? []).slice(0, 40).map((t) => (
              <li key={t.id} className="flex items-center gap-2 rounded-lg bg-muted/40 px-3 py-2">
                <span className="min-w-0 flex-1 truncate">{t.preview || t.subject}</span>
                <span
                  className={cn(
                    "rounded-full px-2 py-0.5 text-[10px] font-semibold",
                    t.status === "escalated" ? "bg-destructive/15 text-destructive" : t.status === "moderator" ? "bg-primary/15 text-primary" : "bg-muted text-muted-foreground",
                  )}
                >
                  {t.status === "escalated" ? (TR ? "Yetkili bekliyor" : "Needs agent") : t.status === "moderator" ? (TR ? "Yetkilide" : "With agent") : t.status === "closed" ? (TR ? "Kapalı" : "Closed") : "ClyBot"}
                </span>
              </li>
            ))}
            {!threads.data?.length && <li className="text-muted-foreground">{TR ? "Sohbet yok." : "No chats."}</li>}
          </ul>
        </section>

        <section className="rounded-2xl glass p-5">
          <h2 className="text-sm font-semibold mb-3">{TR ? "İşletme listesi" : "Business list"}</h2>
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={TR ? "Ad, şehir veya sektör ara…" : "Search name, city or industry…"}
            className="mb-3 w-full rounded-lg border border-border bg-background px-3 py-2 text-xs outline-none focus:border-primary/50"
          />
          <ul className="space-y-1.5 text-xs max-h-[360px] overflow-y-auto">
            {bizList.map((b) => (
              <li key={b.id} className="flex items-center gap-2 rounded-lg bg-muted/40 px-3 py-2">
                <span className="min-w-0 flex-1 truncate font-medium">{b.name}</span>
                <span className="text-muted-foreground">{b.city} · {b.industry}</span>
                <Link to="/business/$id" params={{ id: b.id }} className="text-primary hover:underline">
                  {TR ? "Yönet" : "Manage"}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </DashboardLayout>
  );
}

function Kpi({ icon: Icon, label, value }: { icon: typeof Clock; label: string; value: number }) {
  return (
    <div className="rounded-2xl glass p-4 flex items-center gap-3">
      <Icon className="h-5 w-5 text-primary" />
      <div>
        <p className="text-xl font-bold tabular-nums">{value}</p>
        <p className="text-[11px] text-muted-foreground">{label}</p>
      </div>
    </div>
  );
}
