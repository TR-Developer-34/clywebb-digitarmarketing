import { canUseTheme } from "@/lib/theme-access";
import { EmailVerify } from "@/components/email-verify";
import { VerifiedBadge } from "@/components/verified-badge";
import { NotificationSettings } from "@/components/notification-settings";
import { createFileRoute, Link } from "@tanstack/react-router";
import { DashboardLayout } from "@/components/dashboard-layout";
import { Badge } from "@/components/ui-bits";
import { TierBadge } from "@/components/tier-badge";
import { useI18n } from "@/lib/i18n";
import { useAuth } from "@/lib/auth";
import { useTier, defaultThemeForTier, TIER_QUOTAS, type Tier, type Theme } from "@/lib/tier";
import { useEffect, useState } from "react";
import {
  Building2, Mail, Phone, Globe, MapPin, Shield, Bell, CreditCard,
  Save, Sparkles, Settings as SettingsIcon, ShieldCheck, LogIn, LogOut, Users, Palette, Check,
} from "lucide-react";

export const Route = createFileRoute("/profile")({
  head: () => ({
    links: [{ rel: "canonical", href: "https://clywebio.dev/profile" }],
    meta: [
      { property: "og:url", content: "https://clywebio.dev/profile" },
      { title: "Profil — ClyWebb" },
      { property: "og:title", content: "Profil — ClyWebb" },
      { property: "og:description", content: "ClyWebb hesap bilgileri, abonelik ve tema ayarları." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "description", content: "Hesap, şirket bilgileri, bildirim ve uygulama ayarları, KVKK ve gizlilik." },
    ],
  }),
  component: ProfilePage,
});

