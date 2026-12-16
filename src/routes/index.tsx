import { useBusinessCatalogue } from "@/lib/business-catalogue";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/dashboard-layout";
import { PublicLanding } from "@/components/public-landing";
import { RadarCreditPanel } from "@/components/radar-credit-panel";
import { useRadarCredits } from "@/lib/radar-credits";
import { homeAudience } from "@/lib/home-audience";
import { StatCard, Badge, FeatureRow } from "@/components/ui-bits";
import {
  Tooltip as UITooltip,
  TooltipTrigger as UITooltipTrigger,
  TooltipContent as UITooltipContent,
  TooltipProvider as UITooltipProvider,
} from "@/components/ui/tooltip";

import { TierBadge } from "@/components/tier-badge";
import { MetricBar } from "@/components/metric-bar";

import { growthSeries } from "@/lib/mock-data";
import { useI18n, fmtMoney, fmtMoneyCompact, fmtNum, tIndustry, tCity } from "@/lib/i18n";
import { getRealisticCosts } from "@/lib/costs.functions";
import { getDiscoverStatus } from "@/lib/tier.functions";
import { useTier, TIER_QUOTAS } from "@/lib/tier";
import { useAuth } from "@/lib/auth";
import {
  Building2,
  Sparkles,
  TrendingUp,
  Wallet,
  ArrowUpRight,
  Search as SearchIcon,
  Plus,
  Calculator,
  RefreshCw,
  Radar,
  Compass,
  Lock,
  Info,
} from "lucide-react";

import {
  AreaChart,
  Area,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

const COSTS_CACHE_KEY = "clywebb.costs.v1";
const COSTS_TTL = 6 * 60 * 60 * 1000;

type CostsData = Awaited<ReturnType<typeof getRealisticCosts>>;

/** Son hesaplanan AI maliyetlerini okur — açılışta anında göstermek için. */
function readCostsCache(): { data: CostsData; at: number } | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(COSTS_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { data: CostsData; at: number };
    if (!parsed?.data || typeof parsed.at !== "number") return null;
    return parsed;
  } catch {
    return null;
  }
}

function AiCostsSection() {
  const { t } = useI18n();
  const { session } = useAuth();
  const fetchCosts = useServerFn(getRealisticCosts);
  const [cached] = useState(() => readCostsCache());
  const { data, isLoading, isFetching, refetch } = useQuery({
    queryKey: ["realistic-costs"],
    queryFn: async () => {
      const fresh = await fetchCosts();
      try {
        window.localStorage.setItem(
          COSTS_CACHE_KEY,
          JSON.stringify({ data: fresh, at: Date.now() }),
        );
      } catch {
        /* kota dolu olabilir — önemsiz */
      }
      return fresh;
    },
    enabled: !!session,
    retry: false,
    ...(cached
      ? { initialData: cached.data, initialDataUpdatedAt: cached.at }
      : {}),
    staleTime: COSTS_TTL, // 6 saatte bir yenile
    refetchInterval: COSTS_TTL,
    refetchOnWindowFocus: false,
  });


  return (
    <section aria-labelledby="costs-title" className="rounded-2xl glass p-5 lg:p-6 relative overflow-hidden">
      <div className="flex items-start justify-between gap-3 flex-wrap mb-4">
        <div>
          <div className="flex items-center gap-2">
            <Calculator className="h-4 w-4 text-primary" />
            <h2 id="costs-title" className="text-base font-semibold">
              {t("costs.title")}
            </h2>
            <Badge variant="primary">{t("costs.live")}</Badge>
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            {data?.assumptions ?? t("costs.assumptionsDefault")}
          </p>
          <p className="text-[11px] text-primary/80 mt-0.5">{t("costs.updated")}</p>
        </div>
        <button
          type="button"
          onClick={() => refetch()}
          disabled={isFetching || !session}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-white/[0.04] hover:bg-white/[0.08] border border-border disabled:opacity-50"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${isFetching ? "animate-spin" : ""}`} />
          {t("costs.recalc")}
        </button>
      </div>

      {isLoading || !data ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-16 rounded-xl bg-white/[0.03] animate-pulse" />
          ))}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {data.items.map((it) => (
              <div key={it.key} className="p-3 rounded-xl bg-white/[0.03] border border-border">
                <div className="flex items-baseline justify-between gap-2">
                  <p className="text-xs font-semibold truncate">{it.label}</p>
                  <span className="text-sm font-bold tabular-nums">{fmtMoney(it.monthly)}</span>
                </div>
                {it.note && <p className="text-[11px] text-muted-foreground mt-0.5">{it.note}</p>}
              </div>
            ))}
          </div>

          <div className="mt-4 grid grid-cols-3 gap-3 pt-4 border-t border-border">
            <div>
              <p className="text-[11px] uppercase tracking-wider text-muted-foreground">{t("costs.totalMonth")}</p>
              <p className="text-lg font-bold tabular-nums">{fmtMoney(data.totalMonthly)}</p>
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-wider text-muted-foreground">{t("costs.perScan")}</p>
              <p className="text-lg font-bold tabular-nums">{fmtMoney(data.perScan)}</p>
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-wider text-muted-foreground">{t("costs.perLead")}</p>
              <p className="text-lg font-bold tabular-nums">{fmtMoney(data.perLead)}</p>
            </div>
          </div>
        </>
      )}
    </section>
  );
}

