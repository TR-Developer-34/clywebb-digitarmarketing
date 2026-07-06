import { createFileRoute } from "@tanstack/react-router";
import { DashboardLayout } from "@/components/dashboard-layout";
import { useI18n } from "@/lib/i18n";
import { StatCard, Badge } from "@/components/ui-bits";
import { growthSeries, industryMix } from "@/lib/mock-data";
import { TrendingUp, Users, Target, Sparkles } from "lucide-react";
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

function Analytics() {
  const { t } = useI18n();
  return (
    <DashboardLayout title={t("analytics.title")} subtitle={t("analytics.subtitle")}>
      <div className="space-y-6">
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
                <BarChart data={growthSeries}>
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
                  <Bar dataKey="scanned" fill="oklch(0.70 0.20 255)" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="won" fill="oklch(0.75 0.18 290)" radius={[6, 6, 0, 0]} />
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
                      background: "oklch(0.20 0.025 262)",
                      border: "1px solid oklch(1 0 0 / 0.1)",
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
              <LineChart
                data={[
                  ...growthSeries,
                  { m: "Aug", scanned: 1180, leads: 244, won: 44 },
                  { m: "Sep", scanned: 1340, leads: 286, won: 53 },
                  { m: "Oct", scanned: 1510, leads: 332, won: 64 },
                ]}
              >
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
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Line type="monotone" dataKey="scanned" stroke="oklch(0.70 0.20 255)" strokeWidth={2.5} dot={false} />
                <Line type="monotone" dataKey="leads" stroke="oklch(0.75 0.18 290)" strokeWidth={2.5} dot={false} />
                <Line type="monotone" dataKey="won" stroke="oklch(0.78 0.17 155)" strokeWidth={2.5} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
