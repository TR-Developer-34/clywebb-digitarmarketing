import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { DashboardLayout } from "@/components/dashboard-layout";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { useI18n, fmtMoney } from "@/lib/i18n";
import { Plus, Download, Trash2, Mail, Phone, Loader2, KanbanSquare } from "lucide-react";

export const Route = createFileRoute("/crm")({
  head: () => ({
    meta: [
      { title: "CRM — ClyWebb" },
      {
        name: "description",
        content:
          "ClyWebb CRM: potansiyel işletmelerinizi ekleyin, aşamalarını takip edin, e-posta ile iletişime geçin ve CSV olarak dışa aktarın.",
      },
      { property: "og:title", content: "CRM — ClyWebb" },
      { property: "og:description", content: "Fırsatlarınızı tek panelden yönetin." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CrmPage,
});

type Lead = {
  id: string;
  business_name: string;
  contact_email: string | null;
  phone: string | null;
  city: string | null;
  industry: string | null;
  status: string;
  value: number;
  notes: string | null;
  created_at: string;
};

const STAGES = ["new", "contacted", "qualified", "proposal", "won", "lost"] as const;

function CrmPage() {
  const { user } = useAuth();
  const { lang } = useI18n();
  const tr = lang === "tr";
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    business_name: "",
    contact_email: "",
    phone: "",
    city: "",
    industry: "",
    value: "",
    notes: "",
  });

  const stageLabel = (s: string) =>
    tr
      ? { new: "Yeni", contacted: "İletişim kuruldu", qualified: "Nitelikli", proposal: "Teklif", won: "Kazanıldı", lost: "Kaybedildi" }[s] ?? s
      : { new: "New", contacted: "Contacted", qualified: "Qualified", proposal: "Proposal", won: "Won", lost: "Lost" }[s] ?? s;

  const load = async () => {
    setLoading(true);
    const { data, error: e } = await supabase
      .from("crm_leads")
      .select("*")
      .order("created_at", { ascending: false });
    if (e) setError(tr ? "Kayıtlar yüklenemedi." : "Could not load records.");
    setLeads((data ?? []) as Lead[]);
    setLoading(false);
  };

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const addLead = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !form.business_name.trim()) return;
    setSaving(true);
    setError(null);
    const { error: err } = await supabase.from("crm_leads").insert({
      user_id: user.id,
      business_name: form.business_name.trim(),
      contact_email: form.contact_email.trim() || null,
      phone: form.phone.trim() || null,
      city: form.city.trim() || null,
      industry: form.industry.trim() || null,
      value: Number(form.value) || 0,
      notes: form.notes.trim() || null,
    });
    setSaving(false);
    if (err) {
      setError(tr ? "Kayıt eklenemedi." : "Could not add record.");
      return;
    }
    setForm({ business_name: "", contact_email: "", phone: "", city: "", industry: "", value: "", notes: "" });
    void load();
  };

  const updateStatus = async (id: string, status: string) => {
    setLeads((cur) => cur.map((l) => (l.id === id ? { ...l, status } : l)));
    await supabase.from("crm_leads").update({ status }).eq("id", id);
  };

  const removeLead = async (id: string) => {
    setLeads((cur) => cur.filter((l) => l.id !== id));
    await supabase.from("crm_leads").delete().eq("id", id);
  };

  const totals = useMemo(() => {
    const pipeline = leads.filter((l) => l.status !== "lost").reduce((s, l) => s + Number(l.value || 0), 0);
    const won = leads.filter((l) => l.status === "won").reduce((s, l) => s + Number(l.value || 0), 0);
    return { count: leads.length, pipeline, won };
  }, [leads]);

  const exportCsv = () => {
    const head = ["business_name", "contact_email", "phone", "city", "industry", "status", "value", "notes", "created_at"];
    const csv = [
      head.join(","),
      ...leads.map((l) =>
        head
          .map((k) => {
            const v = (l as unknown as Record<string, unknown>)[k];
            return `"${String(v ?? "").replace(/"/g, '""')}"`;
          })
          .join(","),
      ),
    ].join("\n");
    const blob = new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8;" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `clywebb-crm-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  if (!user) {
    return (
      <DashboardLayout title="CRM" subtitle={tr ? "Fırsat yönetimi" : "Pipeline management"}>
        <div className="rounded-2xl glass p-10 text-center text-sm text-muted-foreground">
          {tr ? "CRM'i kullanmak için giriş yapın." : "Sign in to use the CRM."}
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout
      title="CRM"
      subtitle={tr ? "Fırsatlarınızı ekleyin, aşamaları takip edin ve dışa aktarın" : "Track your pipeline and export it"}
      actions={
        <button
          onClick={exportCsv}
          disabled={leads.length === 0}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-border hover:border-primary/40 disabled:opacity-50"
        >
          <Download className="h-3.5 w-3.5" /> CSV
        </button>
      }
    >
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <Kpi label={tr ? "Toplam kayıt" : "Total records"} value={String(totals.count)} />
          <Kpi label={tr ? "Açık pipeline" : "Open pipeline"} value={fmtMoney(totals.pipeline)} />
          <Kpi label={tr ? "Kazanılan" : "Won"} value={fmtMoney(totals.won)} />
        </div>

        <form onSubmit={addLead} className="rounded-2xl glass p-4 lg:p-5">
          <div className="flex items-center gap-2 mb-3">
            <KanbanSquare className="h-4 w-4 text-primary" />
            <h2 className="text-sm font-semibold">{tr ? "Yeni fırsat ekle" : "Add opportunity"}</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <Input value={form.business_name} onChange={(v) => setForm({ ...form, business_name: v })} placeholder={tr ? "İşletme adı *" : "Business name *"} />
            <Input value={form.contact_email} onChange={(v) => setForm({ ...form, contact_email: v })} placeholder={tr ? "E-posta" : "Email"} type="email" />
            <Input value={form.phone} onChange={(v) => setForm({ ...form, phone: v })} placeholder={tr ? "Telefon" : "Phone"} />
            <Input value={form.city} onChange={(v) => setForm({ ...form, city: v })} placeholder={tr ? "Şehir" : "City"} />
            <Input value={form.industry} onChange={(v) => setForm({ ...form, industry: v })} placeholder={tr ? "Sektör" : "Industry"} />
            <Input value={form.value} onChange={(v) => setForm({ ...form, value: v })} placeholder={tr ? "Tahmini değer" : "Estimated value"} type="number" />
          </div>
          <Input
            className="mt-3"
            value={form.notes}
            onChange={(v) => setForm({ ...form, notes: v })}
            placeholder={tr ? "Notlar" : "Notes"}
          />
          {error && <p className="mt-2 text-xs text-destructive">{error}</p>}
          <button
            type="submit"
            disabled={saving || !form.business_name.trim()}
            className="mt-3 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold bg-gradient-to-r from-primary to-chart-3 text-primary-foreground hover:opacity-90 disabled:opacity-60"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
            {tr ? "Ekle" : "Add"}
          </button>
        </form>

        <div className="rounded-2xl glass overflow-x-auto">
          {loading ? (
            <div className="p-10 text-center text-sm text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin inline mr-2" />
              {tr ? "Yükleniyor…" : "Loading…"}
            </div>
          ) : leads.length === 0 ? (
            <div className="p-10 text-center text-sm text-muted-foreground">
              {tr ? "Henüz fırsat yok. Yukarıdan ekleyin veya arama sayfasından CRM'e gönderin." : "No opportunities yet."}
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-[11px] uppercase tracking-wider text-muted-foreground border-b border-border">
                  <th className="px-4 py-3">{tr ? "İşletme" : "Business"}</th>
                  <th className="px-4 py-3">{tr ? "İletişim" : "Contact"}</th>
                  <th className="px-4 py-3">{tr ? "Aşama" : "Stage"}</th>
                  <th className="px-4 py-3 text-right">{tr ? "Değer" : "Value"}</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody>
                {leads.map((l) => (
                  <tr key={l.id} className="border-b border-border last:border-0 hover:bg-primary/5">
                    <td className="px-4 py-3">
                      <p className="font-medium">{l.business_name}</p>
                      <p className="text-[11px] text-muted-foreground">
                        {[l.industry, l.city].filter(Boolean).join(" · ")}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-xs">
                      <div className="flex flex-wrap gap-2">
                        {l.contact_email && (
                          <a
                            href={`mailto:${l.contact_email}`}
                            className="inline-flex items-center gap-1 text-primary hover:underline"
                          >
                            <Mail className="h-3 w-3" /> {l.contact_email}
                          </a>
                        )}
                        {l.phone && (
                          <a href={`tel:${l.phone}`} className="inline-flex items-center gap-1 text-muted-foreground">
                            <Phone className="h-3 w-3" /> {l.phone}
                          </a>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={l.status}
                        onChange={(e) => void updateStatus(l.id, e.target.value)}
                        className="h-8 px-2 rounded-lg bg-white/[0.04] border border-border text-xs"
                      >
                        {STAGES.map((s) => (
                          <option key={s} value={s} className="bg-background">
                            {stageLabel(s)}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums">{fmtMoney(Number(l.value || 0))}</td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => void removeLead(l.id)}
                        className="p-1.5 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive"
                        aria-label={tr ? "Sil" : "Delete"}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}

function Kpi({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl glass p-4">
      <p className="text-[11px] uppercase tracking-wider text-muted-foreground">{label}</p>
      <p className="mt-1 text-xl font-bold tabular-nums">{value}</p>
    </div>
  );
}

function Input({
  value,
  onChange,
  placeholder,
  type = "text",
  className = "",
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  type?: string;
  className?: string;
}) {
  return (
    <input
      type={type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className={`w-full h-11 px-3 rounded-xl bg-white/[0.04] border border-border focus:border-primary/50 focus:outline-none text-sm ${className}`}
    />
  );
}