export const Route = createFileRoute("/")({
  head: () => ({
    links: [{ rel: "canonical", href: "https://clywebb-digitarmarketing.lovable.app/" }],
    meta: [
      { property: "og:url", content: "https://clywebb-digitarmarketing.lovable.app/" },
      { title: "ClyWebb — İşletmeleri Keşfedin, Yeni Müşteriler Bulun" },
      {
        name: "description",
        content:
          "ClyWebb uses AI to discover high-intent businesses across Türkiye and turn them into qualified leads.",
      },
      { property: "og:title", content: "ClyWebb — AI Business Intelligence" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      {
        property: "og:description",
        content:
          "Discover, score, and convert businesses that need digital marketing services — powered by AI.",
      },
    ],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify([
          { "@context": "https://schema.org", "@type": "WebSite", name: "ClyWebb", url: "https://clywebb-digitarmarketing.lovable.app/" },
          { "@context": "https://schema.org", "@type": "Organization", name: "ClyWebb", url: "https://clywebb-digitarmarketing.lovable.app/" },
          {
            "@context": "https://schema.org",
            "@type": "Service",
            name: "ClyWebb yapay zekâ ile müşteri bulma",
            serviceType: "Lead generation and business intelligence",
            areaServed: "TR",
            provider: { "@type": "Organization", name: "ClyWebb" },
          },
        ]),
      },
    ],
  }),
  component: HomePage,
});

function HomePage() {
  const { user } = useAuth();
  return homeAudience(user?.id) === "member" ? <Overview /> : <PublicLanding />;
}

function QuotaBar({ used, limit }: { used: number; limit: number }) {
  const pct = limit > 0 ? Math.min(100, Math.round((used / limit) * 100)) : 0;
  return (
    <span className="mt-2 block h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
      <span
        className="block h-full rounded-full bg-gradient-to-r from-primary to-chart-3 transition-all"
        style={{ width: `${pct}%` }}
      />
    </span>
  );
}

