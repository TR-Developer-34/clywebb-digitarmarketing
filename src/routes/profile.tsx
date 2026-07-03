import { createFileRoute, Link } from "@tanstack/react-router";
import { DashboardLayout } from "@/components/dashboard-layout";
import { Badge } from "@/components/ui-bits";
import { TierBadge } from "@/components/tier-badge";
import { useI18n } from "@/lib/i18n";
import { useAuth } from "@/lib/auth";
import { useTier, defaultThemeForTier, type Tier, type Theme } from "@/lib/tier";
import { useEffect, useState } from "react";
import {
  Building2, Mail, Phone, Globe, MapPin, Shield, Bell, CreditCard,
  Save, Sparkles, Settings as SettingsIcon, ShieldCheck, LogIn, LogOut, Users, Palette, Check,
} from "lucide-react";

export const Route = createFileRoute("/profile")({
  head: () => ({
    meta: [
      { title: "Profil — ClyApp" },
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
          <Save className="h-4 w-4" /> {saved ? t("profile.saved") : t("profile.save")}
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
                    ? "Bu hesap (Mustafa Özkaya) ClyApp yapımcısı olarak işaretlenmiştir. Tüm taramalar, analitik ve içerik moderasyon yetkilerine erişiminiz var."
                    : "This account is flagged as a ClyApp maker. You have access to all scans, analytics, and content moderation."}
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
          </Section>

          <Section icon={<Globe className="h-4 w-4" />} title={t("profile.agency")}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <Field label={t("profile.company")} value={company} onChange={setCompany} />
              <Field label={t("profile.website")} value={website} onChange={setWebsite} />
              <div className="md:col-span-2">
                <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{t("profile.bio")}</label>
                <textarea
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  rows={3}
                  className="mt-1.5 w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-border focus:border-primary/50 focus:outline-none text-sm resize-none"
                />
              </div>
            </div>
          </Section>

          <Section icon={<Bell className="h-4 w-4" />} title={t("profile.notifications")}>
            <div className="space-y-2">
              <Toggle storageKey="notif.opps" label={t("profile.notif.opps")} defaultOn />
              <Toggle storageKey="notif.weekly" label={t("profile.notif.weekly")} defaultOn />
              <Toggle storageKey="notif.radar" label={t("profile.notif.radar")} defaultOn />
              <Toggle storageKey="notif.product" label={t("profile.notif.product")} />
            </div>
          </Section>

          <TierAndThemeSection />

          <Section icon={<SettingsIcon className="h-4 w-4" />} title={t("profile.app")}>
            <div className="space-y-2">
              <Toggle storageKey="app.darkMode" label={t("profile.app.darkMode")} defaultOn />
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

          <Section icon={<CreditCard className="h-4 w-4" />} title={t("profile.billing")}>
            <div className="flex items-center justify-between p-4 rounded-xl bg-white/[0.03] border border-border">
              <div>
                <p className="text-sm font-semibold">ClyApp Pro</p>
                <p className="text-xs text-muted-foreground">€49/{lang === "tr" ? "ay" : "mo"} · {t("profile.nextBill")} 15.06.2026</p>
              </div>
              <button className="text-xs font-semibold text-primary hover:opacity-80">{t("profile.manage")}</button>
            </div>
          </Section>

          <Section icon={<Shield className="h-4 w-4" />} title={t("profile.security")}>
            <div className="space-y-2">
              <button className="w-full text-left px-4 py-3 rounded-xl bg-white/[0.03] border border-border hover:border-primary/30 text-sm">{t("profile.changePass")}</button>
              <button className="w-full text-left px-4 py-3 rounded-xl bg-white/[0.03] border border-border hover:border-primary/30 text-sm">{t("profile.enable2fa")}</button>
            </div>
          </Section>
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
      const v = localStorage.getItem(`clyapp.${storageKey}`);
      if (v !== null) setOn(v === "1");
    } catch {}
  }, [storageKey]);
  const toggle = () => {
    const next = !on;
    setOn(next);
    if (storageKey) {
      try { localStorage.setItem(`clyapp.${storageKey}`, next ? "1" : "0"); } catch {}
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
