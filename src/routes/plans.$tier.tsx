import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { DashboardLayout } from "@/components/dashboard-layout";
import { TierBadge } from "@/components/tier-badge";

import { useI18n, fmtMoney } from "@/lib/i18n";
import { useTier, TIER_QUOTAS, type Tier } from "@/lib/tier";
import { useAuth } from "@/lib/auth";
import { Check, Minus, ArrowLeft, ShieldCheck, Sparkles, Info } from "lucide-react";
import {
  Tooltip as UITooltip,
  TooltipTrigger as UITooltipTrigger,
  TooltipContent as UITooltipContent,
  TooltipProvider as UITooltipProvider,
} from "@/components/ui/tooltip";


const SLUGS: Record<string, Tier> = {
  free: "free",
  pro: "pro",
  proplus: "proPlus",
  "pro-plus": "proPlus",
};

const PRICE: Record<Tier, number> = { free: 0, pro: 500, proPlus: 1500 };

export const Route = createFileRoute("/plans/$tier")({
  head: () => ({
    meta: [
      { title: "Paket Detayı — ClyWebb" },
      {
        name: "description",
        content:
          "ClyWebb abonelik paketinin kapsamı: tarama hakkı, radar yarıçapı, serbest gezinme ve AI önerileri.",
      },
      { property: "og:title", content: "Paket Detayı — ClyWebb" },
      {
        property: "og:description",
        content: "Seçtiğiniz ClyWebb paketinin tüm ayrıntıları ve yükseltme adımları.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PlanDetailPage,
});

function PlanDetailPage() {
  const { tier: slug } = Route.useParams();
  const { t, lang } = useI18n();
  const TR = lang === "tr";
  const { tier: currentTier } = useTier();
  const { user } = useAuth();

  const planTier = SLUGS[slug.toLowerCase()];
  if (!planTier) throw notFound();

  const q = TIER_QUOTAS[planTier];
  const name =
    planTier === "free" ? t("pricing.free") : planTier === "pro" ? t("pricing.pro") : t("pricing.proPlus");
  const tagline =
    planTier === "free"
      ? t("pricing.freeTag")
      : planTier === "pro"
        ? t("pricing.proTag")
        : t("pricing.proPlusTag");

  const rows: { label: string; value: string; ok: boolean; tt?: string }[] = [
    {
      label: TR ? "Aylık işletme taraması" : "Monthly business scans",
      value: String(q.monthlyScans),
      ok: true,
      tt: "pricing.tt.scans",
    },
    {
      label: TR ? "Radar yarıçapı" : "Radar radius",
      value: `${q.radarRadiusM / 1000} km`,
      ok: true,
      tt: "pricing.tt.radar",
    },
    {
      label: TR ? "Serbest gezinme" : "Free roaming",
      value: q.discoverAllowed
        ? TR
          ? `Ayda ${q.discoverMonthlyViews} işletme`
          : `${q.discoverMonthlyViews} businesses / mo`
        : TR
          ? "Yok"
          : "Not included",
      ok: q.discoverAllowed,
      tt: q.discoverAllowed ? "pricing.tt.discover" : "pricing.tt.discoverNo",
    },
    {
      label: TR ? "AI önerileri" : "AI recommendations",
      value:
        planTier === "free"
          ? TR
            ? "Yok"
            : "Not included"
          : planTier === "pro"
            ? t("pricing.f.aiPartial")
            : t("pricing.f.aiFull"),
      ok: planTier !== "free",
      tt: planTier === "free" ? "pricing.tt.aiNo" : planTier === "pro" ? "pricing.tt.aiPartial" : "pricing.tt.aiFull",
    },
    {
      label: TR ? "CSV / Excel dışa aktarım" : "CSV / Excel export",
      value: planTier === "free" ? (TR ? "Yok" : "Not included") : TR ? "Var" : "Included",
      ok: planTier !== "free",
      tt: planTier !== "free" ? "pricing.tt.export" : "pricing.tt.exportNo",
    },
    {
      label: TR ? "API erişimi" : "API access",
      value: planTier === "proPlus" ? (TR ? "Var" : "Included") : TR ? "Yok" : "Not included",
      ok: planTier === "proPlus",
      tt: planTier === "proPlus" ? "pricing.tt.api" : "pricing.tt.apiNo",
    },
    {
      label: TR ? "Destek" : "Support",
      value:
        planTier === "free"
          ? t("pricing.f.emailSupport")
          : planTier === "pro"
            ? t("pricing.f.prioritySupport")
            : t("pricing.f.dedicated"),
      ok: true,
      tt: "pricing.tt.support",
    },
  ];

  const isCurrent = currentTier === planTier;

  return (
    <DashboardLayout
      title={`${name} ${TR ? "paketi" : "plan"}`}
      subtitle={tagline}
    >
      <div className="max-w-3xl space-y-5">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          {TR ? "Tüm paketlere dön" : "Back to all plans"}
        </Link>

        <section className="rounded-2xl glass p-6 lg:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <TierBadge tier={planTier} size="md" />
              <h2 className="text-xl font-bold">{name}</h2>
            </div>
            <div className="flex items-baseline gap-1">
              <UITooltipProvider delayDuration={150}>
                <UITooltip>
                  <UITooltipTrigger asChild>
                    <span className="inline-flex items-baseline gap-1 cursor-help">
                      <span className="text-3xl font-bold tabular-nums">{fmtMoney(PRICE[planTier])}</span>
                      <Info className="h-3.5 w-3.5 text-muted-foreground/60 self-center" />
                    </span>
                  </UITooltipTrigger>
                  <UITooltipContent side="bottom" className="max-w-[220px] leading-relaxed">
                    {t("pricing.tt.price")}
                  </UITooltipContent>
                </UITooltip>
              </UITooltipProvider>
              <span className="text-xs text-muted-foreground">/{t("pricing.month")}</span>
            </div>
          </div>
          <p className="text-sm text-muted-foreground mt-2">{tagline}</p>
          <p className="text-[11px] text-muted-foreground mt-1">{t("pricing.vatNote")}</p>

          <ul className="mt-6 divide-y divide-border/60">
            {rows.map((r) => (
              <li key={r.label} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                <span className="flex items-center gap-2 text-foreground/80">
                  <span
                    className={`h-4 w-4 shrink-0 rounded-full grid place-items-center ${
                      r.ok ? "bg-primary/15 text-primary" : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {r.ok ? <Check className="h-3 w-3" /> : <Minus className="h-3 w-3" />}
                  </span>
                  {r.label}
                  {r.tt && (
                    <UITooltipProvider delayDuration={150}>
                      <UITooltip>
                        <UITooltipTrigger asChild>
                          <button
                            type="button"
                            aria-label={t("a11y.info")}
                            className="text-muted-foreground/60 hover:text-foreground transition"
                          >
                            <Info className="h-3.5 w-3.5" />
                          </button>
                        </UITooltipTrigger>
                        <UITooltipContent side="right" className="max-w-[220px] leading-relaxed">
                          {t(r.tt!)}
                        </UITooltipContent>
                      </UITooltip>
                    </UITooltipProvider>
                  )}
                </span>
                <span
                  className={`text-right font-medium tabular-nums ${
                    r.ok ? "" : "text-muted-foreground"
                  }`}
                >
                  {r.value}
                </span>
              </li>
            ))}
          </ul>

          <div className="mt-6 flex flex-wrap gap-3">
            {isCurrent ? (
              <span className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold bg-primary/15 text-primary">
                <ShieldCheck className="h-4 w-4" />
                {TR ? "Mevcut paketiniz" : "Your current plan"}
              </span>
            ) : !user ? (
              <Link
                to="/auth"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold bg-gradient-to-r from-primary to-chart-3 text-primary-foreground hover:opacity-90 transition"
              >
                <Sparkles className="h-4 w-4" />
                {TR ? "Hesap oluştur ve başla" : "Create account to start"}
              </Link>
            ) : (
              <a
                href={`mailto:destek@clywebb.io?subject=${encodeURIComponent(
                  `${name} ${TR ? "paketine yükseltme talebi" : "upgrade request"}`,
                )}&body=${encodeURIComponent(
                  TR
                    ? `Merhaba, ${name} paketine yükselmek istiyorum.\n\nHesap: ${user.email ?? ""}`
                    : `Hello, I would like to upgrade to the ${name} plan.\n\nAccount: ${user.email ?? ""}`,
                )}`}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold bg-gradient-to-r from-primary to-chart-3 text-primary-foreground hover:opacity-90 transition"
              >
                <Sparkles className="h-4 w-4" />
                {TR ? "Yükseltme talebi gönder" : "Request upgrade"}
              </a>
            )}
            <Link
              to="/"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold bg-white/[0.04] hover:bg-white/[0.08] border border-border transition"
            >
              {TR ? "Paketleri karşılaştır" : "Compare plans"}
            </Link>
          </div>
        </section>
      </div>
    </DashboardLayout>
  );
}