function Overview() {
  const { data: businesses } = useBusinessCatalogue();
  const { t } = useI18n();
  const { user, profile } = useAuth();
  const { tier, tierLoading } = useTier();
  const quotas = TIER_QUOTAS[tier];
  const { data: radarCredits } = useRadarCredits();

  const fetchDiscover = useServerFn(getDiscoverStatus);
  const { data: discover } = useQuery({
    queryKey: ["discover-status", user?.id ?? "anon"],
    queryFn: () => fetchDiscover(),
    enabled: Boolean(user),
    staleTime: 60_000,
    refetchInterval: 60_000,
    refetchOnWindowFocus: true,
  });

  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(id);
  }, []);

  const newOpps = businesses.filter((b) => b.score >= 80).length;
  const totalRevenue = businesses.reduce((a, b) => a + b.revenuePotential, 0);
  const conversion = ((businesses.filter((b) => ["won", "proposal"].includes(b.status)).length /
    Math.max(1, businesses.length)) *
    100).toFixed(1);

  const scanMultiplier = tier === "proPlus" ? 1 : tier === "pro" ? 0.45 : 0.12;
  const displayName =
    profile?.full_name?.split(" ")[0] ?? user?.email?.split("@")[0] ?? t("ov.guest");

  const discoverUsed = discover?.used ?? 0;
  const discoverLimit = discover?.limit ?? quotas.discoverMonthlyViews;

  const quickActions = [
    { to: "/radar" as const, title: t("ov.qRadar"), sub: t("ov.qRadarSub"), icon: <Radar className="h-4 w-4" />, locked: false },
    { to: "/search" as const, title: t("ov.qSearch"), sub: t("ov.qSearchSub"), icon: <SearchIcon className="h-4 w-4" />, locked: false },
    { to: "/discover" as const, title: t("ov.qDiscover"), sub: t("ov.qDiscoverSub"), icon: <Compass className="h-4 w-4" />, locked: !quotas.discoverAllowed },
    { to: "/analytics" as const, title: t("ov.qAnalytics"), sub: t("ov.qAnalyticsSub"), icon: <TrendingUp className="h-4 w-4" />, locked: false },
  ];

  return (
    <DashboardLayout
      title={t("overview.title")}
      subtitle={t("overview.subtitle")}
      actions={
        <Link
          to="/search"
          className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-semibold bg-gradient-to-r from-primary to-chart-3 text-primary-foreground hover:opacity-90 transition"
        >
          <Plus className="h-4 w-4" /> {t("overview.newScan")}
        </Link>
      }
    >
      <div className="space-y-6">
        {/* Quick actions */}
        <section aria-label={t("ov.quick")} className="rounded-2xl glass p-5 lg:p-6">
          <h2 className="text-base font-semibold mb-4">{t("ov.quick")}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {quickActions.map((a) =>
              a.locked ? (
                <div
                  key={a.to}
                  className="p-4 rounded-xl bg-muted/30 border border-border opacity-60"
                >
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Lock className="h-4 w-4" />
                    <p className="text-sm font-semibold">{a.title}</p>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">{t("ov.noDiscover")}</p>
                </div>
              ) : (
                <Link
                  key={a.to}
                  to={a.to}
                  className="p-4 rounded-xl bg-muted/40 border border-border hover:border-primary/40 transition group"
                >
                  <div className="flex items-center gap-2 text-primary">
                    {a.icon}
                    <p className="text-sm font-semibold text-foreground group-hover:text-primary transition">
                      {a.title}
                    </p>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">{a.sub}</p>
                </Link>
              ),
            )}
          </div>
        </section>

        <RadarCreditPanel />

        {/* Tier-aware greeting */}
        <div className="greet-card relative overflow-hidden rounded-2xl glass p-5 lg:p-6 flex flex-wrap items-center justify-between gap-4 animate-in fade-in slide-in-from-top-2 duration-500">
          <span aria-hidden className="greet-sheen pointer-events-none absolute inset-0" />
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-lg lg:text-xl font-bold truncate">
                {t("ov.hello")}, {displayName}
              </h2>
              {!tierLoading && <TierBadge tier={tier} size="sm" />}
            </div>
            <p className="text-xs text-muted-foreground mt-1">{t("ov.welcome")}</p>
          </div>
          <div className="text-right">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-primary">
              <span className="h-2 w-2 rounded-full bg-primary animate-pulse" />
              {t("ov.livePanel")}
            </span>
            <p className="text-[11px] text-muted-foreground mt-0.5">
              {t("ov.lastUpdate")}: {now ? now.toLocaleTimeString() : "—"}
            </p>
          </div>
        </div>

        {/* Hero stat row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4">
          <StatCard
            label={t("stat.analyzed")}
            value={fmtNum(Math.round(12840 * scanMultiplier))}
            delta="+18.4%"
            icon={<Building2 className="h-5 w-5" />}
            accent
          />
          <StatCard
            label={t("stat.opportunities")}
            value={fmtNum(Math.round(newOpps * 31 * scanMultiplier))}
            delta="+24.1%"
            icon={<Sparkles className="h-5 w-5" />}
          />
          <StatCard
            label={t("stat.conversion")}
            value={`${conversion}%`}
            delta="+3.2%"
            icon={<TrendingUp className="h-5 w-5" />}
          />
          <StatCard
            label={t("stat.revenue")}
            value={fmtMoneyCompact(Math.round(totalRevenue * 14 * scanMultiplier))}
            delta="+11.7%"
            icon={<Wallet className="h-5 w-5" />}
          />
        </div>

        {/* Metric bar: funnel + 30-day trend + AI summary */}
        <MetricBar tier={tier} />


        <section className="rounded-2xl glass p-5 lg:p-6">
          <div className="mb-4">
            <h2 className="text-base font-semibold">{t("ov.quotaTitle")}</h2>
            <p className="text-xs text-muted-foreground">{t("ov.quotaSub")}</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="p-4 rounded-xl bg-white/[0.03] border border-border">
              <p className="text-xs text-muted-foreground">{t("ov.scans")}</p>
              <p className="mt-1 text-xl font-bold tabular-nums">
                {radarCredits?.unlimited ? t("ov.unlimited") : radarCredits ? `${radarCredits.packageRemaining}/${radarCredits.limit}` : "—"}
              </p>
              {radarCredits && !radarCredits.unlimited && <QuotaBar used={radarCredits.used} limit={radarCredits.limit} />}
            </div>
            <div className="p-4 rounded-xl bg-white/[0.03] border border-border">
              <p className="text-xs text-muted-foreground">{t("ov.discover")}</p>
              {quotas.discoverAllowed ? (
                <>
                  <p className="mt-1 text-xl font-bold tabular-nums">
                    {Math.max(0, discoverLimit - discoverUsed)}/{discoverLimit}{" "}
                    <span className="text-xs font-medium text-muted-foreground">{t("ov.remaining")}</span>
                  </p>
                  <QuotaBar used={discoverUsed} limit={discoverLimit} />
                </>
              ) : (
                <p className="mt-1 text-sm font-semibold text-muted-foreground">{t("ov.noDiscover")}</p>
              )}
            </div>
            <div className="p-4 rounded-xl bg-white/[0.03] border border-border">
              <p className="text-xs text-muted-foreground">{t("ov.radar")}</p>
              <p className="mt-1 text-xl font-bold tabular-nums">
                {(quotas.radarRadiusM / 1000).toLocaleString()} km
              </p>
              <QuotaBar used={quotas.radarRadiusM} limit={2000} />
            </div>
          </div>
        </section>

        {/* Upgrade nudge */}
        {tier !== "proPlus" && (
          <div className="rounded-2xl p-5 border border-primary/30 bg-gradient-to-r from-primary/[0.08] to-transparent flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold">{t("ov.upgradeTitle")}</p>
              <p className="text-xs text-muted-foreground mt-0.5">
                {tier === "free" ? t("ov.upgradeFree") : t("ov.upgradePro")}
              </p>
            </div>
            <Link
              to="/profile"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold bg-gradient-to-r from-primary to-chart-3 text-primary-foreground hover:opacity-90"
            >
              {t("ov.upgradeCta")} <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        )}


        {/* Chart + AI insights */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 lg:gap-6">
          <div className="xl:col-span-2 rounded-2xl glass p-5 lg:p-6">
            <div className="flex flex-wrap items-end justify-between gap-3 mb-4">
              <div>
                <h2 className="text-base font-semibold">{t("chart.pipeline")}</h2>
                <p className="text-xs text-muted-foreground">{t("chart.pipelineSub")}</p>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-primary" /> {t("chart.scanned")}
                </span>
                <span className="flex items-center gap-1.5 text-muted-foreground">
                  <span className="h-2 w-2 rounded-full bg-chart-3" /> {t("chart.leads")}
                </span>
              </div>
            </div>
            <div className="h-64 -ml-2">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={growthSeries}>
                  <defs>
                    <linearGradient id="gScan" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="oklch(0.70 0.20 255)" stopOpacity={0.5} />
                      <stop offset="100%" stopColor="oklch(0.70 0.20 255)" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="gLead" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="oklch(0.75 0.18 290)" stopOpacity={0.4} />
                      <stop offset="100%" stopColor="oklch(0.75 0.18 290)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="oklch(1 0 0 / 0.06)" vertical={false} />
                  <XAxis dataKey="m" stroke="oklch(0.68 0.03 258)" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="oklch(0.68 0.03 258)" fontSize={12} tickLine={false} axisLine={false} />
                  <Tooltip
                    contentStyle={{
                      background: "oklch(0.20 0.025 262)",
                      border: "1px solid oklch(1 0 0 / 0.1)",
                      borderRadius: 12,
                      fontSize: 12,
                    }}
                  />
                  <Area type="monotone" dataKey="scanned" stroke="oklch(0.70 0.20 255)" strokeWidth={2} fill="url(#gScan)" />
                  <Area type="monotone" dataKey="leads" stroke="oklch(0.75 0.18 290)" strokeWidth={2} fill="url(#gLead)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="rounded-2xl glass p-5 lg:p-6 relative overflow-hidden">
            <div
              className="absolute inset-0 opacity-40 pointer-events-none"
              style={{ background: "var(--gradient-glow)" }}
            />
            <div className="relative">
              <div className="flex items-center gap-2 mb-1">
                <Sparkles className="h-4 w-4 text-primary" />
                <h2 className="text-base font-semibold">{t("ai.insights")}</h2>
              </div>
              <p className="text-xs text-muted-foreground mb-4">
                {tier === "free"
                  ? t("ov.aiLockedFree")
                  : tier === "pro"
                    ? t("ov.aiPartialPro")
                    : t("ai.insightsSub")}
              </p>
              {tier === "free" ? (
                <div className="p-4 rounded-xl bg-white/[0.03] border border-border text-center">
                  <Lock className="h-5 w-5 mx-auto text-muted-foreground" />
                  <p className="text-xs text-muted-foreground mt-2">{t("ov.upgradeFree")}</p>
                  <Link
                    to="/profile"
                    className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-primary"
                  >
                    {t("ov.upgradeCta")} <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              ) : (
                <div className="space-y-3">
                  {[
                    { key: "i1", tagVariant: "primary" as const },
                    { key: "i2", tagVariant: "primary" as const },
                    { key: "i3", tagVariant: "primary" as const },
                  ]
                    .slice(0, tier === "pro" ? 2 : 3)
                    .map((i) => (
                      <div
                        key={i.key}
                        className="p-3 rounded-xl bg-white/[0.03] border border-border hover:border-primary/30 transition"
                      >
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <p className="text-sm font-semibold">{t(`ai.${i.key}.title`)}</p>
                          <Badge variant={i.tagVariant}>{t(`ai.${i.key}.tag`)}</Badge>
                        </div>
                        <p className="text-xs text-muted-foreground leading-relaxed">
                          {tier === "pro"
                            ? `${t(`ai.${i.key}.body`).slice(0, 90)}…`
                            : t(`ai.${i.key}.body`)}
                        </p>
                      </div>
                    ))}
                </div>
              )}

            </div>
          </div>
        </div>

        {/* Top opportunities */}
        <div className="rounded-2xl glass p-5 lg:p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-semibold">{t("top.title")}</h2>
              <p className="text-xs text-muted-foreground">{t("top.sub")}</p>
            </div>
            <Link
              to="/search"
              className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:opacity-80"
            >
              {t("top.viewAll")} <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="overflow-x-auto -mx-5 lg:-mx-6">
            <table className="w-full text-sm min-w-[640px]">
              <thead>
                <tr className="text-xs text-muted-foreground uppercase tracking-wider">
                  <th className="text-left font-medium px-5 lg:px-6 py-2">{t("th.business")}</th>
                  <th className="text-left font-medium py-2">{t("th.industry")}</th>
                  <th className="text-left font-medium py-2">{t("th.city")}</th>
                  <th className="text-right font-medium py-2">{t("th.score")}</th>
                  <th className="text-right font-medium px-5 lg:px-6 py-2">{t("th.revenue")}</th>
                </tr>
              </thead>
              <tbody>
                {[...businesses]
                  .sort((a, b) => b.score - a.score)
                  .slice(0, 5)
                  .map((b) => (
                    <tr
                      key={b.id}
                      className="border-t border-border hover:bg-white/[0.02] transition cursor-pointer"
                    >
                      <td className="px-5 lg:px-6 py-3">
                        <Link to="/business/$id" params={{ id: b.id }} className="font-medium hover:text-primary">
                          {b.name}
                        </Link>
                      </td>
                      <td className="py-3 text-muted-foreground">{tIndustry(t, b.industry)}</td>
                      <td className="py-3 text-muted-foreground">{tCity(t, b.city)}</td>
                      <td className="py-3 text-right">
                        <span className="inline-flex items-center gap-1.5">
                          <span
                            className="h-1.5 w-12 rounded-full bg-white/10 overflow-hidden"
                            aria-hidden
                          >
                            <span
                              className="block h-full bg-gradient-to-r from-primary to-chart-3"
                              style={{ width: `${b.score}%` }}
                            />
                          </span>
                          <span className="font-semibold tabular-nums">{b.score}</span>
                        </span>
                      </td>
                      <td className="px-5 lg:px-6 py-3 text-right tabular-nums">
                        {fmtMoney(b.revenuePotential)}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* AI-calculated operating costs */}
        <AiCostsSection />

        {/* Realistic pricing — Turkish market, monthly */}
        <section aria-labelledby="pricing-title" className="space-y-4">
          <div className="flex items-end justify-between gap-3 flex-wrap">
            <div>
              <h2 id="pricing-title" className="text-base font-semibold">{t("pricing.title")}</h2>
              <p className="text-xs text-muted-foreground">{t("pricing.sub")}</p>
            </div>
            <span className="text-[11px] text-muted-foreground">
              {t("pricing.vatNote")}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
            {[
              {
                key: "free" as const,
                tier: "free" as const,
                name: t("pricing.free"),
                price: 0,
                tagline: t("pricing.freeTag"),
                features: [
                  { label: t("pricing.f.scans10"), ok: true, tt: "pricing.tt.scans" },
                  { label: t("pricing.f.radar1"), ok: true, tt: "pricing.tt.radar" },
                  { label: t("pricing.f.discoverNo"), ok: false, tt: "pricing.tt.discoverNo" },
                  { label: t("pricing.f.aiNo"), ok: false, tt: "pricing.tt.aiNo" },
                  { label: t("pricing.f.exportNo"), ok: false, tt: "pricing.tt.exportNo" },
                  { label: t("pricing.f.apiNo"), ok: false, tt: "pricing.tt.apiNo" },
                  { label: t("pricing.f.emailSupportNo"), ok: false, tt: "pricing.tt.support" },
                ],
              },
              {
                key: "pro" as const,
                tier: "pro" as const,
                name: t("pricing.pro"),
                price: 500,
                highlight: true,
                tagline: t("pricing.proTag"),
                features: [
                  { label: t("pricing.f.scans200"), ok: true, tt: "pricing.tt.scans" },
                  { label: t("pricing.f.radar5"), ok: true, tt: "pricing.tt.radar" },
                  { label: t("pricing.f.discover8"), ok: true, tt: "pricing.tt.discover" },
                  { label: t("pricing.f.aiPartial"), ok: true, tt: "pricing.tt.aiPartial" },
                  { label: t("pricing.f.export"), ok: true, tt: "pricing.tt.export" },
                  { label: t("pricing.f.apiNo"), ok: false, tt: "pricing.tt.apiNo" },
                  { label: t("pricing.f.prioritySupport"), ok: true, tt: "pricing.tt.support" },
                ],
              },
              {
                key: "proplus" as const,
                tier: "proPlus" as const,
                name: t("pricing.proPlus"),
                price: 1500,
                tagline: t("pricing.proPlusTag"),
                features: [
                  { label: t("pricing.f.scans400"), ok: true, tt: "pricing.tt.scans" },
                  { label: t("pricing.f.radar8"), ok: true, tt: "pricing.tt.radar" },
                  { label: t("pricing.f.discover12"), ok: true, tt: "pricing.tt.discover" },
                  { label: t("pricing.f.aiFull"), ok: true, tt: "pricing.tt.aiFull" },
                  { label: t("pricing.f.export"), ok: true, tt: "pricing.tt.export" },
                  { label: t("pricing.f.api"), ok: true, tt: "pricing.tt.api" },
                  { label: t("pricing.f.dedicated"), ok: true, tt: "pricing.tt.support" },
                ],
              },
            ].map((tier) => (
              <div
                key={tier.key}
                className={`relative h-full rounded-2xl p-5 lg:p-6 flex flex-col ${
                  tier.highlight
                    ? "border border-primary/50 bg-gradient-to-b from-primary/[0.08] to-transparent"
                    : "glass"
                }`}
              >
                <span
                  className={`absolute -top-2 right-4 text-[10px] font-semibold tracking-wider uppercase px-2 py-0.5 rounded-full ${
                    tier.highlight
                      ? "bg-primary text-primary-foreground"
                      : "invisible"
                  }`}
                >
                  {t("pricing.popular")}
                </span>
                <div className="flex items-center justify-between gap-2 min-h-6">
                  <h4 className="text-sm font-semibold">{tier.name}</h4>
                  <TierBadge tier={tier.tier} size="sm" showLabel={false} />
                </div>
                <p className="text-xs text-muted-foreground mt-1 min-h-9">{tier.tagline}</p>
                <div className="mt-4 flex items-baseline gap-1">
                  <UITooltipProvider delayDuration={150}>
                    <UITooltip>
                      <UITooltipTrigger asChild>
                        <span className="inline-flex items-baseline gap-1 cursor-help">
                          <span className="text-3xl font-bold tabular-nums">
                            {fmtMoney(tier.price)}
                          </span>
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
                <ul className="mt-4 space-y-2 text-xs flex-1">
                  {tier.features.map((f) => (
                    <FeatureRow key={f.label} label={f.label} ok={f.ok} tooltipKey={f.tt} />
                  ))}
                </ul>
                <Link
                  to="/plans/$tier"
                  params={{ tier: tier.key }}
                  className={`mt-5 inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold transition ${
                    tier.highlight
                      ? "bg-gradient-to-r from-primary to-chart-3 text-primary-foreground hover:opacity-90"
                      : "bg-white/[0.04] hover:bg-white/[0.08] border border-border"
                  }`}
                >
                  {t("pricing.choose")}
                </Link>
              </div>
            ))}
          </div>

          {/* Feature comparison table */}
          <div className="rounded-2xl glass overflow-hidden">
            <div className="px-5 pt-5 pb-3">
              <h4 className="text-sm font-semibold">{t("pricing.compareTitle")}</h4>
              <p className="text-xs text-muted-foreground">{t("pricing.compareSub")}</p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-y border-border/60 bg-white/[0.02]">
                    <th className="text-left font-medium text-muted-foreground text-xs uppercase tracking-wider px-4 py-3">
                      {t("pricing.compare.feature")}
                    </th>
                    <th className="text-center px-4 py-3">
                      <div className="flex flex-col items-center gap-1">
                        <TierBadge tier="free" size="sm" showLabel={false} />
                        <span className="text-xs font-semibold">{t("pricing.free")}</span>
                      </div>
                    </th>
                    <th className="text-center px-4 py-3 bg-primary/[0.04]">
                      <div className="flex flex-col items-center gap-1">
                        <TierBadge tier="pro" size="sm" showLabel={false} />
                        <span className="text-xs font-semibold">{t("pricing.pro")}</span>
                      </div>
                    </th>
                    <th className="text-center px-4 py-3">
                      <div className="flex flex-col items-center gap-1">
                        <TierBadge tier="proPlus" size="sm" showLabel={false} />
                        <span className="text-xs font-semibold">{t("pricing.proPlus")}</span>
                      </div>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {([
                    {
                      label: t("pricing.cf.scans"),
                      tt: "pricing.tt.scans",
                      free: String(TIER_QUOTAS.free.monthlyScans),
                      pro: String(TIER_QUOTAS.pro.monthlyScans),
                      proPlus: String(TIER_QUOTAS.proPlus.monthlyScans),
                      okFree: true, okPro: true, okPlus: true,
                    },
                    {
                      label: t("pricing.cf.radar"),
                      tt: "pricing.tt.radar",
                      free: `${TIER_QUOTAS.free.radarRadiusM / 1000} km`,
                      pro: `${TIER_QUOTAS.pro.radarRadiusM / 1000} km`,
                      proPlus: `${TIER_QUOTAS.proPlus.radarRadiusM / 1000} km`,
                      okFree: true, okPro: true, okPlus: true,
                    },
                    {
                      label: t("pricing.cf.discover"),
                      tt: "pricing.tt.discover",
                      free: t("pricing.cf.none"),
                      pro: `${TIER_QUOTAS.pro.discoverMonthlyViews}/${t("pricing.month")}`,
                      proPlus: `${TIER_QUOTAS.proPlus.discoverMonthlyViews}/${t("pricing.month")}`,
                      okFree: false, okPro: true, okPlus: true,
                      ttFree: "pricing.tt.discoverNo",
                    },
                    {
                      label: t("pricing.cf.ai"),
                      tt: "pricing.tt.ai",
                      free: t("pricing.cf.none"),
                      pro: t("pricing.f.aiPartial"),
                      proPlus: t("pricing.f.aiFull"),
                      okFree: false, okPro: true, okPlus: true,
                      ttFree: "pricing.tt.aiNo", ttPro: "pricing.tt.aiPartial", ttPlus: "pricing.tt.aiFull",
                    },
                    {
                      label: t("pricing.cf.export"),
                      tt: "pricing.tt.export",
                      free: t("pricing.cf.none"),
                      pro: "✓",
                      proPlus: "✓",
                      okFree: false, okPro: true, okPlus: true,
                      ttFree: "pricing.tt.exportNo",
                    },
                    {
                      label: t("pricing.cf.api"),
                      tt: "pricing.tt.api",
                      free: t("pricing.cf.none"),
                      pro: t("pricing.cf.none"),
                      proPlus: "✓",
                      okFree: false, okPro: false, okPlus: true,
                      ttFree: "pricing.tt.apiNo", ttPro: "pricing.tt.apiNo",
                    },
                    {
                      label: t("pricing.cf.support"),
                      tt: "pricing.tt.support",
                      free: t("pricing.f.emailSupportNo"),
                      pro: t("pricing.f.prioritySupport"),
                      proPlus: t("pricing.f.dedicated"),
                      okFree: true, okPro: true, okPlus: true,
                    },
                    {
                      label: t("pricing.cf.price"),
                      tt: "pricing.tt.price",
                      free: fmtMoney(0),
                      pro: fmtMoney(500),
                      proPlus: fmtMoney(1500),
                      okFree: true, okPro: true, okPlus: true,
                    },
                  ]).map((row: {
                    label: string;
                    tt: string;
                    free: string;
                    pro: string;
                    proPlus: string;
                    okFree: boolean;
                    okPro: boolean;
                    okPlus: boolean;
                    ttFree?: string;
                    ttPro?: string;
                    ttPlus?: string;
                  }) => (
                    <tr key={row.label} className="border-b border-border/40 last:border-0">
                      <td className="px-4 py-3 text-left">
                        <span className="flex items-center gap-1.5 text-foreground/80 text-xs">
                          {row.label}
                          <UITooltipProvider delayDuration={150}>
                            <UITooltip>
                              <UITooltipTrigger asChild>
                                <button
                                  type="button"
                                  aria-label={t("a11y.info")}
                                  className="text-muted-foreground/60 hover:text-foreground transition"
                                >
                                  <Info className="h-3 w-3" />
                                </button>
                              </UITooltipTrigger>
                              <UITooltipContent side="right" className="max-w-[220px] leading-relaxed">
                                {t(row.tt)}
                              </UITooltipContent>
                            </UITooltip>
                          </UITooltipProvider>
                        </span>
                      </td>
                      {([
                        { val: row.free, ok: row.okFree, tt: row.ttFree },
                        { val: row.pro, ok: row.okPro, tt: row.ttPro },
                        { val: row.proPlus, ok: row.okPlus, tt: row.ttPlus },
                      ]).map((cell: { val: string; ok: boolean; tt?: string }, i: number) => (
                        <td
                          key={i}
                          className={`px-4 py-3 text-center text-xs font-medium tabular-nums ${
                            i === 1 ? "bg-primary/[0.04]" : ""
                          } ${cell.ok ? "" : "text-muted-foreground"}`}
                        >
                          {cell.tt ? (
                            <UITooltipProvider delayDuration={150}>
                              <UITooltip>
                                <UITooltipTrigger asChild>
                                  <span className={`inline-flex items-center gap-1 cursor-help ${cell.ok ? "text-foreground/80" : "text-muted-foreground"}`}>
                                    <span className={cell.ok ? "" : "line-through"}>{cell.val}</span>
                                  </span>
                                </UITooltipTrigger>
                                <UITooltipContent side="top" className="max-w-[220px] leading-relaxed">
                                  {t(cell.tt)}
                                </UITooltipContent>
                              </UITooltip>
                            </UITooltipProvider>
                          ) : (
                            <span className={cell.ok ? "text-foreground/80" : "text-muted-foreground line-through"}>
                              {cell.val}
                            </span>
                          )}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

        </section>

        {/* CTA strip */}
        <div className="rounded-2xl p-6 lg:p-8 relative overflow-hidden border border-primary/30">
          <div
            className="absolute inset-0 opacity-90"
            style={{ background: "var(--gradient-primary)" }}
          />
          <div className="absolute inset-0 bg-background/30" />
          <div className="relative flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h3 className="text-lg lg:text-xl font-bold">{t("cta.discover")}</h3>
              <p className="text-sm text-foreground/80 mt-1">{t("cta.discoverSub")}</p>
            </div>
            <Link
              to="/search"
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-background text-foreground font-semibold hover:bg-background/90 transition"
            >
              <SearchIcon className="h-4 w-4" /> {t("cta.openSearch")}
            </Link>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
