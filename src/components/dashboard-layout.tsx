import { useUiCopy } from "@/lib/ui-copy";
import { Link, useRouterState } from "@tanstack/react-router";
import {
  LayoutDashboard,
  Search,
  Radar,
  Compass,
  BarChart3,
  Sparkles,
  Menu,
  X,
  ShieldCheck,
  UserCircle2,
  LogIn,
  LogOut,
  ClipboardList,
  Megaphone,
  MessageCircle,
  CreditCard,
} from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { recordAccess } from "@/lib/access-log.functions";
import { KvkkConsentGate } from "@/components/kvkk-consent";
import { cn } from "@/lib/utils";
import { useI18n, type Lang } from "@/lib/i18n";
import { useAuth } from "@/lib/auth";
import { useTier } from "@/lib/tier";
import { TierBadge } from "@/components/tier-badge";
import { AnnouncementsBell } from "@/components/announcements-bell";
import { BrandWordmark } from "@/components/brand";
import { UsageMeter } from "@/components/usage-meter";
import { UpgradeInvitation } from "@/components/upgrade-invitation";

export function DashboardLayout({
  children,
  title,
  subtitle,
  actions,
}: {
  children: ReactNode;
  title: string;
  subtitle?: string;
  actions?: ReactNode;
}) {
  const copy = useUiCopy();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [mobileOpen, setMobileOpen] = useState(false);
  const { lang, setLang } = useI18n();

  const { user } = useAuth();
  const lastLogged = useRef<string | null>(null);
  useEffect(() => {
    if (!user || lastLogged.current === pathname) return;
    lastLogged.current = pathname;
    void recordAccess({ data: { action: "page_view", path: pathname, userAgent: navigator.userAgent } }).catch(() => {});
  }, [user, pathname]);

  const isActive = (to: string, exact?: boolean) =>
    exact ? pathname === to : pathname === to || pathname.startsWith(to + "/");

  return (
    <div className="relative isolate min-h-screen flex w-full overflow-x-clip">
      <div aria-hidden="true" className="dashboard-ambient" />
      {/* Sidebar — desktop */}
      <aside className="hidden lg:flex w-64 shrink-0 flex-col glass-strong border-r border-border/60 sticky top-0 h-screen overflow-y-auto">
        <SidebarInner isActive={isActive} />
      </aside>

      {/* Sidebar — mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-background/70 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="absolute left-0 top-0 h-full w-72 glass-strong border-r border-border flex flex-col overflow-y-auto animate-in slide-in-from-left">
            <div className="flex items-center justify-end p-3">
              <button
                onClick={() => setMobileOpen(false)}
                className="p-2 rounded-lg hover:bg-white/5"
                aria-label={copy("Close menu")}
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <SidebarInner isActive={isActive} onNavigate={() => setMobileOpen(false)} />
          </aside>
        </div>
      )}

      <div className="flex-1 min-w-0 flex flex-col">
        {/* Topbar */}
        <header className="sticky top-0 z-30 glass border-b border-border/60">
          <div className="flex items-center gap-3 px-4 sm:px-6 lg:px-8 h-16">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 -ml-2 rounded-lg hover:bg-white/5"
              aria-label={copy("Open menu")}
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0 flex-1">
              <h1 className="text-base sm:text-lg font-semibold truncate">{title}</h1>
              {subtitle && (
                <p className="text-xs text-muted-foreground truncate hidden sm:block">
                  {subtitle}
                </p>
              )}
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {actions}
              <UsageMeter />
              <TierPill />
              <LangSwitch lang={lang} setLang={setLang} />
              <AnnouncementsBell />


              <AuthMenu />
              <div className="h-9 w-9 rounded-full bg-gradient-to-br from-primary to-chart-3 grid place-items-center text-sm font-semibold text-primary-foreground">
                <UserInitials />
              </div>
            </div>
          </div>
        </header>

        <main className="dashboard-main flex-1 px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
          <div className="mb-4 flex justify-end lg:hidden"><UpgradeInvitation compact /></div>
          {children}
        </main>
        <KvkkConsentGate />
      </div>
    </div>
  );
}

function TierPill() {
  const copy = useUiCopy();
  const { tier } = useTier();
  return (
    <Link to="/profile" className="hidden sm:inline-flex" aria-label={copy("Subscription tier")}>
      <TierBadge tier={tier} size="sm" />
    </Link>
  );
}

function LangSwitch({ lang, setLang }: { lang: Lang; setLang: (l: Lang) => void }) {
  return (
    <div className="hidden sm:inline-flex items-center rounded-lg border border-border bg-white/[0.03] p-0.5 text-xs font-semibold">
      {(["tr", "en"] as Lang[]).map((l) => (
        <button
          key={l}
          onClick={() => setLang(l)}
          className={cn(
            "px-2 py-1 rounded-md transition",
            lang === l ? "bg-primary/20 text-primary" : "text-muted-foreground hover:text-foreground"
          )}
        >
          {l.toUpperCase()}
        </button>
      ))}
    </div>
  );
}

