import { useUiCopy } from "@/lib/ui-copy";
import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { DashboardLayout } from "@/components/dashboard-layout";
import { useAuth, type AppRole } from "@/lib/auth";
import { supabase } from "@/integrations/supabase/client";
import { useEffect, useState, useCallback } from "react";
import {
  ContextMenu, ContextMenuTrigger, ContextMenuContent,
  ContextMenuItem, ContextMenuSeparator, ContextMenuLabel,
} from "@/components/ui/context-menu";
import { ShieldCheck, Sparkles, User as UserIcon, Search as SearchIcon, RefreshCw, Users as UsersIcon } from "lucide-react";

export const Route = createFileRoute("/users")({
  head: () => ({
    links: [{ rel: "canonical", href: "https://clywebb-digitarmarketing.lovable.app/users" }],
    meta: [
      { property: "og:url", content: "https://clywebb-digitarmarketing.lovable.app/users" },
      { title: "Kullanıcı Yönetimi — ClyWebb" },
      { property: "og:title", content: "Kullanıcı Yönetimi — ClyWebb" },
      { property: "og:description", content: "ClyWebb yetkili kullanıcı ve rol yönetimi." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "description", content: "Moderatörler için kullanıcı listesi, rol atama ve beta yetkilendirmesi." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: UsersPage,
});

type Row = {
  id: string;
  email: string | null;
  full_name: string | null;
  company: string | null;
  city: string | null;
  roles: AppRole[];
};

function UsersPage() {
  const copy = useUiCopy();
  const { user, isModerator, loading, grantRole, revokeRole } = useAuth();
  const [rows, setRows] = useState<Row[]>([]);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const [flash, setFlash] = useState<string | null>(null);

  const load = useCallback(async () => {
    setBusy(true);
    setErr(null);
    try {
      const [{ data: profiles, error: pe }, { data: roles, error: re }] = await Promise.all([
        supabase.from("profiles").select("id, full_name, company, city"),
        supabase.from("user_roles").select("user_id, role"),
      ]);
      if (pe) throw pe;
      if (re) throw re;
      const roleMap = new Map<string, AppRole[]>();
      ((roles ?? []) as { user_id: string; role: AppRole }[]).forEach((r) => {
        const arr = roleMap.get(r.user_id) ?? [];
        arr.push(r.role);
        roleMap.set(r.user_id, arr);
      });
      const mapped: Row[] = (profiles ?? []).map((p: any) => ({
        id: p.id,
        email: null,
        full_name: p.full_name,
        company: p.company,
        city: p.city,
        roles: roleMap.get(p.id) ?? [],
      }));
      mapped.sort((a, b) => (a.full_name ?? "").localeCompare(b.full_name ?? ""));
      setRows(mapped);
    } catch (e: any) {
      setErr(e?.message ?? copy("Yüklenemedi"));
    } finally {
      setBusy(false);
    }
  }, []);

  useEffect(() => {
    if (isModerator) void load();
  }, [isModerator, load]);

  if (loading) {
    return <DashboardLayout title={copy("Kullanıcılar")}><div className="p-8 text-sm text-muted-foreground">{copy("Yükleniyor…")}</div></DashboardLayout>;
  }
  if (!user) {
    return (
      <DashboardLayout title={copy("Kullanıcılar")}>
        <div className="max-w-md mx-auto rounded-2xl glass p-8 text-center">
          <p>{copy("Bu sayfayı görüntülemek için giriş yapmalısınız.")}</p>
          <Link to="/auth" className="mt-4 inline-flex px-4 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-semibold">{copy("Giriş yap")}</Link>
        </div>
      </DashboardLayout>
    );
  }
  if (!isModerator) {
    return (
      <DashboardLayout title={copy("Kullanıcılar")}>
        <div className="max-w-md mx-auto rounded-2xl glass p-8 text-center">
          <ShieldCheck className="h-8 w-8 mx-auto text-primary mb-3" />
          <h2 className="text-lg font-bold">{copy("Yetkisiz erişim")}</h2>
          <p className="mt-2 text-sm text-muted-foreground">{copy("Bu bölüm yalnızca moderatörler içindir.")}</p>
        </div>
      </DashboardLayout>
    );
  }

  const filtered = rows.filter((r) => {
    if (!q) return true;
    const s = q.toLowerCase();
    return (r.full_name ?? "").toLowerCase().includes(s)
      || (r.company ?? "").toLowerCase().includes(s)
      || (r.city ?? "").toLowerCase().includes(s)
      || r.id.toLowerCase().includes(s);
  });

  const doGrant = async (uid: string, role: AppRole) => {
    const { error } = await grantRole(uid, role);
    if (error) { setErr(error); return; }
    setFlash(copy("{role} rolü verildi").replace("{role}", role));
    setTimeout(() => setFlash(null), 1800);
    await load();
  };
  const doRevoke = async (uid: string, role: AppRole) => {
    const { error } = await revokeRole(uid, role);
    if (error) { setErr(error); return; }
    setFlash(copy("{role} rolü kaldırıldı").replace("{role}", role));
    setTimeout(() => setFlash(null), 1800);
    await load();
  };

  return (
    <DashboardLayout
      title={copy("Kullanıcı Yönetimi")}
      subtitle={copy("Bir satıra sağ tıklayarak rol atayın veya kaldırın.")}
      actions={
        <button onClick={() => load()} disabled={busy}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-semibold border border-border hover:border-primary/40 disabled:opacity-60">
          <RefreshCw className={`h-4 w-4 ${busy ? "animate-spin" : ""}`} /> {copy("Yenile")}</button>
      }
    >
      <div className="rounded-2xl glass p-4 lg:p-6">
        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between mb-4">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <UsersIcon className="h-4 w-4 text-primary" />
            <span>{filtered.length} {copy("kullanıcı")}</span>
          </div>
          <div className="relative w-full sm:max-w-sm">
            <SearchIcon className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={copy("İsim, şirket, şehir veya kullanıcı ID")}
              className="w-full h-10 pl-9 pr-3 rounded-xl bg-white/[0.04] border border-border focus:border-primary/50 focus:outline-none text-sm"
            />
          </div>
        </div>

        {err && (
          <div className="mb-3 rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive">{err}</div>
        )}
        {flash && (
          <div className="mb-3 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-400">{flash}</div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-[11px] uppercase tracking-wider text-muted-foreground border-b border-border">
                <th className="py-2 pr-3">{copy("Kullanıcı")}</th>
                <th className="py-2 pr-3">{copy("Şirket")}</th>
                <th className="py-2 pr-3">{copy("Şehir")}</th>
                <th className="py-2 pr-3">{copy("Roller")}</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((r) => (
                <ContextMenu key={r.id}>
                  <ContextMenuTrigger asChild>
                    <tr className="border-b border-border/60 hover:bg-white/[0.03] cursor-context-menu">
                      <td className="py-2.5 pr-3">
                        <div className="flex items-center gap-2">
                          <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-primary to-chart-3 grid place-items-center text-primary-foreground text-xs font-bold">
                            {(r.full_name ?? "?").split(/\s+/).map((x) => x[0]).join("").slice(0, 2).toUpperCase()}
                          </div>
                          <div className="min-w-0">
                            <div className="font-medium truncate">{r.full_name ?? copy("(isimsiz)")}</div>
                            <div className="text-[10px] text-muted-foreground truncate">{r.id.slice(0, 8)}…</div>
                          </div>
                        </div>
                      </td>
                      <td className="py-2.5 pr-3 text-muted-foreground">{r.company ?? "—"}</td>
                      <td className="py-2.5 pr-3 text-muted-foreground">{r.city ?? "—"}</td>
                      <td className="py-2.5 pr-3">
                        <div className="flex flex-wrap gap-1">
                          {r.roles.length === 0 && <span className="text-[10px] text-muted-foreground">—</span>}
                          {r.roles.map((role) => (
                            <RoleChip key={role} role={role} />
                          ))}
                        </div>
                      </td>
                    </tr>
                  </ContextMenuTrigger>
                  <ContextMenuContent className="w-56">
                    <ContextMenuLabel className="truncate">{r.full_name ?? r.id.slice(0, 8)}</ContextMenuLabel>
                    <ContextMenuSeparator />
                    {r.roles.includes("beta") ? (
                      <ContextMenuItem onClick={() => doRevoke(r.id, "beta")}>
                        <Sparkles className="h-4 w-4 mr-2" /> {copy("Beta rolünü kaldır")}</ContextMenuItem>
                    ) : (
                      <ContextMenuItem onClick={() => doGrant(r.id, "beta")}>
                        <Sparkles className="h-4 w-4 mr-2" /> {copy("Beta rolü ver")}</ContextMenuItem>
                    )}
                    {r.roles.includes("moderator") ? (
                      <ContextMenuItem onClick={() => doRevoke(r.id, "moderator")}>
                        <ShieldCheck className="h-4 w-4 mr-2" /> {copy("Moderatör yetkisini kaldır")}</ContextMenuItem>
                    ) : (
                      <ContextMenuItem onClick={() => doGrant(r.id, "moderator")}>
                        <ShieldCheck className="h-4 w-4 mr-2" /> {copy("Moderatör yap")}</ContextMenuItem>
                    )}
                    <ContextMenuSeparator />
                    <ContextMenuItem
                      onClick={() => navigator.clipboard?.writeText(r.id)}
                    >
                      <UserIcon className="h-4 w-4 mr-2" /> {copy("Kullanıcı ID'sini kopyala")}</ContextMenuItem>
                  </ContextMenuContent>
                </ContextMenu>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && !busy && (
            <div className="text-center text-sm text-muted-foreground py-8">{copy("Sonuç bulunamadı.")}</div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}

function RoleChip({ role }: { role: AppRole }) {
  const styles: Record<AppRole, string> = {
    admin: "bg-rose-500/20 text-rose-300 border-rose-500/40",
    moderator: "bg-primary/20 text-primary border-primary/40",
    beta: "bg-amber-500/20 text-amber-300 border-amber-500/40",
    user: "bg-white/10 text-muted-foreground border-white/10",
  };
  return (
    <span className={`px-1.5 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider border ${styles[role]}`}>
      {role}
    </span>
  );
}
