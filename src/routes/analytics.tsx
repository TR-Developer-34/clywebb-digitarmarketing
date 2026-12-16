import { useBusinessCatalogue } from "@/lib/business-catalogue";
import { createFileRoute } from "@tanstack/react-router";
import { DashboardLayout } from "@/components/dashboard-layout";
import { useI18n, tIndustry, fmtMoney } from "@/lib/i18n";
import { StatCard, Badge } from "@/components/ui-bits";
import { growthSeries, industryMix } from "@/lib/mock-data";
import { TrendingUp, Users, Target, Sparkles, Download, Filter } from "lucide-react";
import { useMemo, useState } from "react";
import {
  BarChart,
  Bar,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  Legend,
} from "recharts";

export const Route = createFileRoute("/analytics")({
  head: () => ({
    links: [{ rel: "canonical", href: "https://clywebb-digitarmarketing.lovable.app/analytics" }],
    meta: [
      { property: "og:url", content: "https://clywebb-digitarmarketing.lovable.app/analytics" },
      { title: "Analitik — ClyWebb" },
      {
        name: "description",
        content:
          "Tarama, potansiyel müşteri ve kazanılan iş metrikleri; sektör dağılımı ve yapay zekâ destekli büyüme tahmini.",
      },
      { property: "og:title", content: "Analitik — ClyWebb" },
      { property: "og:description", content: "Büyüme metrikleri, dönüşüm hunisi ve AI tahminleri." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Analytics,
});

const COLORS = [
  "var(--color-chart-1)",
  "var(--color-chart-2)",
  "var(--color-chart-3)",
  "var(--color-chart-4)",
  "var(--color-chart-5)",
];
const AXIS = "var(--color-muted-foreground)";
const GRID = "var(--color-border)";
const TOOLTIP_BG = "var(--color-popover)";
const TOOLTIP_BORDER = "var(--color-border)";

type Range = "3m" | "6m" | "12m";

const MONTHS_TR: Record<string, string> = {
  Jan: "Oca", Feb: "Şub", Mar: "Mar", Apr: "Nis", May: "May", Jun: "Haz",
  Jul: "Tem", Aug: "Ağu", Sep: "Eyl", Oct: "Eki", Nov: "Kas", Dec: "Ara",
};

function Analytics() {
  const { data: businesses } = useBusinessCatalogue();
  const { t, lang } = useI18n();
  const tr = lang === "tr";
  const [range, setRange] = useState<Range>("6m");

  const rangeCount = range === "3m" ? 3 : range === "6m" ? 6 : 12;

  const localMonth = (m: string) => (tr ? MONTHS_TR[m] ?? m : m);

  const trimmed = useMemo(
    () => growthSeries.slice(-rangeCount).map((r) => ({ ...r, m: localMonth(r.m) })),
    [rangeCount, tr]
  );

  const forecastData = useMemo(
    () => [
      ...trimmed,
      { m: localMonth("Aug"), scanned: 1180, leads: 244, won: 44 },
      { m: localMonth("Sep"), scanned: 1340, leads: 286, won: 53 },
      { m: localMonth("Oct"), scanned: 1510, leads: 332, won: 64 },
    ],
    [trimmed, tr]
  );

  // Dönüşüm hunisi — seçili aralığın toplamları üzerinden hesaplanır.
  const totals = useMemo(() => {
    const scanned = trimmed.reduce((s, r) => s + r.scanned, 0);
    const leads = trimmed.reduce((s, r) => s + (r.leads ?? 0), 0);
    const won = trimmed.reduce((s, r) => s + r.won, 0);
    return { scanned, leads, won };
  }, [trimmed]);

  const pipelineValue = useMemo(
    () => businesses.reduce((s, b) => s + b.revenuePotential, 0),
    [businesses]
  );

  const seriesLabels: Record<string, string> = {
    scanned: tr ? "Taranan" : "Scanned",
    leads: tr ? "Potansiyel" : "Leads",
    won: tr ? "Kazanılan" : "Won",
  };

  const rangeLabel = (r: Range) =>
    ({
      "3m": tr ? "Son 3 ay" : "Last 3 months",
      "6m": tr ? "Son 6 ay" : "Last 6 months",
      "12m": tr ? "Son 12 ay" : "Last 12 months",
    }[r]);

  const tooltipStyle = {
    background: TOOLTIP_BG,
    border: `1px solid ${TOOLTIP_BORDER}`,
    borderRadius: 12,
    fontSize: 12,
  };
  const nameFormatter = (v: number | string, n: string) => [v, seriesLabels[n] ?? n] as [
    number | string,
    string
  ];

  return (
    <DashboardLayout title={t("analytics.title")} subtitle={t("analytics.subtitle")}>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
            <Filter className="h-3.5 w-3.5" />
            {tr ? "Zaman aralığı" : "Time range"}
          </span>
          <div className="inline-flex rounded-xl border border-border overflow-hidden text-xs">
            {(["3m", "6m", "12m"] as Range[]).map((r) => (
              <button
                key={r}
                onClick={() => setRange(r)}
                className={`px-3 py-1.5 font-medium transition ${
                  range === r ? "bg-primary/15 text-primary" : "text-muted-foreground hover:bg-white/5"
                }`}
              >
                {rangeLabel(r)}
              </button>
            ))}
          </div>
          <button
            onClick={() => exportAnalyticsCsv(trimmed)}
            className="ml-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-border hover:border-primary/40"
          >
            <Download className="h-3.5 w-3.5" />
            {tr ? "CSV indir" : "Download CSV"}
          </button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4">
          <StatCard label={t("an.velocity")} value="14g" delta="-2.1g" icon={<TrendingUp className="h-5 w-5" />} accent />
          <StatCard label={t("an.mqlSql")} value="42%" delta="+5.4%" icon={<Target className="h-5 w-5" />} />
          <StatCard
            label={t("an.activeLeads")}
            value={totals.leads.toLocaleString(tr ? "tr-TR" : "en-US")}
            delta="+12.0%"
            icon={<Users className="h-5 w-5" />}
          />
          <StatCard label={t("an.accuracy")} value="94.2%" delta="+1.8%" icon={<Sparkles className="h-5 w-5" />} />
        </div>

        {/* Dönüşüm hunisi */}
        <div className="rounded-2xl glass p-5 lg:p-6">
          <div className="flex flex-wrap items-end justify-between gap-3 mb-4">
            <div>
              <h3 className="font-semibold">{tr ? "Dönüşüm Hunisi" : "Conversion Funnel"}</h3>
              <p className="text-xs text-muted-foreground">
                {tr
                  ? `Seçili dönemde taramadan kazanıma kadar akış — toplam pipeline ${fmtMoney(pipelineValue)}`
                  : `From scan to won in the selected period — total pipeline ${fmtMoney(pipelineValue)}`}
              </p>
            </div>
            <Badge variant="primary">
              {totals.scanned > 0 ? ((totals.won / totals.scanned) * 100).toFixed(1) : "0"}%{" "}
              {tr ? "kazanma oranı" : "win rate"}
            </Badge>
          </div>
          <div className="space-y-3">
            {[
              { key: "scanned", value: totals.scanned },
              { key: "leads", value: totals.leads },
              { key: "won", value: totals.won },
            ].map((s, i) => {
              const pct = totals.scanned > 0 ? (s.value / totals.scanned) * 100 : 0;
              return (
                <div key={s.key}>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="font-medium">{seriesLabels[s.key]}</span>
                    <span className="tabular-nums text-muted-foreground">
                      {s.value.toLocaleString(tr ? "tr-TR" : "en-US")} · {pct.toFixed(1)}%
                    </span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-white/10 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{ width: `${Math.max(pct, 2)}%`, background: COLORS[i] }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 lg:gap-6">
          <div className="xl:col-span-2 rounded-2xl glass p-5 lg:p-6">
            <div className="flex flex-wrap items-end justify-between gap-3 mb-4">
              <div>
                <h3 className="font-semibold">{t("an.scannedWon")}</h3>
                <p className="text-xs text-muted-foreground">{t("an.scannedWonSub")}</p>
              </div>
              <Badge variant="primary">
                +38% {tr ? "aylık" : "MoM"}
              </Badge>
            </div>
            <div className="h-72 -ml-2">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={trimmed}>
                  <CartesianGrid stroke={GRID} vertical={false} />
                  <XAxis dataKey="m" stroke={AXIS} fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke={AXIS} fontSize={12} tickLine={false} axisLine={false} />
                  <Tooltip contentStyle={tooltipStyle} formatter={nameFormatter} />
                  <Legend wrapperStyle={{ fontSize: 12 }} formatter={(v: string) => seriesLabels[v] ?? v} />
                  <Bar dataKey="scanned" fill="var(--color-chart-1)" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="won" fill="var(--color-chart-3)" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="rounded-2xl glass p-5 lg:p-6">
            <h3 className="font-semibold mb-1">{t("an.industryMix")}</h3>
            <p className="text-xs text-muted-foreground mb-4">{t("an.industryMixSub")}</p>
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={industryMix.map((m) => ({ ...m, name: tIndustry(t, m.name) }))}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={3}
                    stroke="none"
                  >
                    {industryMix.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={tooltipStyle} formatter={(v: number | string) => `${v}%`} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-3 space-y-1.5">
              {industryMix.map((m, i) => (
                <div key={m.name} className="flex items-center justify-between text-xs">
                  <span className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full" style={{ background: COLORS[i] }} />
                    {tIndustry(t, m.name)}
                  </span>
                  <span className="font-semibold tabular-nums">{m.value}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="rounded-2xl glass p-5 lg:p-6">
          <div className="flex items-center gap-2 mb-1">
            <Sparkles className="h-4 w-4 text-primary" />
            <h3 className="font-semibold">{t("an.forecast")}</h3>
          </div>
          <p className="text-xs text-muted-foreground mb-4">{t("an.forecastSub")}</p>
          <div className="h-72 -ml-2">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={forecastData}>
                <CartesianGrid stroke={GRID} vertical={false} />
                <XAxis dataKey="m" stroke={AXIS} fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke={AXIS} fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={tooltipStyle} formatter={nameFormatter} />
                <Legend wrapperStyle={{ fontSize: 12 }} formatter={(v: string) => seriesLabels[v] ?? v} />
                <Line type="monotone" dataKey="scanned" stroke="var(--color-chart-1)" strokeWidth={2.5} dot={false} />
                <Line type="monotone" dataKey="leads" stroke="var(--color-chart-3)" strokeWidth={2.5} dot={false} />
                <Line type="monotone" dataKey="won" stroke="var(--color-chart-4)" strokeWidth={2.5} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

function exportAnalyticsCsv(rows: Array<{ m: string; scanned: number; leads?: number; won: number }>) {
  const headers = ["ay", "taranan", "potansiyel", "kazanilan"];
  const csv = [
    headers.join(","),
    ...rows.map((r) => [r.m, r.scanned, r.leads ?? "", r.won].join(",")),
  ].join("\n");
  const blob = new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `clywebb-analytics-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}