function ProfilePage() {
  const { t, lang } = useI18n();
  const { user, profile, isModerator, roles, loading, signOut, updateProfile } = useAuth();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [company, setCompany] = useState("");
  const [website, setWebsite] = useState("");
  const [city, setCity] = useState("");
  const [bio, setBio] = useState("");
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (profile) {
      setName(profile.full_name ?? "");
      setPhone(profile.phone ?? "");
      setCompany(profile.company ?? "");
      setWebsite(profile.website ?? "");
      setCity(profile.city ?? "");
      setBio(profile.bio ?? "");
    }
  }, [profile]);

  const onSave = async () => {
    setBusy(true);
    setSaved(false);
    const { error } = await updateProfile({
      full_name: name, phone, company, website, city, bio,
    });
    setBusy(false);
    if (!error) {
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    }
  };

  if (!loading && !user) {
    return (
      <DashboardLayout title={t("profile.title")} subtitle={t("profile.subtitle")}>
        <div className="max-w-md mx-auto rounded-2xl glass p-8 text-center">
          <Sparkles className="h-8 w-8 mx-auto text-primary mb-3" />
          <h2 className="text-lg font-bold">{t("profile.guestTitle")}</h2>
          <p className="mt-2 text-sm text-muted-foreground">{t("profile.guestBody")}</p>
          <Link to="/auth" className="mt-5 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold bg-gradient-to-r from-primary to-chart-3 text-primary-foreground">
            <LogIn className="h-4 w-4" /> {t("auth.signin")}
          </Link>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout
      title={t("profile.title")}
      subtitle={t("profile.subtitle")}
      actions={
        <button
          onClick={onSave}
          disabled={busy}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-semibold bg-gradient-to-r from-primary to-chart-3 text-primary-foreground hover:opacity-90 disabled:opacity-60"
        >
          <Save className="h-4 w-4" aria-hidden="true" /> <span className="sr-only sm:not-sr-only">{saved ? t("profile.saved") : t("profile.save")}</span>
        </button>
      }
    >
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 lg:gap-6">
        {/* Identity */}
        <aside className="rounded-2xl glass p-6 h-fit relative overflow-hidden">
          <div className="absolute inset-0 opacity-50 pointer-events-none" style={{ background: "var(--gradient-glow)" }} />
          <div className="relative">
            <div className="h-20 w-20 rounded-2xl bg-gradient-to-br from-primary to-chart-3 grid place-items-center text-2xl font-bold text-primary-foreground shadow-[var(--shadow-glow)]">
              {(name || user?.email || "?").split(/[\s@.]+/).filter(Boolean).map((n) => n[0]).join("").slice(0, 2).toUpperCase()}
            </div>
            <h2 className="mt-4 text-xl font-bold">{name || user?.email}</h2>
            <p className="text-sm text-muted-foreground">{company || (lang === "tr" ? "Şirket yok" : "No company")}</p>
            <div className="mt-3 flex flex-wrap gap-1.5 items-center">
              <TierBadgeInProfile />
              <VerifiedBadge verified={Boolean(user?.email_confirmed_at)} />
              {isModerator && <Badge variant="primary"><ShieldCheck className="h-3 w-3 inline mr-0.5" /> {lang === "tr" ? "Moderatör" : "Moderator"}</Badge>}
              {roles.includes("admin") && <Badge variant="success">Admin</Badge>}
              <Badge variant="success">KVKK ✓</Badge>
              <Badge variant="default"><Sparkles className="h-3 w-3 inline mr-0.5" /> AI</Badge>
            </div>

            <div className="mt-5 space-y-2.5 text-sm">
              <Info icon={<Mail className="h-4 w-4" />}>{user?.email}</Info>
              {phone && <Info icon={<Phone className="h-4 w-4" />}>{phone}</Info>}
              {website && <Info icon={<Globe className="h-4 w-4" />}>{website}</Info>}
              {city && <Info icon={<MapPin className="h-4 w-4" />}>{city}</Info>}
            </div>

            <button
              onClick={() => signOut()}
              className="mt-5 w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium border border-border hover:border-destructive/40 hover:text-destructive"
            >
              <LogOut className="h-4 w-4" /> {t("profile.signOut")}
            </button>
          </div>
        </aside>

        <div className="xl:col-span-2 space-y-4 lg:space-y-6">
          {isModerator && (
            <Section icon={<Users className="h-4 w-4" />} title={t("profile.moderator")}>
              <div className="p-4 rounded-xl bg-primary/5 border border-primary/30">
                <p className="text-sm font-semibold text-primary flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4" />
                  {lang === "tr" ? "Yapımcı moderatör erişimi aktif" : "Maker moderator access active"}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {lang === "tr"
                    ? "Bu hesap moderatör olarak işaretlenmiştir. Tüm taramalar, analitik ve içerik moderasyon yetkilerine erişiminiz var."
                    : "This account is flagged as a ClyWebb maker. You have access to all scans, analytics, and content moderation."}
                </p>
              </div>
            </Section>
          )}

          <Section icon={<Building2 className="h-4 w-4" />} title={t("profile.account")}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <Field label={t("profile.name")} value={name} onChange={setName} />
              <Field label={t("profile.email")} value={user?.email ?? ""} onChange={() => {}} disabled />
              <Field label={t("profile.phone")} value={phone} onChange={setPhone} />
              <Field label={t("profile.city")} value={city} onChange={setCity} />
            </div>
            <div className="mt-3"><EmailVerify /></div>
          </Section>

          <Section icon={<Bell className="h-4 w-4" />} title={t("profile.notifications")}>
            <NotificationSettings />
          </Section>

          <TierAndThemeSection />

          <Section icon={<SettingsIcon className="h-4 w-4" />} title={t("profile.app")}>
            <div className="space-y-2">
              <Toggle storageKey="app.compact" label={t("profile.app.compact")} />
              <Toggle storageKey="app.autoScan" label={t("profile.app.autoScan")} />
            </div>
          </Section>

          <Section icon={<Shield className="h-4 w-4" />} title={t("profile.privacy")}>
            <div className="space-y-2">
              <Toggle storageKey="kvkk.consent" label={t("profile.privacy.consent")} />
              <Toggle storageKey="kvkk.analytics" label={t("profile.privacy.analytics")} defaultOn />
              <Link to="/kvkk" className="block w-full text-left px-4 py-3 rounded-xl bg-white/[0.03] border border-border hover:border-primary/30 text-sm">
                {lang === "tr" ? "KVKK Aydınlatma Metni'ni görüntüle →" : "View KVKK Disclosure →"}
              </Link>
              <button className="w-full text-left px-4 py-3 rounded-xl bg-white/[0.03] border border-border hover:border-primary/30 text-sm">
                {t("profile.privacy.download")}
              </button>
              <button className="w-full text-left px-4 py-3 rounded-xl bg-white/[0.03] border border-border hover:border-destructive/40 text-sm text-destructive">
                {t("profile.privacy.delete")}
              </button>
            </div>
          </Section>

          <BillingSection />

          <Section icon={<Shield className="h-4 w-4" />} title={t("profile.security")}>
            <div className="space-y-2">
              <button className="w-full text-left px-4 py-3 rounded-xl bg-white/[0.03] border border-border hover:border-primary/30 text-sm">{t("profile.changePass")}</button>
              <button className="w-full flex items-center justify-between gap-2 text-left px-4 py-3 rounded-xl bg-white/[0.03] border border-border hover:border-primary/30 text-sm">
                <span>{t("profile.enable2fa")}</span>
                <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded-full bg-amber-500/20 text-amber-400 border border-amber-500/40">
                  {t("beta.label")}
                </span>
              </button>
            </div>
          </Section>

          <BetaRoleSection />
        </div>
      </div>
    </DashboardLayout>
  );
}

