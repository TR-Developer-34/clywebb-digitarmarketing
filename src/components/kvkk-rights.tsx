import { useUiCopy } from "@/lib/ui-copy";
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ShieldCheck, Download, Eye, Pencil, Trash2, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

type Prof = {
  id: string; full_name: string | null; phone: string | null; city: string | null;
  company: string | null; website: string | null; kvkk_accepted_at: string | null; created_at: string;
};

const PURPOSES_TR = [
  ["Ad, e-posta, telefon", "Hesap yönetimi ve iletişim"],
  ["IP ve konum kayıtları", "Güvenlik ve kötüye kullanım tespiti (3 ay saklanır)"],
  ["Ödeme geçmişi", "Faturalandırma ve yasal yükümlülük"],
  ["Destek sohbetleri", "Destek hizmeti ve kalite"],
];
const PURPOSES_EN = [
  ["Name, email, phone", "Account management and contact"],
  ["IP and location logs", "Security and abuse detection (kept 3 months)"],
  ["Payment history", "Billing and legal obligations"],
  ["Support chats", "Support service and quality"],
];

async function collect(uid: string) {
  const [p, logs, orders, threads, subs, account] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", uid).maybeSingle(),
    supabase.from("access_logs").select("action, ip_address, city, country, created_at").eq("user_id", uid).order("created_at", { ascending: false }).limit(200),
    supabase.from("payment_orders").select("merchant_oid, tier, amount_try, provider, status, created_at").eq("user_id", uid),
    supabase.from("support_threads").select("id, subject, status, created_at").eq("user_id", uid),
    supabase.from("subscriptions").select("tier, updated_at").eq("user_id", uid).maybeSingle(),
    supabase.rpc("kvkk_account_email", { _target: uid }),
  ]);
  if (account.error) throw new Error("E-posta bilgisi alınamadı.");
  return { account: account.data?.[0] ?? null, profile: p.data, subscription: subs.data, access_logs: logs.data ?? [], payment_orders: orders.data ?? [], support_threads: threads.data ?? [] };
}

