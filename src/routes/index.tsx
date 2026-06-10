import { createFileRoute, Link } from "@tanstack/react-router";
import { DashboardLayout } from "@/components/dashboard-layout";
import { StatCard, Badge } from "@/components/ui-bits";
import { businesses, aiInsights, growthSeries } from "@/lib/mock-data";
import { useI18n, fmtMoney, fmtNum } from "@/lib/i18n";
import {
  Building2,
  Sparkles,
  TrendingUp,
  Wallet,
  ArrowUpRight,
  Search as SearchIcon,
  Plus,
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

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "ClyApp — AI Business Intelligence Dashboard" },
      {
        name: "description",
        content:
          "ClyApp uses AI to discover high-intent businesses across Türkiye and turn them into qualified leads.",
      },
      { property: "og:title", content: "ClyApp — AI Business Intelligence" },
      {
        property: "og:description",
        content:
          "Discover, score, and convert businesses that need digital marketing services — powered by AI.",
      },
    ],
  }),
  component: Overview,
});

function Overview() {
  const { t } = useI18n();
  const newOpps = businesses.filter((b) => b.score >= 80).length;
  const totalRevenue = businesses.reduce((a, b) => a + b.revenuePotential, 0);
  const conversion = ((businesses.filter((b) => ["won", "proposal"].includes(b.status)).length /
    businesses.length) *
    100).toFixed(1);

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
        {/* Hero stat row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4">
          <StatCard
            label={t("stat.analyzed")}
            value={fmtNum(12840)}
            delta="+18.4%"
            icon={<Building2 className="h-5 w-5" />}
            accent
          />
          <StatCard
            label={t("stat.opportunities")}
            value={fmtNum(newOpps * 31)}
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
            value={fmtMoney(totalRevenue * 14)}
            delta="+11.7%"
            icon={<Wallet className="h-5 w-5" />}
          />
        </div>

        {/* Chart + AI insights */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 lg:gap-6">
          <div className="xl:col-span-2 rounded-2xl glass p-5 lg:p-6">
            <div className="flex flex-wrap items-end justify-between gap-3 mb-4">
              <div>
                <h3 className="text-base font-semibold">Pipeline growth</h3>
                <p className="text-xs text-muted-foreground">
                  Scanned vs qualified leads — last 7 months
                </p>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-primary" /> Scanned
                </span>
                <span className="flex items-center gap-1.5 text-muted-foreground">
                  <span className="h-2 w-2 rounded-full bg-chart-3" /> Leads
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
                <h3 className="text-base font-semibold">AI Insights</h3>
              </div>
              <p className="text-xs text-muted-foreground mb-4">
                Live recommendations from your data
              </p>
              <div className="space-y-3">
                {aiInsights.map((i) => (
                  <div
                    key={i.title}
                    className="p-3 rounded-xl bg-white/[0.03] border border-border hover:border-primary/30 transition"
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <p className="text-sm font-semibold">{i.title}</p>
                      <Badge variant="primary">{i.tag}</Badge>
                    </div>
                    <p className="text-xs text-muted-foreground leading-relaxed">{i.body}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Top opportunities */}
        <div className="rounded-2xl glass p-5 lg:p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-semibold">Top opportunities</h3>
              <p className="text-xs text-muted-foreground">
                Highest-scoring businesses this week
              </p>
            </div>
            <Link
              to="/search"
              className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:opacity-80"
            >
              View all <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="overflow-x-auto -mx-5 lg:-mx-6">
            <table className="w-full text-sm min-w-[640px]">
              <thead>
                <tr className="text-xs text-muted-foreground uppercase tracking-wider">
                  <th className="text-left font-medium px-5 lg:px-6 py-2">Business</th>
                  <th className="text-left font-medium py-2">Industry</th>
                  <th className="text-left font-medium py-2">City</th>
                  <th className="text-right font-medium py-2">Score</th>
                  <th className="text-right font-medium px-5 lg:px-6 py-2">Revenue</th>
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
                      <td className="py-3 text-muted-foreground">{b.industry}</td>
                      <td className="py-3 text-muted-foreground">{b.city}</td>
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
                        €{b.revenuePotential.toLocaleString()}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* CTA strip */}
        <div className="rounded-2xl p-6 lg:p-8 relative overflow-hidden border border-primary/30">
          <div
            className="absolute inset-0 opacity-90"
            style={{ background: "var(--gradient-primary)" }}
          />
          <div className="absolute inset-0 bg-background/30" />
          <div className="relative flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h3 className="text-lg lg:text-xl font-bold">Discover new businesses now</h3>
              <p className="text-sm text-foreground/80 mt-1">
                Run an AI scan across cities, industries, and opportunity scores.
              </p>
            </div>
            <Link
              to="/search"
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-background text-foreground font-semibold hover:bg-background/90 transition"
            >
              <SearchIcon className="h-4 w-4" /> Open Business Search
            </Link>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
