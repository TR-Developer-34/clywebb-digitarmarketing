import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/dashboard-layout";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import { Megaphone, Send, Trash2, Loader2, Eye, EyeOff } from "lucide-react";

export const Route = createFileRoute("/announcements")({
  head: () => ({
    links: [{ rel: "canonical", href: "https://clywebb-digitarmarketing.lovable.app/announcements" }],
    meta: [
      { property: "og:url", content: "https://clywebb-digitarmarketing.lovable.app/announcements" },
      { title: "Duyurular — ClyWebb" },
      {
        name: "description",
        content: "ClyWebb moderatör paneli: tüm kullanıcılara ulaşan duyurular oluşturun, yayınlayın ve yönetin.",
      },
      { property: "og:title", content: "Duyurular — ClyWebb" },
      { property: "og:description", content: "Tüm kullanıcılara duyuru yayınlayın." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AnnouncementsPage,
});

type Row = {
  id: string;
  title: string;
  body: string;
  level: string;
  published: boolean;
  created_at: string;
};

function AnnouncementsPage() {
  const { user, isModerator } = useAuth();
  const { lang } = useI18n();
  const tr = lang === "tr";
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({ title: "", body: "", level: "info", published: true });

  const load = async () => {
    setLoading(true);
    const { data } = await supabase
      .from("announcements")
      .select("id, title, body, level, published, created_at")
      .order("created_at", { ascending: false });
    setRows((data ?? []) as Row[]);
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

  if (!isModerator) {
    return (
      <DashboardLayout title={tr ? "Duyurular" : "Announcements"}>
        <div className="rounded-2xl glass p-10 text-center text-sm text-muted-foreground">
          {tr ? "Bu alan yalnızca moderatörlere açıktır." : "This area is moderators only."}
        </div>
      </DashboardLayout>
    );
  }

  const publish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !form.title.trim() || !form.body.trim()) return;
    setSaving(true);
    setError(null);
    const { error: err } = await supabase.from("announcements").insert({
      title: form.title.trim(),
      body: form.body.trim(),
      level: form.level,
      published: form.published,
      author_id: user.id,
    });
    setSaving(false);
    if (err) {
      setError(tr ? "Duyuru kaydedilemedi." : "Could not save announcement.");
      return;
    }
    setForm({ title: "", body: "", level: "info", published: true });
    void load();
  };

  const toggle = async (r: Row) => {
    setRows((cur) => cur.map((x) => (x.id === r.id ? { ...x, published: !x.published } : x)));
    await supabase.from("announcements").update({ published: !r.published }).eq("id", r.id);
  };

  const remove = async (id: string) => {
    setRows((cur) => cur.filter((x) => x.id !== id));
    await supabase.from("announcements").delete().eq("id", id);
  };

  return (
    <DashboardLayout
      title={tr ? "Duyurular" : "Announcements"}
      subtitle={tr ? "Tüm kullanıcılara ulaşan zorunlu bildirimler" : "Broadcast messages for every user"}
    >
      <div className="space-y-6">
        <form onSubmit={publish} className="rounded-2xl glass p-4 lg:p-5">
          <div className="flex items-center gap-2 mb-3">
            <Megaphone className="h-4 w-4 text-primary" />
            <h2 className="text-sm font-semibold">{tr ? "Yeni duyuru" : "New announcement"}</h2>
          </div>
          <input
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder={tr ? "Başlık" : "Title"}
            className="w-full h-11 px-3 rounded-xl bg-white/[0.04] border border-border focus:border-primary/50 focus:outline-none text-sm"
          />
          <textarea
            value={form.body}
            onChange={(e) => setForm({ ...form, body: e.target.value })}
            placeholder={tr ? "Mesaj metni" : "Message body"}
            rows={4}
            className="mt-3 w-full p-3 rounded-xl bg-white/[0.04] border border-border focus:border-primary/50 focus:outline-none text-sm resize-y"
          />
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <select
              value={form.level}
              onChange={(e) => setForm({ ...form, level: e.target.value })}
              className="h-10 px-3 rounded-xl bg-white/[0.04] border border-border text-sm"
            >
              <option value="info" className="bg-background">{tr ? "Bilgi" : "Info"}</option>
              <option value="warning" className="bg-background">{tr ? "Uyarı" : "Warning"}</option>
              <option value="critical" className="bg-background">{tr ? "Kritik" : "Critical"}</option>
            </select>
            <label className="inline-flex items-center gap-2 text-xs text-muted-foreground">
              <input
                type="checkbox"
                checked={form.published}
                onChange={(e) => setForm({ ...form, published: e.target.checked })}
                className="accent-[hsl(var(--primary))]"
              />
              {tr ? "Hemen yayınla" : "Publish immediately"}
            </label>
            <button
              type="submit"
              disabled={saving || !form.title.trim() || !form.body.trim()}
              className="ml-auto inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold bg-gradient-to-r from-primary to-chart-3 text-primary-foreground hover:opacity-90 disabled:opacity-60"
            >
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              {tr ? "Paylaş" : "Send"}
            </button>
          </div>
          {error && <p className="mt-2 text-xs text-destructive">{error}</p>}
        </form>

        <div className="space-y-3">
          {loading ? (
            <div className="rounded-2xl glass p-10 text-center text-sm text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin inline mr-2" />
              {tr ? "Yükleniyor…" : "Loading…"}
            </div>
          ) : rows.length === 0 ? (
            <div className="rounded-2xl glass p-10 text-center text-sm text-muted-foreground">
              {tr ? "Henüz duyuru yok." : "No announcements yet."}
            </div>
          ) : (
            rows.map((r) => (
              <article key={r.id} className="rounded-2xl glass p-4 flex items-start gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-sm">{r.title}</h3>
                    <span
                      className={`text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full ${
                        r.level === "critical"
                          ? "bg-destructive/15 text-destructive"
                          : r.level === "warning"
                            ? "bg-chart-3/15 text-chart-3"
                            : "bg-primary/15 text-primary"
                      }`}
                    >
                      {r.level}
                    </span>
                    {!r.published && (
                      <span className="text-[10px] uppercase tracking-wider text-muted-foreground">
                        {tr ? "taslak" : "draft"}
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground whitespace-pre-line">{r.body}</p>
                  <p className="mt-1.5 text-[10px] text-muted-foreground">
                    {new Date(r.created_at).toLocaleString(tr ? "tr-TR" : "en-GB")}
                  </p>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button onClick={() => void toggle(r)} className="p-2 rounded-lg hover:bg-white/5" title={tr ? "Yayın durumu" : "Toggle"}>
                    {r.published ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                  </button>
                  <button
                    onClick={() => void remove(r.id)}
                    className="p-2 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </article>
            ))
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