export function KvkkRightsSection({ tr }: { tr: boolean }) {
  const copy = useUiCopy();
  const [q, setQ] = useState("");
  const [sel, setSel] = useState<Prof | null>(null);
  const [mode, setMode] = useState<"view" | "edit" | null>(null);
  const [eraseArm, setEraseArm] = useState(false);
  const [busy, setBusy] = useState(false);
  const qc = useQueryClient();

  const users = useQuery({
    queryKey: ["kvkk-users", q],
    queryFn: async () => {
      let r = supabase.from("profiles").select("id, full_name, phone, city, company, website, kvkk_accepted_at, created_at").order("created_at", { ascending: false }).limit(30);
      if (q.trim()) r = r.ilike("full_name", `%${q.trim()}%`);
      const { data } = await r;
      return (data ?? []) as Prof[];
    },
  });

  const detail = useQuery({
    queryKey: ["kvkk-detail", sel?.id],
    enabled: Boolean(sel && mode === "view"),
    queryFn: () => collect(sel!.id),
  });

  const history = useQuery({
    queryKey: ["kvkk-history", sel?.id],
    enabled: Boolean(sel),
    queryFn: async () => (await supabase.from("kvkk_actions").select("action, note, created_at").eq("target_user", sel!.id).order("created_at", { ascending: false }).limit(20)).data ?? [],
  });

  const log = (uid: string, action: "view" | "export") => void supabase.rpc("kvkk_log_action", { _target: uid, _action: action });

  const pick = (u: Prof, m: "view" | "edit") => {
    setSel(u); setMode(m); setEraseArm(false);
    if (m === "view") log(u.id, "view");
  };

  const exportJson = async (u: Prof) => {
    const data = await collect(u.id);
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `kvkk-${u.id.slice(0, 8)}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
    log(u.id, "export");
    void qc.invalidateQueries({ queryKey: ["kvkk-history", u.id] });
  };

  const erase = async (u: Prof) => {
    if (!eraseArm) { setEraseArm(true); return; }
    setBusy(true);
    const { error } = await supabase.rpc("kvkk_erase_user", { _target: u.id, _note: "KVKK silme talebi" });
    setBusy(false);
    setEraseArm(false);
    if (error) toast.error(error.message.includes("own") ? (tr ? "Kendi verinizi buradan silemezsiniz." : "Cannot erase your own data.") : (tr ? "Silinemedi." : "Erase failed."));
    else { toast.success(tr ? "Kişisel veriler silindi." : "Personal data erased."); setSel(null); void qc.invalidateQueries({ queryKey: ["kvkk-users"] }); }
  };

  const purposes = tr ? PURPOSES_TR : PURPOSES_EN;

  return (
    <section className="rounded-2xl glass p-5 mt-5">
      <div className="flex items-center gap-2 mb-3">
        <ShieldCheck className="h-4 w-4 text-primary" />
        <h2 className="text-sm font-semibold">{tr ? "KVKK hakları yönetimi" : "KVKK rights management"}</h2>
      </div>
      <p className="text-[11px] text-muted-foreground mb-3">{tr ? "Her satırda: görüntüle, güncelle, dışa aktar ve kalıcı sil. Bu işlemler yalnızca moderatör ve admin hesaplarıyla yapılabilir; diğer hesaplar sunucu tarafından reddedilir." : "Per row: view, update, export, erase permanently. Only moderator and admin accounts can do this; others are rejected by the server."}</p>
      <div className="grid gap-4 lg:grid-cols-2">
        <div>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={tr ? "Üye ara (ad)" : "Search member (name)"}
            className="w-full h-9 px-3 mb-2 rounded-lg bg-white/[0.04] border border-border text-sm" />
          <ul className="divide-y divide-border max-h-80 overflow-y-auto">
            {(users.data ?? []).map((u) => (
              <li key={u.id} className={`py-2 flex items-center gap-2 text-sm ${sel?.id === u.id ? "text-primary" : ""}`}>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{u.full_name ?? u.id.slice(0, 8)}</p>
                  <p className="text-[11px] text-muted-foreground">
                    {u.kvkk_accepted_at ? (tr ? "KVKK onaylı: " : "KVKK accepted: ") + new Date(u.kvkk_accepted_at).toLocaleDateString(tr ? "tr-TR" : "en-US") : tr ? "KVKK onayı yok" : "No KVKK consent"}
                  </p>
                </div>
                <button title={tr ? "Görüntüle" : "View"} onClick={() => pick(u, "view")} className="p-1.5 rounded hover:bg-white/10"><Eye className="h-3.5 w-3.5" /></button>
                <button title={tr ? "Düzelt" : "Correct"} onClick={() => pick(u, "edit")} className="p-1.5 rounded hover:bg-white/10"><Pencil className="h-3.5 w-3.5" /></button>
                <button title={tr ? "Dışa aktar" : "Export"} onClick={() => void exportJson(u)} className="p-1.5 rounded hover:bg-white/10"><Download className="h-3.5 w-3.5" /></button>
                <button title={tr ? "Kalıcı sil" : "Erase permanently"} onClick={() => { setSel(u); setMode(null); setEraseArm(true); }} className="p-1.5 rounded hover:bg-destructive/20 text-destructive"><Trash2 className="h-3.5 w-3.5" /></button>
              </li>
            ))}
          </ul>
        </div>

        <div className="text-sm space-y-3">
          {!sel && (
            <div>
              <p className="text-xs font-semibold mb-1">{tr ? "İşleme amaçları" : "Processing purposes"}</p>
              <ul className="space-y-1 text-xs text-muted-foreground">
                {purposes.map(([d, p]) => <li key={d}><span className="text-foreground">{d}:</span> {p}</li>)}
              </ul>
            </div>
          )}
          {sel && mode === "view" && (
            detail.isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : detail.data && (
              <div className="space-y-2 text-xs">
                <p><b>{copy("E-posta:")}</b> {detail.data.account?.email ?? "—"}</p>
                <p><b>{copy("Doğrulama:")}</b> {detail.data.account?.email_confirmed_at ? `${copy("Doğrulanmış hesap")} · ${new Date(detail.data.account.email_confirmed_at).toLocaleString(tr ? "tr-TR" : "en-US")}` : copy("E-posta doğrulanmadı")}</p>
                <p><b>{tr ? "Paket" : "Plan"}:</b> {detail.data.subscription?.tier ?? "free"}</p>
                <p><b>{tr ? "Telefon / Şehir" : "Phone / City"}:</b> {sel.phone ?? "—"} / {sel.city ?? "—"}</p>
                <p><b>{tr ? "Erişim kaydı" : "Access logs"}:</b> {detail.data.access_logs.length} — {tr ? "son" : "last"}: {detail.data.access_logs[0]?.ip_address ?? "—"} {detail.data.access_logs[0]?.city ?? ""}</p>
                <p><b>{tr ? "Ödeme" : "Payments"}:</b> {detail.data.payment_orders.length} · <b>{tr ? "Sohbet" : "Chats"}:</b> {detail.data.support_threads.length}</p>
                <div className="pt-2">
                  <p className="font-semibold mb-1">{tr ? "Amaç kontrolü" : "Purpose check"}</p>
                  {purposes.map(([d, p]) => <p key={d} className="text-muted-foreground">✓ {d} → {p}</p>)}
                </div>
              </div>
            )
          )}
          {sel && mode === "edit" && <CorrectForm key={sel.id} u={sel} tr={tr} onDone={() => { void qc.invalidateQueries({ queryKey: ["kvkk-users"] }); void qc.invalidateQueries({ queryKey: ["kvkk-history", sel.id] }); }} />}
          {sel && (
            <>
              <button onClick={() => void erase(sel)} disabled={busy}
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold bg-destructive/15 text-destructive hover:bg-destructive/25">
                {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />}
                {eraseArm ? (tr ? "Kalıcı silmek için tekrar tıklayın" : "Click again to erase permanently") : (tr ? "Kişisel verileri sil" : "Erase personal data")}
              </button>
              <div>
                <p className="text-xs font-semibold mb-1">{tr ? "İşlem geçmişi" : "Action history"}</p>
                <ul className="text-[11px] text-muted-foreground space-y-0.5">
                  {(history.data ?? []).map((h, i) => <li key={i}>{new Date(h.created_at).toLocaleString(tr ? "tr-TR" : "en-US")} — {h.action}</li>)}
                  {history.data?.length === 0 && <li>—</li>}
                </ul>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}

function CorrectForm({ u, tr, onDone }: { u: Prof; tr: boolean; onDone: () => void }) {
  const [f, setF] = useState({ full_name: u.full_name ?? "", phone: u.phone ?? "", city: u.city ?? "", company: u.company ?? "", website: u.website ?? "" });
  const [busy, setBusy] = useState(false);
  const save = async () => {
    setBusy(true);
    const n = (s: string) => (s.trim() ? s.trim() : null) as string;
    const { error } = await supabase.rpc("kvkk_correct_profile", {
      _target: u.id, _full_name: n(f.full_name), _phone: n(f.phone), _city: n(f.city), _company: n(f.company), _website: n(f.website), _note: "KVKK düzeltme talebi",
    });
    setBusy(false);
    if (error) toast.error(tr ? "Kaydedilemedi." : "Save failed.");
    else { toast.success(tr ? "Bilgiler düzeltildi." : "Data corrected."); onDone(); }
  };
  const labels: Record<keyof typeof f, string> = tr
    ? { full_name: "Ad Soyad", phone: "Telefon", city: "Şehir", company: "Firma", website: "Web sitesi" }
    : { full_name: "Full name", phone: "Phone", city: "City", company: "Company", website: "Website" };
  return (
    <div className="space-y-2">
      {(Object.keys(f) as (keyof typeof f)[]).map((k) => (
        <input key={k} value={f[k]} placeholder={labels[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })}
          className="w-full h-8 px-2 rounded-lg bg-white/[0.04] border border-border text-xs" />
      ))}
      <button onClick={() => void save()} disabled={busy} className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-primary text-primary-foreground">
        {tr ? "Kaydet" : "Save"}
      </button>
    </div>
  );
}
