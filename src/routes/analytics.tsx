import { createFileRoute } from "@tanstack/react-router";
import { DashboardLayout } from "@/components/dashboard-layout";
import { useI18n } from "@/lib/i18n";
import { StatCard, Badge } from "@/components/ui-bits";
import { growthSeries, industryMix } from "@/lib/mock-data";
import { TrendingUp, Users, Target, Sparkles, Download } from "lucide-react";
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
    meta: [
      { title: "Analytics — ClyApp" },
      { name: "description", content: "Growth metrics, conversion charts, and AI predictions for your sales pipeline." },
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

function Analytics() {
  const { t, lang } = useI18n();
  const [range, setRange] = useState<Range>("6m");

  const rangeCount = range === "3m" ? 3 : range === "6m" ? 6 : 12;
  const trimmed = useMemo(() => growthSeries.slice(-rangeCount), [rangeCount]);

  const forecastData = useMemo(
    () => [
      ...trimmed,
      { m: "Aug", scanned: 1180, leads: 244, won: 44 },
      { m: "Sep", scanned: 1340, leads: 286, won: 53 },
      { m: "Oct", scanned: 1510, leads: 332, won: 64 },
    ],
    [trimmed]
  );

  const rangeLabel = (r: Range) => ({
    "3m": lang === "tr" ? "Son 3 ay" : "Last 3 months",
    "6m": lang === "tr" ? "Son 6 ay" : "Last 6 months",
    "12m": lang === "tr" ? "Son 12 ay" : "Last 12 months",
  }[r]);

  return (
    <DashboardLayout title={t("analytics.title")} subtitle={t("analytics.subtitle")}>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl border border-border overflow-hidden text-xs">
            {(["3m", "6m", "12m"] as Range[]).map((r) => (
              <button
                key={r}
                onClick={() => setRange(r)}
                className={`px-3 py-1.5 font-medium transition ${
                  range === r
                    ? "bg-primary/15 text-primary"
                    : "text-muted-foreground hover:bg-white/5"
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
            CSV
          </button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4">
          <StatCard label={t("an.velocity")} value="14d" delta="-2.1d" icon={<TrendingUp className="h-5 w-5" />} accent />
          <StatCard label={t("an.mqlSql")} value="42%" delta="+5.4%" icon={<Target className="h-5 w-5" />} />
          <StatCard label={t("an.activeLeads")} value="1,284" delta="+12.0%" icon={<Users className="h-5 w-5" />} />
          <StatCard label={t("an.accuracy")} value="94.2%" delta="+1.8%" icon={<Sparkles className="h-5 w-5" />} />
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 lg:gap-6">
          <div className="xl:col-span-2 rounded-2xl glass p-5 lg:p-6">
            <div className="flex flex-wrap items-end justify-between gap-3 mb-4">
              <div>
                <h3 className="font-semibold">{t("an.scannedWon")}</h3>
                <p className="text-xs text-muted-foreground">{t("an.scannedWonSub")}</p>
              </div>
              <Badge variant="primary">+38% MoM</Badge>
            </div>
            <div className="h-72 -ml-2">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={trimmed}>
                  <CartesianGrid stroke={GRID} vertical={false} />
                  <XAxis dataKey="m" stroke={AXIS} fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke={AXIS} fontSize={12} tickLine={false} axisLine={false} />
                  <Tooltip
                    contentStyle={{
                      background: TOOLTIP_BG,
                      border: `1px solid ${TOOLTIP_BORDER}`,
                      borderRadius: 12,
                      fontSize: 12,
                    }}
                  />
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
                    data={industryMix}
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
                  <Tooltip
                    contentStyle={{
                      background: TOOLTIP_BG,
                      border: `1px solid ${TOOLTIP_BORDER}`,
                      borderRadius: 12,
                      fontSize: 12,
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-3 space-y-1.5">
              {industryMix.map((m, i) => (
                <div key={m.name} className="flex items-center justify-between text-xs">
                  <span className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full" style={{ background: COLORS[i] }} />
                    {m.name}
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
          <p className="text-xs text-muted-foreground mb-4">
            {t("an.forecastSub")}
          </p>
          <div className="h-72 -ml-2">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={forecastData}>
                <CartesianGrid stroke={GRID} vertical={false} />
                <XAxis dataKey="m" stroke={AXIS} fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke={AXIS} fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{
                    background: TOOLTIP_BG,
                    border: `1px solid ${TOOLTIP_BORDER}`,
                    borderRadius: 12,
                    fontSize: 12,
                  }}
                />
                <Legend wrapperStyle={{ fontSize: 12 }} />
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
  const headers = ["month", "scanned", "leads", "won"];
  const csv = [
    headers.join(","),
    ...rows.map((r) => [r.m, r.scanned, r.leads ?? "", r.won].join(",")),
  ].join("\n");
  const blob = new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `clyapp-analytics-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}
