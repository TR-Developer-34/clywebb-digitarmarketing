import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useBusinessOverrides, mergeBusiness, OVERRIDES_KEY } from "@/lib/business-overrides";
import type { Business } from "@/lib/mock-data";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Clock, MessageCircle, Building2, CheckCircle2, Loader2, Pencil, EyeOff, Eye, Trash2, RotateCcw } from "lucide-react";
import { DashboardLayout } from "@/components/dashboard-layout";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import { approvePendingOrder, listSupportThreads, type ModeratorThread } from "@/lib/support.functions";
import { businesses } from "@/lib/mock-data";
import { cn } from "@/lib/utils";
import { SupportSpecialities } from "@/components/support-specialities";
import { SUPPORT_CATEGORIES } from "@/lib/support-categories";
import { KvkkRightsSection } from "@/components/kvkk-rights";

export const Route = createFileRoute("/moderator")({
  head: () => ({
    links: [{ rel: "canonical", href: "https://clywebb-digitarmarketing.lovable.app/moderator" }],
    meta: [
      { property: "og:url", content: "https://clywebb-digitarmarketing.lovable.app/moderator" },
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

  const qc = useQueryClient();
  const { data: overrides } = useBusinessOverrides();
  const [bizView, setBizView] = useState<"active" | "hidden" | "deleted">("active");
  const [editing, setEditing] = useState<Business | null>(null);

  const bizList = useMemo(() => {
    const s = q.trim().toLocaleLowerCase("tr");
    return businesses
      .map((b) => ({ b: mergeBusiness(b, overrides?.get(b.id)), o: overrides?.get(b.id) }))
      .filter(({ o }) =>
        bizView === "deleted" ? o?.deleted : bizView === "hidden" ? o?.hidden && !o.deleted : !o?.hidden && !o?.deleted,
      )
      .filter(({ b }) => !s || `${b.name} ${b.city} ${b.industry}`.toLocaleLowerCase("tr").includes(s))
      .slice(0, 50);
  }, [q, overrides, bizView]);

  const saveOverride = async (id: string, patch: Record<string, unknown>, okMsg: string) => {
    const { error } = await supabase
      .from("business_overrides")
      .upsert({ business_id: id, ...patch, updated_by: user?.id }, { onConflict: "business_id" });
    if (error) toast.error(TR ? "İşlem yapılamadı (yetki gerekli)." : "Action failed (permission required).");
    else toast.success(okMsg);
    await qc.invalidateQueries({ queryKey: OVERRIDES_KEY });
  };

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
      <SupportSpecialities />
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
            {SUPPORT_CATEGORIES.map(category => <li key={category.id} className="space-y-2"><h3 className="mt-3 font-semibold text-primary">{category.label} · {(threads.data ?? []).filter(t => t.category === category.id && t.status !== "closed").length}</h3><ul className="space-y-2">{(threads.data ?? []).filter(t => t.category === category.id).slice(0, 40).map((t) => (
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
            ))}</ul></li>)}
            {!threads.data?.length && <li className="text-muted-foreground">{TR ? "Sohbet yok." : "No chats."}</li>}
          </ul>
        </section>

        <section className="rounded-2xl glass p-5">
          <div className="flex items-center justify-between mb-3 gap-2">
            <h2 className="text-sm font-semibold">{TR ? "İşletme yönetimi" : "Business management"}</h2>
            <div className="flex gap-1 text-[11px]">
              {(["active", "hidden", "deleted"] as const).map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setBizView(v)}
                  className={cn("rounded-md px-2 py-1 border border-border", bizView === v && "bg-primary text-primary-foreground border-primary")}
                >
                  {v === "active" ? (TR ? "Aktif" : "Active") : v === "hidden" ? (TR ? "Gizli" : "Hidden") : TR ? "Silinen" : "Deleted"}
                </button>
              ))}
            </div>
          </div>
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={TR ? "Ad, şehir veya sektör ara…" : "Search name, city or industry…"}
            className="mb-3 w-full rounded-lg border border-border bg-background px-3 py-2 text-xs outline-none focus:border-primary/50"
          />
          <ul className="space-y-1.5 text-xs max-h-[360px] overflow-y-auto">
            {bizList.length === 0 && <li className="text-muted-foreground">{TR ? "Kayıt yok." : "Nothing here."}</li>}
            {bizList.map(({ b, o }) => (
              <li key={b.id} className="flex items-center gap-2 rounded-lg bg-muted/40 px-3 py-2">
                <Link to="/business/$id" params={{ id: b.id }} className="min-w-0 flex-1 truncate font-medium hover:underline">
                  {b.name}
                </Link>
                <span className="hidden sm:inline text-muted-foreground truncate max-w-[140px]">{b.city} · {b.industry}</span>
                {bizView === "deleted" ? (
                  <IconBtn title={TR ? "Geri yükle" : "Restore"} onClick={() => void saveOverride(b.id, { deleted: false, hidden: false }, TR ? "Geri yüklendi." : "Restored.")}>
                    <RotateCcw className="h-3.5 w-3.5" />
                  </IconBtn>
                ) : (
                  <>
                    <IconBtn title={TR ? "Düzenle" : "Edit"} onClick={() => setEditing(b)}>
                      <Pencil className="h-3.5 w-3.5" />
                    </IconBtn>
                    <IconBtn
                      title={o?.hidden ? (TR ? "Göster" : "Show") : TR ? "Gizle" : "Hide"}
                      onClick={() =>
                        void saveOverride(b.id, { hidden: !o?.hidden }, o?.hidden ? (TR ? "Listede gösteriliyor." : "Now visible.") : TR ? "Listeden gizlendi." : "Hidden from list.")
                      }
                    >
                      {o?.hidden ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                    </IconBtn>
                    <IconBtn
                      title={TR ? "Sil" : "Delete"}
                      danger
                      onClick={() => {
                        void saveOverride(b.id, { deleted: true }, TR ? "İşletme silindi (Silinen sekmesinden geri alınabilir)." : "Business deleted (restore from Deleted tab).");
                      }}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </IconBtn>
                  </>
                )}
              </li>
            ))}
          </ul>
        </section>
      <KvkkRightsSection tr={TR} />
      {editing && (
        <EditBusinessDialog
          b={editing}
          tr={TR}
          onClose={() => setEditing(null)}
          onSave={async (patch) => {
            await saveOverride(editing.id, patch, TR ? "İşletme güncellendi." : "Business updated.");
            setEditing(null);
          }}
        />
      )}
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

function IconBtn({ children, title, onClick, danger }: { children: React.ReactNode; title: string; onClick: () => void; danger?: boolean }) {
  return (
    <button
      type="button"
      title={title}
      aria-label={title}
      onClick={onClick}
      className={cn("grid h-7 w-7 place-items-center rounded-md border border-border hover:bg-muted", danger && "text-destructive hover:bg-destructive/10")}
    >
      {children}
    </button>
  );
}

function EditBusinessDialog({
  b,
  tr,
  onClose,
  onSave,
}: {
  b: Business;
  tr: boolean;
  onClose: () => void;
  onSave: (patch: { name: string; city: string; industry: string; phone: string | null; email: string | null }) => Promise<void>;
}) {
  const [f, setF] = useState({ name: b.name, city: b.city, industry: b.industry, phone: b.phone ?? "", email: b.email ?? "" });
  const [busy, setBusy] = useState(false);
  const fields: [keyof typeof f, string][] = [
    ["name", tr ? "İşletme adı" : "Name"],
    ["city", tr ? "Şehir" : "City"],
    ["industry", tr ? "Sektör" : "Industry"],
    ["phone", tr ? "Telefon" : "Phone"],
    ["email", tr ? "E-posta" : "Email"],
  ];
  const valid = f.name.trim().length > 1 && f.name.length <= 120 && (!f.email || /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f.email));
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-background/70 p-4" onClick={onClose}>
      <div className="w-full max-w-md rounded-2xl border border-border bg-card p-5 space-y-3" onClick={(e) => e.stopPropagation()}>
        <h3 className="text-sm font-semibold">{tr ? "İşletmeyi düzenle" : "Edit business"}</h3>
        {fields.map(([k, label]) => (
          <label key={k} className="block text-xs space-y-1">
            <span className="text-muted-foreground">{label}</span>
            <input
              value={f[k]}
              maxLength={160}
              onChange={(e) => setF({ ...f, [k]: e.target.value })}
              className="w-full rounded-lg border border-border bg-background px-3 py-2 outline-none focus:border-primary/50"
            />
          </label>
        ))}
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="rounded-lg border border-border px-3 py-1.5 text-xs">
            {tr ? "Vazgeç" : "Cancel"}
          </button>
          <button
            type="button"
            disabled={!valid || busy}
            onClick={async () => {
              setBusy(true);
              await onSave({
                name: f.name.trim(),
                city: f.city.trim(),
                industry: f.industry.trim(),
                phone: f.phone.trim() || null,
                email: f.email.trim() || null,
              });
              setBusy(false);
            }}
            className="rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground disabled:opacity-50"
          >
            {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : tr ? "Kaydet" : "Save"}
          </button>
        </div>
      </div>
    </div>
  );
}
