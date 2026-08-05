import { Link } from "@tanstack/react-router";
import { useMemo } from "react";
import { Sparkles, TrendingUp, TrendingDown, Lock, ArrowUpRight, Filter } from "lucide-react";
import { businesses } from "@/lib/mock-data";
import { useI18n, fmtMoney, fmtNum } from "@/lib/i18n";
import type { Tier } from "@/lib/tier";

/** Deterministic pseudo-random so SSR and client render the same series. */
function seeded(i: number, seed: number) {
  const x = Math.sin((i + 1) * 12.9898 + seed * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

export function MetricBar({ tier }: { tier: Tier }) {
  const { t, lang } = useI18n();
  const tr = lang === "tr";

  const model = useMemo(() => {
    const scanned = businesses.length * 240;
    const opportunity = businesses.filter((b) => b.score >= 70).length * 240;
    const contacted = businesses.filter((b) =>
      ["contacted", "qualified", "proposal", "won"].includes(b.status),
    ).length * 240;
    const proposal = businesses.filter((b) => ["proposal", "won"].includes(b.status)).length * 240;
    const won = businesses.filter((b) => b.status === "won").length * 240;

    const base = Math.max(2, Math.round(opportunity / 260));
    const series = Array.from({ length: 30 }, (_, i) => {
      const wave = Math.sin((i / 29) * Math.PI * 1.6) * 0.35;
      const noise = (seeded(i, 7) - 0.5) * 0.5;
      return Math.max(1, Math.round(base * (1 + wave + noise) + i * 0.18));
    });

    const total = series.reduce((a, b) => a + b, 0);
    const avg = total / series.length;
    const firstHalf = series.slice(0, 15).reduce((a, b) => a + b, 0);
    const lastHalf = series.slice(15).reduce((a, b) => a + b, 0);
    const change = firstHalf > 0 ? ((lastHalf - firstHalf) / firstHalf) * 100 : 0;

    const pipeline = businesses
      .filter((b) => b.score >= 70)
      .reduce((a, b) => a + b.revenuePotential, 0) * 12;

    return { scanned, opportunity, contacted, proposal, won, series, total, avg, change, pipeline };
  }, []);

  const steps = [
    { key: "scanned", label: t("mb.f.scanned"), value: model.scanned },
    { key: "opportunity", label: t("mb.f.opportunity"), value: model.opportunity },
    { key: "contacted", label: t("mb.f.contacted"), value: model.contacted },
    { key: "proposal", label: t("mb.f.proposal"), value: model.proposal },
    { key: "won", label: t("mb.f.won"), value: model.won },
  ];

  const winRate = model.scanned > 0 ? (model.won / model.scanned) * 100 : 0;
  const up = model.change >= 0;

  const aiSummary = tr
    ? `Son 30 günde ${fmtNum(model.total)} yeni yüksek skorlu fırsat çıktı; günlük ortalama ${model.avg.toFixed(
        1,
      )}. Trend son 15 günde %${Math.abs(model.change).toFixed(1)} ${
        up ? "yükseldi" : "geriledi"
      }. Taranan işletmelerin %${((model.opportunity / model.scanned) * 100).toFixed(
        1,
      )}'i fırsata dönüşüyor, kazanma oranı %${winRate.toFixed(
        1,
      )}. Açık huni değeri ${fmtMoney(model.pipeline)}. En büyük kayıp "${t(
        "mb.f.contacted",
      )}" adımında; teklif hızını artırmak dönüşümü en çok etkileyecek kaldıraç.`
    : `Over the last 30 days ${fmtNum(model.total)} new high-scoring opportunities appeared, averaging ${model.avg.toFixed(
        1,
      )} per day. The trend is ${up ? "up" : "down"} ${Math.abs(model.change).toFixed(
        1,
      )}% over the past 15 days. ${((model.opportunity / model.scanned) * 100).toFixed(
        1,
      )}% of scanned businesses convert into opportunities, with a ${winRate.toFixed(
        1,
      )}% win rate. Open pipeline value is ${fmtMoney(
        model.pipeline,
      )}. The biggest drop-off is at the "${t(
        "mb.f.contacted",
      )}" step — speeding up proposals is the highest-leverage fix.`;

  const max = Math.max(...model.series);
  const points = model.series
    .map((v, i) => `${(i / (model.series.length - 1)) * 100},${34 - (v / max) * 30}`)
    .join(" ");

  return (
    <section aria-labelledby="metricbar-title" className="rounded-2xl glass p-5 lg:p-6">
      <div className="flex flex-wrap items-end justify-between gap-3 mb-5">
        <div>
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-primary" />
            <h3 id="metricbar-title" className="text-base font-semibold">
              {t("mb.title")}
            </h3>
          </div>
          <p className="text-xs text-muted-foreground mt-1">{t("mb.sub")}</p>
        </div>
        <span
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold ${
            up ? "bg-primary/15 text-primary" : "bg-destructive/15 text-destructive"
          }`}
        >
          {up ? <TrendingUp className="h-3.5 w-3.5" /> : <TrendingDown className="h-3.5 w-3.5" />}
          {up ? "+" : ""}
          {model.change.toFixed(1)}% · {t("mb.trendChange")}
        </span>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 lg:gap-6">
        {/* Funnel */}
        <div className="xl:col-span-2">
          <p className="text-[11px] uppercase tracking-wider text-muted-foreground mb-3">
            {t("mb.funnel")}
          </p>
          <ol className="space-y-2.5">
            {steps.map((s, i) => {
              const pctOfTop = (s.value / steps[0].value) * 100;
              const prev = i === 0 ? s.value : steps[i - 1].value;
              const pctOfPrev = prev > 0 ? (s.value / prev) * 100 : 0;
              return (
                <li key={s.key} className="rounded-xl bg-white/[0.03] border border-border p-3">
                  <div className="flex items-baseline justify-between gap-3">
                    <p className="text-xs font-medium truncate">
                      <span className="text-muted-foreground mr-1.5">
                        {i + 1}. {t("mb.step")}
                      </span>
                      {s.label}
                    </p>
                    <span className="text-sm font-bold tabular-nums shrink-0">
                      {fmtNum(s.value)}
                    </span>
                  </div>
                  <div className="mt-2 h-2 w-full rounded-full bg-white/10 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-primary to-chart-3 transition-all"
                      style={{ width: `${Math.max(2, pctOfTop)}%` }}
                    />
                  </div>
                  <p className="mt-1 text-[11px] text-muted-foreground tabular-nums">
                    %{pctOfTop.toFixed(1)} · %{pctOfPrev.toFixed(1)} {t("mb.ofPrev")}
                  </p>
                </li>
              );
            })}
          </ol>
        </div>

        {/* Trend + AI */}
        <div className="space-y-4">
          <div className="rounded-xl bg-white/[0.03] border border-border p-4">
            <p className="text-xs font-semibold">{t("mb.trend")}</p>
            <p className="text-[11px] text-muted-foreground">{t("mb.trendSub")}</p>
            <svg viewBox="0 0 100 36" preserveAspectRatio="none" className="mt-3 w-full h-16" aria-hidden>
              <defs>
                <linearGradient id="mbFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--color-primary)" stopOpacity="0.45" />
                  <stop offset="100%" stopColor="var(--color-primary)" stopOpacity="0" />
                </linearGradient>
              </defs>
              <polygon points={`0,36 ${points} 100,36`} fill="url(#mbFill)" />
              <polyline
                points={points}
                fill="none"
                stroke="var(--color-primary)"
                strokeWidth="1.5"
                vectorEffect="non-scaling-stroke"
              />
            </svg>
            <div className="mt-2 grid grid-cols-2 gap-2 text-center">
              <div>
                <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                  {t("mb.trendTotal")}
                </p>
                <p className="text-sm font-bold tabular-nums">{fmtNum(model.total)}</p>
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                  {t("mb.trendAvg")}
                </p>
                <p className="text-sm font-bold tabular-nums">{model.avg.toFixed(1)}</p>
              </div>
            </div>
          </div>

          <div className="rounded-xl bg-white/[0.03] border border-border p-4">
            <div className="flex items-center gap-2 mb-2">
              <Sparkles className="h-4 w-4 text-primary" />
              <p className="text-xs font-semibold">{t("mb.ai")}</p>
            </div>
            {tier === "free" ? (
              <div className="text-center py-2">
                <Lock className="h-4 w-4 mx-auto text-muted-foreground" />
                <p className="text-[11px] text-muted-foreground mt-2">{t("mb.aiLocked")}</p>
                <Link
                  to="/profile"
                  className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-primary"
                >
                  {t("ov.upgradeCta")} <ArrowUpRight className="h-3 w-3" />
                </Link>
              </div>
            ) : (
              <p className="text-xs text-muted-foreground leading-relaxed">
                {tier === "pro" ? `${aiSummary.slice(0, 180)}…` : aiSummary}
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