function Info({ icon, children }: { icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-2 text-muted-foreground">
      <span className="text-primary">{icon}</span>
      <span className="truncate">{children}</span>
    </div>
  );
}

function Section({ icon, title, children }: { icon: React.ReactNode; title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl glass p-5 lg:p-6">
      <div className="flex items-center gap-2 mb-4">
        <span className="text-primary">{icon}</span>
        <h3 className="text-sm font-semibold uppercase tracking-wider">{title}</h3>
      </div>
      {children}
    </section>
  );
}

function Field({ label, value, onChange, type = "text", disabled }: { label: string; value: string; onChange: (v: string) => void; type?: string; disabled?: boolean }) {
  return (
    <div>
      <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{label}</label>
      <input
        type={type}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1.5 w-full h-10 px-3 rounded-xl bg-white/[0.04] border border-border focus:border-primary/50 focus:outline-none text-sm disabled:opacity-60"
      />
    </div>
  );
}

function Toggle({ label, defaultOn, storageKey }: { label: string; defaultOn?: boolean; storageKey?: string }) {
  const [on, setOn] = useState(!!defaultOn);
  useEffect(() => {
    if (!storageKey) return;
    try {
      const v = localStorage.getItem(`clywebb.${storageKey}`);
      if (v !== null) setOn(v === "1");
    } catch {}
  }, [storageKey]);
  const toggle = () => {
    const next = !on;
    setOn(next);
    if (storageKey) {
      try { localStorage.setItem(`clywebb.${storageKey}`, next ? "1" : "0"); } catch {}
      if (storageKey === "app.compact") document.documentElement.classList.toggle("compact", next);
    }
  };
  return (
    <button onClick={toggle} className="w-full flex items-center justify-between px-4 py-3 rounded-xl bg-white/[0.03] border border-border hover:border-primary/30 text-sm">
      <span>{label}</span>
      <span className={`h-5 w-9 rounded-full relative transition ${on ? "bg-primary" : "bg-white/10"}`}>
        <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white transition ${on ? "left-4" : "left-0.5"}`} />
      </span>
    </button>
  );
}

function TierBadgeInProfile() {
  const { tier } = useTier();
  return <TierBadge tier={tier} size="sm" />;
}

function TierAndThemeSection() {
  const { lang } = useI18n();
  const { tier, theme, setTheme, saveTheme } = useTier();
  const [savedFlag, setSavedFlag] = useState(false);
  const tr = lang === "tr";

  const tiers: { id: Tier; label: string; price: string; desc: string }[] = [
    { id: "free", label: "Free", price: "₺0", desc: tr ? "Temel keşif" : "Core discovery" },
    { id: "pro", label: "Pro", price: "₺500", desc: tr ? "Daha geniş radar" : "Wider radar" },
    { id: "proPlus", label: "Pro Plus", price: "₺1.500", desc: tr ? "Tam analiz ve dışa aktarım" : "Full insights and exports" },
  ];

  const themes: { id: Theme; label: string; swatch: string; motion?: boolean }[] = [
    { id: "white", label: tr ? "Açık · herkes" : "Light · everyone", swatch: "var(--theme-white-preview)" },
    { id: "navy", label: tr ? "Gece · herkes" : "Night · everyone", swatch: "var(--theme-night-preview)" },
    { id: "mars", label: tr ? "Zümrüt · Pro" : "Emerald · Pro", swatch: "var(--theme-pro-preview)" },
    { id: "ocean", label: tr ? "Derin okyanus · Pro" : "Deep ocean · Pro", swatch: "var(--theme-ocean-preview)", motion: true },
    { id: "space", label: tr ? "Uzay · Pro Plus" : "Space · Pro Plus", swatch: "var(--theme-space-preview)", motion: true },
    { id: "aurora", label: tr ? "Kuzey ışığı · Pro Plus" : "Aurora · Pro Plus", swatch: "var(--theme-aurora-preview)", motion: true },
  ];

  const onSaveTheme = () => {
    saveTheme();
    setSavedFlag(true);
    setTimeout(() => setSavedFlag(false), 1800);
  };

  return (
    <section className="rounded-2xl glass p-5 lg:p-6">
      <div className="mb-5 flex items-start gap-2">
        <span className="mt-0.5 text-primary"><Palette className="h-4 w-4" /></span>
        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wider">{tr ? "Abonelik & Tema" : "Subscription & Theme"}</h3>
          <p className="mt-1 text-xs text-muted-foreground">{tr ? "Paketinizi ve kullanabildiğiniz renkleri birlikte karşılaştırın." : "Compare your plan and available colours together."}</p>
        </div>
      </div>

      <div className="mb-6 grid grid-cols-1 gap-3 md:grid-cols-3">
        {tiers.map((item) => {
          const active = tier === item.id;
          const canUpgrade = (tier === "free" && item.id === "pro") || (tier === "pro" && item.id === "proPlus");
          const quota = TIER_QUOTAS[item.id];
          return (
            <article key={item.id} className={`flex flex-col rounded-xl border p-4 ${active ? "border-primary/60 bg-primary/10" : "border-border bg-muted/20"}`}>
              <div className="flex items-center justify-between gap-2">
                <TierBadge tier={item.id} size="sm" />
                {active && <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-primary"><Check className="h-3.5 w-3.5" />{tr ? "Mevcut" : "Current"}</span>}
              </div>
              <p className="mt-3 text-xl font-bold">{item.price}<span className="text-xs font-normal text-muted-foreground">/{tr ? "ay" : "mo"}</span></p>
              <p className="mt-1 text-xs text-muted-foreground">{item.desc}</p>
              <dl className="mt-3 space-y-1 text-[11px] text-muted-foreground">
                <div className="flex justify-between gap-2"><dt>{tr ? "İşletme" : "Businesses"}</dt><dd className="font-semibold text-foreground">{quota.monthlyScans}/{tr ? "ay" : "mo"}</dd></div>
                <div className="flex justify-between gap-2"><dt>Radar</dt><dd className="font-semibold text-foreground">{quota.radarRadiusM < 1000 ? `${quota.radarRadiusM} m` : `${quota.radarRadiusM / 1000} km`}</dd></div>
              </dl>
              {canUpgrade && <Link to="/plans/$tier" params={{ tier: item.id === "proPlus" ? "pro-plus" : item.id }} className="mt-4 inline-flex items-center justify-center rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground">{tr ? "Paketi incele" : "View plan"}</Link>}
            </article>
          );
        })}
      </div>

      <div className="mb-3 flex items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider">{tr ? "Görünüm" : "Appearance"}</p>
          <p className="mt-1 text-[11px] text-muted-foreground">{tr ? "Kilitli temalar paketiniz yükseldiğinde açılır." : "Locked themes unlock when your plan upgrades."}</p>
        </div>
        <Sparkles className="h-4 w-4 text-primary" aria-hidden="true" />
      </div>
      <div className="grid grid-cols-2 gap-2 md:grid-cols-3">
        {themes.map((item) => {
          const active = theme === item.id;
          const suggested = defaultThemeForTier(tier) === item.id;
          const allowed = canUseTheme(tier, item.id);
          return (
            <button
              key={item.id}
              type="button"
              disabled={!allowed}
              aria-pressed={active}
              aria-label={`${item.label}${allowed ? "" : tr ? " · Paket yükseltme gerekli" : " · Upgrade required"}`}
              onClick={() => setTheme(item.id)}
              className={`relative rounded-xl border p-3 text-left transition disabled:cursor-not-allowed disabled:opacity-45 ${active ? "border-primary/60 bg-primary/10" : "border-border bg-muted/20 hover:border-primary/30"}`}
            >
              <div className="mb-2 h-12 w-full rounded-lg border border-border/60" style={{ background: item.swatch }} />
              <p className="pr-5 text-xs font-semibold">{item.label}</p>
              {item.motion && <p className="mt-1 text-[10px] text-muted-foreground">{tr ? "Sessiz hareketli zemin" : "Silent animated background"}</p>}
              {!allowed && <p className="mt-1 text-[10px] text-muted-foreground">{tr ? "Paket yükseltme gerekli" : "Upgrade required"}</p>}
              {suggested && <span className="absolute right-2 top-2 rounded-full bg-primary px-1.5 py-0.5 text-[8px] font-semibold text-primary-foreground">{tr ? "Önerilen" : "Suggested"}</span>}
              {active && <Check className="absolute bottom-3 right-3 h-4 w-4 text-primary" />}
            </button>
          );
        })}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
        <p className="max-w-md text-[11px] leading-relaxed text-muted-foreground">{tr ? "Seçim anında uygulanır; Temayı kaydet ile bu tarayıcıda kalıcı olur. Hareket azaltma ayarınız her zaman korunur." : "Selection applies immediately; Save theme keeps it in this browser. Your reduced-motion preference is always respected."}</p>
        <button type="button" onClick={onSaveTheme} className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground hover:opacity-90">
          <Save className="h-3.5 w-3.5" />{savedFlag ? (tr ? "Kaydedildi ✓" : "Saved ✓") : tr ? "Temayı kaydet" : "Save theme"}
        </button>
      </div>
    </section>
  );
}

function BillingSection() {
  const { t, lang } = useI18n();
  const { tier } = useTier();
  const plan = tier === "free"
    ? { name: "ClyWebb Free", price: "₺0" }
    : tier === "pro"
      ? { name: "ClyWebb Pro", price: "₺500" }
      : { name: "ClyWebb Pro Plus", price: "₺1.500" };
  return (
    <Section icon={<CreditCard className="h-4 w-4" />} title={t("profile.billing")}>
      <div className="flex items-center justify-between p-4 rounded-xl bg-white/[0.03] border border-border">
        <div>
          <p className="text-sm font-semibold">{plan.name}</p>
          <p className="text-xs text-muted-foreground">
            {plan.price}/{lang === "tr" ? "ay" : "mo"}
            {tier !== "free" && ` · ${t("profile.nextBill")} 15.06.2026`}
          </p>
        </div>
        <button className="text-xs font-semibold text-primary hover:opacity-80">{t("profile.manage")}</button>
      </div>
    </Section>
  );
}

function BetaRoleSection() {
  const { t, lang } = useI18n();
  const { isBeta, isModerator, revokeBetaRole } = useAuth();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const onRevoke = async () => {
    setBusy(true);
    setErr(null);
    const { error } = await revokeBetaRole();
    if (error) setErr(error);
    setBusy(false);
  };

  return (
    <Section icon={<Sparkles className="h-4 w-4" />} title={t("beta.role.title")}>
      <div className="flex items-center justify-between gap-3 p-4 rounded-xl bg-white/[0.03] border border-border">
        <div className="min-w-0">
          <p className="text-sm">{t("beta.role.body")}</p>
          <p className="text-[11px] text-muted-foreground mt-1">
            {lang === "tr"
              ? "Beta rolü yalnızca moderatörler tarafından verilir ve veritabanında kalıcı olarak saklanır."
              : "The beta role can only be granted by a moderator and is stored permanently in the database."}
          </p>
          {isModerator && (
            <p className="text-[11px] text-primary mt-1">
              {lang === "tr"
                ? "Moderatör olarak Kullanıcılar sayfasından sağ tıklayarak beta rolü verebilirsiniz."
                : "As a moderator you can grant beta from the Users page via right-click."}
            </p>
          )}
          {err && <p className="text-[11px] text-destructive mt-1">{err}</p>}
        </div>
        <div className="shrink-0">
          {isBeta ? (
            <button
              onClick={onRevoke}
              disabled={busy}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-amber-500/20 text-amber-400 border border-amber-500/40 hover:bg-amber-500/30 disabled:opacity-60"
            >
              ✓ {t("beta.label")} · {lang === "tr" ? "kaldır" : "revoke"}
            </button>
          ) : (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-border text-muted-foreground">
              {lang === "tr" ? "Aktif değil" : "Inactive"}
            </span>
          )}
        </div>
      </div>
    </Section>
  );
}