function AuthMenu() {
  const { user, signOut, isModerator } = useAuth();
  const { t } = useI18n();
  if (!user) {
    return (
      <Link to="/auth" className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold border border-border hover:border-primary/40">
        <LogIn className="h-3.5 w-3.5" /> {t("auth.signin")}
      </Link>
    );
  }
  return (
    <div className="hidden sm:flex items-center gap-2">
      {isModerator && (
        <span className="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-primary/20 text-primary border border-primary/40">
          MOD
        </span>
      )}
      <button onClick={() => signOut()} className="p-1.5 rounded-lg hover:bg-white/5" title={t("auth.signout")}>
        <LogOut className="h-4 w-4" />
      </button>
    </div>
  );
}

function UserInitials() {
  const { user, profile } = useAuth();
  const name = profile?.full_name || user?.email || "?";
  const initials = name.split(/[\s@.]+/).filter(Boolean).map((p) => p[0]).join("").slice(0, 2).toUpperCase();
  return <>{initials || "?"}</>;
}

function SidebarInner({
  isActive,
  onNavigate,
}: {
  isActive: (to: string, exact?: boolean) => boolean;
  onNavigate?: () => void;
}) {
  const copy = useUiCopy();
  const { t, lang, setLang } = useI18n();
  const { isModerator } = useAuth();
  const { tier } = useTier();
  const showProTag = tier === "free";

  const nav = [
    { to: "/", label: t("nav.overview"), icon: LayoutDashboard, exact: true },
    { to: "/search", label: t("nav.search"), icon: Search },
    { to: "/radar", label: t("nav.radar"), icon: Radar },
    { to: "/discover", label: t("nav.discover"), icon: Compass, badge: showProTag ? "Pro" : undefined },
    { to: "/analytics", label: t("nav.analytics"), icon: BarChart3 },
    
    { to: "/profile", label: t("nav.profile"), icon: UserCircle2 },
    { to: "/account", label: lang === "tr" ? "Hesabım" : "My account", icon: CreditCard },
    { to: "/store", label: lang === "tr" ? copy("Ek hak satın al") : "Buy add-ons", icon: Sparkles },
    { to: "/kvkk", label: t("kvkk.nav"), icon: ShieldCheck },
    ...(isModerator
      ? [
          { to: "/users", label: copy("Kullanıcılar"), icon: UserCircle2 },
          { to: "/logs", label: t("nav.logs"), icon: ClipboardList },
          { to: "/moderator", label: lang === "tr" ? "Moderatör paneli" : "Moderator panel", icon: ShieldCheck },
          { to: "/support", label: lang === "tr" ? copy("Destek kutusu") : "Support inbox", icon: MessageCircle },
          { to: "/announcements", label: lang === "tr" ? "Duyurular" : "Announcements", icon: Megaphone },
        ]
      : []),
  ] as Array<{ to: string; label: string; icon: any; exact?: boolean; badge?: string }>;

  return (
    <>
      <div className="px-5 pt-6 pb-8">
        <Link to="/" onClick={onNavigate} className="flex items-center gap-2.5 group">
          <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-primary to-chart-3 grid place-items-center shadow-[var(--shadow-glow)]">
            <Sparkles className="h-5 w-5 text-primary-foreground" />
          </div>
          <div className="leading-tight">
            <BrandWordmark className="text-lg" />
            <div className="text-[10px] uppercase tracking-widest text-muted-foreground">
              {t("brand.tagline")}
            </div>
          </div>
        </Link>
      </div>

      <nav className="px-3 flex-1 space-y-1">
        {nav.map((item) => {
          const active = isActive(item.to, item.exact);
          return (
            <Link
              key={item.to}
              to={item.to}
              onClick={onNavigate}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all",
                active
                  ? "bg-gradient-to-r from-primary/20 to-chart-3/10 text-foreground border border-primary/30"
                  : "text-muted-foreground hover:text-foreground hover:bg-white/5"
              )}
            >
              <item.icon className={cn("h-5 w-5", active && "text-primary")} />
              <span>{item.label}</span>
              {item.badge && (
                <span className="ml-1 text-[9px] font-bold uppercase px-1.5 py-0.5 rounded-full bg-primary/20 text-primary border border-primary/30">
                  {item.badge}
                </span>
              )}
              {active && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-primary glow-primary" />}
            </Link>
          );
        })}
      </nav>

      {/* Mobile language switch inside sidebar */}
      <div className="sm:hidden px-3 py-2 flex justify-center">
        <div className="inline-flex items-center rounded-lg border border-border bg-white/[0.03] p-0.5 text-xs font-semibold">
          {(["tr", "en"] as Lang[]).map((l) => (
            <button
              key={l}
              onClick={() => setLang(l)}
              className={cn(
                "px-3 py-1 rounded-md transition",
                lang === l ? "bg-primary/20 text-primary" : "text-muted-foreground"
              )}
            >
              {l.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      <UsageMeter variant="block" />

      <UpgradeInvitation />
    </>
  );
}
