import { createFileRoute } from "@tanstack/react-router";
import { DashboardLayout } from "@/components/dashboard-layout";
import { Badge } from "@/components/ui-bits";
import { useI18n } from "@/lib/i18n";
import { useState } from "react";
import {
  Building2,
  Mail,
  Phone,
  Globe,
  MapPin,
  Shield,
  Bell,
  CreditCard,
  Save,
  Sparkles,
} from "lucide-react";

export const Route = createFileRoute("/profile")({
  head: () => ({
    meta: [
      { title: "Profil — ClyApp" },
      {
        name: "description",
        content:
          "Hesap bilgileri, ajans profili, fatura ayarları ve bildirim tercihleri.",
      },
    ],
  }),
  component: ProfilePage,
});

function ProfilePage() {
  const { t, lang } = useI18n();
  const [name, setName] = useState("Mehmet Aydın");
  const [email, setEmail] = useState("mehmet@clyapp.io");
  const [phone, setPhone] = useState("+90 532 000 00 00");
  const [company, setCompany] = useState("Cly Digital Studio");
  const [website, setWebsite] = useState("https://clyapp.io");
  const [city, setCity] = useState("İstanbul, Türkiye");
  const [bio, setBio] = useState(
    lang === "tr"
      ? "Marka, web tasarım ve performans pazarlama odaklı dijital ajans."
      : "Digital agency focused on branding, web design, and performance marketing."
  );

  return (
    <DashboardLayout
      title={t("profile.title")}
      subtitle={t("profile.subtitle")}
      actions={
        <button className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-semibold bg-gradient-to-r from-primary to-chart-3 text-primary-foreground hover:opacity-90">
          <Save className="h-4 w-4" /> {t("profile.save")}
        </button>
      }
    >
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 lg:gap-6">
        {/* Identity card */}
        <aside className="rounded-2xl glass p-6 h-fit relative overflow-hidden">
          <div
            className="absolute inset-0 opacity-50 pointer-events-none"
            style={{ background: "var(--gradient-glow)" }}
          />
          <div className="relative">
            <div className="h-20 w-20 rounded-2xl bg-gradient-to-br from-primary to-chart-3 grid place-items-center text-2xl font-bold text-primary-foreground shadow-[var(--shadow-glow)]">
              {name
                .split(" ")
                .map((n) => n[0])
                .join("")
                .slice(0, 2)}
            </div>
            <h2 className="mt-4 text-xl font-bold">{name}</h2>
            <p className="text-sm text-muted-foreground">{company}</p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              <Badge variant="primary">Pro</Badge>
              <Badge variant="success">KVKK ✓</Badge>
              <Badge variant="default">
                <Sparkles className="h-3 w-3 inline mr-0.5" /> AI
              </Badge>
            </div>

            <div className="mt-5 space-y-2.5 text-sm">
              <Info icon={<Mail className="h-4 w-4" />}>{email}</Info>
              <Info icon={<Phone className="h-4 w-4" />}>{phone}</Info>
              <Info icon={<Globe className="h-4 w-4" />}>{website}</Info>
              <Info icon={<MapPin className="h-4 w-4" />}>{city}</Info>
            </div>

            <div className="mt-6 pt-5 border-t border-border grid grid-cols-3 gap-3 text-center">
              <Mini value="248" label={t("profile.scans")} />
              <Mini value="38" label={t("profile.leads")} />
              <Mini value="12" label={t("profile.won")} />
            </div>
          </div>
        </aside>

        {/* Forms */}
        <div className="xl:col-span-2 space-y-4 lg:space-y-6">
          <Section
            icon={<Building2 className="h-4 w-4" />}
            title={t("profile.account")}
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <Field
                label={t("profile.name")}
                value={name}
                onChange={setName}
              />
              <Field
                label={t("profile.email")}
                value={email}
                onChange={setEmail}
                type="email"
              />
              <Field
                label={t("profile.phone")}
                value={phone}
                onChange={setPhone}
              />
              <Field
                label={t("profile.city")}
                value={city}
                onChange={setCity}
              />
            </div>
          </Section>

          <Section
            icon={<Globe className="h-4 w-4" />}
            title={t("profile.agency")}
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <Field
                label={t("profile.company")}
                value={company}
                onChange={setCompany}
              />
              <Field
                label={t("profile.website")}
                value={website}
                onChange={setWebsite}
              />
              <div className="md:col-span-2">
                <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  {t("profile.bio")}
                </label>
                <textarea
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  rows={3}
                  className="mt-1.5 w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-border focus:border-primary/50 focus:outline-none text-sm resize-none"
                />
              </div>
            </div>
          </Section>

          <Section
            icon={<Bell className="h-4 w-4" />}
            title={t("profile.notifications")}
          >
            <div className="space-y-2">
              {[
                t("profile.notif.opps"),
                t("profile.notif.weekly"),
                t("profile.notif.product"),
              ].map((label, i) => (
                <Toggle key={label} label={label} defaultOn={i !== 2} />
              ))}
            </div>
          </Section>

          <Section
            icon={<CreditCard className="h-4 w-4" />}
            title={t("profile.billing")}
          >
            <div className="flex items-center justify-between p-4 rounded-xl bg-white/[0.03] border border-border">
              <div>
                <p className="text-sm font-semibold">ClyApp Pro</p>
                <p className="text-xs text-muted-foreground">
                  €49/{lang === "tr" ? "ay" : "mo"} · {t("profile.nextBill")}{" "}
                  15.06.2026
                </p>
              </div>
              <button className="text-xs font-semibold text-primary hover:opacity-80">
                {t("profile.manage")}
              </button>
            </div>
          </Section>

          <Section
            icon={<Shield className="h-4 w-4" />}
            title={t("profile.security")}
          >
            <div className="space-y-2">
              <button className="w-full text-left px-4 py-3 rounded-xl bg-white/[0.03] border border-border hover:border-primary/30 text-sm">
                {t("profile.changePass")}
              </button>
              <button className="w-full text-left px-4 py-3 rounded-xl bg-white/[0.03] border border-border hover:border-primary/30 text-sm">
                {t("profile.enable2fa")}
              </button>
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

function Mini({ value, label }: { value: string; label: string }) {
  return (
    <div>
      <p className="text-lg font-bold tabular-nums">{value}</p>
      <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
        {label}
      </p>
    </div>
  );
}

function Section({
  icon,
  title,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  children: React.ReactNode;
}) {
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

function Field({
  label,
  value,
  onChange,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
}) {
  return (
    <div>
      <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        {label}
      </label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1.5 w-full h-10 px-3 rounded-xl bg-white/[0.04] border border-border focus:border-primary/50 focus:outline-none text-sm"
      />
    </div>
  );
}

function Toggle({ label, defaultOn }: { label: string; defaultOn?: boolean }) {
  const [on, setOn] = useState(!!defaultOn);
  return (
    <button
      onClick={() => setOn(!on)}
      className="w-full flex items-center justify-between px-4 py-3 rounded-xl bg-white/[0.03] border border-border hover:border-primary/30 text-sm"
    >
      <span>{label}</span>
      <span
        className={`h-5 w-9 rounded-full relative transition ${
          on ? "bg-primary" : "bg-white/10"
        }`}
      >
        <span
          className={`absolute top-0.5 h-4 w-4 rounded-full bg-white transition ${
            on ? "left-4" : "left-0.5"
          }`}
        />
      </span>
    </button>
  );
}
