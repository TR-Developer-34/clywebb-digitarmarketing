import { Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import {
  Sparkles,
  TrendingUp,
  TrendingDown,
  Lock,
  ArrowUpRight,
  Filter,
  Star,
  Share2,
  Globe,
  CalendarDays,
} from "lucide-react";
import { useBusinessCatalogue } from "@/lib/business-catalogue";
import { useI18n, fmtMoney, fmtNum, tCity } from "@/lib/i18n";
import type { Tier } from "@/lib/tier";

/** Deterministic pseudo-random so SSR and client render the same series. */
function seeded(i: number, seed: number) {
  const x = Math.sin((i + 1) * 12.9898 + seed * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

type Gran = "day" | "week";

export function MetricBar({ tier }: { tier: Tier }) {
  const { data: businesses } = useBusinessCatalogue();
  const { t, lang } = useI18n();
  const tr = lang === "tr";
  const [gran, setGran] = useState<Gran>("day");
  const [city, setCity] = useState<string>("all");
  const [selected, setSelected] = useState<number | null>(null);

  const cities = useMemo(
    () => Array.from(new Set(businesses.map((b) => b.city))).sort(),
    [businesses],
  );

  const scope = useMemo(
    () => (city === "all" ? businesses : businesses.filter((b) => b.city === city)),
    [city, businesses],
  );

  const model = useMemo(() => {
    const mult = Math.max(40, Math.round(240 * (scope.length / Math.max(1, businesses.length))));
    const scanned = scope.length * mult;
    const opportunity = scope.filter((b) => b.score >= 70).length * mult;
    const contacted =
      scope.filter((b) => ["contacted", "qualified", "proposal", "won"].includes(b.status)).length *
      mult;
    const proposal = scope.filter((b) => ["proposal", "won"].includes(b.status)).length * mult;
    const won = scope.filter((b) => b.status === "won").length * mult;

    const seed = city === "all" ? 7 : city.length + 3;
    const base = Math.max(2, Math.round(opportunity / 260));
    const days = Array.from({ length: 30 }, (_, i) => {
      const wave = Math.sin((i / 29) * Math.PI * 1.6) * 0.35;
      const noise = (seeded(i, seed) - 0.5) * 0.5;
      return Math.max(1, Math.round(base * (1 + wave + noise) + i * 0.18));
    });

    const total = days.reduce((a, b) => a + b, 0);
    const avg = total / days.length;
    const firstHalf = days.slice(0, 15).reduce((a, b) => a + b, 0);
    const lastHalf = days.slice(15).reduce((a, b) => a + b, 0);
    const change = firstHalf > 0 ? ((lastHalf - firstHalf) / firstHalf) * 100 : 0;

    const pipeline = scope.filter((b) => b.score >= 70).reduce((a, b) => a + b.revenuePotential, 0) * 12;

    // Sinyaller
    const avgReview = scope.reduce((a, b) => a + b.reviews, 0) / Math.max(1, scope.length);
    const avgSocial = scope.reduce((a, b) => a + b.social, 0) / Math.max(1, scope.length);
    const weakWebPct =
      (scope.filter((b) => b.website !== "modern").length / Math.max(1, scope.length)) * 100;

    return {
      scanned,
      opportunity,
      contacted,
      proposal,
      won,
      days,
      total,
      avg,
      change,
      pipeline,
      avgReview,
      avgSocial,
      weakWebPct,
    };
  }, [scope, city, businesses]);

  /** Gün / hafta kırılımı */
  const buckets = useMemo(() => {
    if (gran === "day") {
      return model.days.map((v, i) => ({
        label: tr ? `${30 - i}g` : `${30 - i}d`,
        full: tr ? `${30 - i} gün önce` : `${30 - i} days ago`,
        value: v,
      }));
    }
    return Array.from({ length: 5 }, (_, w) => {
      const slice = model.days.slice(w * 6, w * 6 + 6);
      return {
        label: tr ? `H${w + 1}` : `W${w + 1}`,
        full: tr ? `${w + 1}. hafta` : `Week ${w + 1}`,
        value: slice.reduce((a, b) => a + b, 0),
      };
    });
  }, [model.days, gran, tr]);

  const maxB = Math.max(...buckets.map((b) => b.value));
  const activeIdx = selected !== null && selected < buckets.length ? selected : buckets.length - 1;
  const active = buckets[activeIdx];
  const prev = buckets[activeIdx - 1];
  const deltaPct = prev && prev.value > 0 ? ((active.value - prev.value) / prev.value) * 100 : 0;

  const steps = [
    { key: "scanned", label: t("mb.f.scanned"), value: model.scanned },
    { key: "opportunity", label: t("mb.f.opportunity"), value: model.opportunity },
    { key: "contacted", label: t("mb.f.contacted"), value: model.contacted },
    { key: "proposal", label: t("mb.f.proposal"), value: model.proposal },
    { key: "won", label: t("mb.f.won"), value: model.won },
  ];

  const winRate = model.scanned > 0 ? (model.won / model.scanned) * 100 : 0;
  const up = model.change >= 0;
  const cityLabel = city === "all" ? (tr ? "tüm şehirler" : "all cities") : tCity(t, city);

  /** Seçili dönemin AI açıklaması */
  const periodExplain = tr
    ? `${active.full}: ${fmtNum(active.value)} yeni fırsat (${
        deltaPct >= 0 ? "+" : ""
      }${deltaPct.toFixed(1)}% önceki döneme göre). Ana neden: ${cityLabel} içinde web sitesi zayıf işletme oranının %${model.weakWebPct.toFixed(
        0,
      )} olması ve ortalama sosyal sinyalin ${model.avgSocial.toFixed(
        0,
      )}/100'de kalması. Yorum ortalaması ${model.avgReview.toFixed(
        1,
      )}★ olduğu için talep var ama dijital görünürlük düşük — bu dönemde fırsat skoru bu yüzden ${
        deltaPct >= 0 ? "yükseldi" : "geriledi"
      }.`
    : `${active.full}: ${fmtNum(active.value)} new opportunities (${
        deltaPct >= 0 ? "+" : ""
      }${deltaPct.toFixed(1)}% vs. previous period). Main driver: in ${cityLabel}, ${model.weakWebPct.toFixed(
        0,
      )}% of businesses have a weak or missing website and average social signal sits at ${model.avgSocial.toFixed(
        0,
      )}/100. Review average is ${model.avgReview.toFixed(
        1,
      )}★, so demand exists but digital visibility is low — that is why the period ${
        deltaPct >= 0 ? "rose" : "fell"
      }.`;

  const aiSummary = tr
    ? `${cityLabel} için son 30 günde ${fmtNum(model.total)} yeni yüksek skorlu fırsat çıktı; günlük ortalama ${model.avg.toFixed(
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
    : `For ${cityLabel}, ${fmtNum(model.total)} new high-scoring opportunities appeared in the last 30 days, averaging ${model.avg.toFixed(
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

  const signals = [
    {
      key: "reviews",
      icon: <Star className="h-3.5 w-3.5" />,
      label: t("mb.sig.reviews"),
      value: `${model.avgReview.toFixed(1)}★`,
      pct: (model.avgReview / 5) * 100,
    },
    {
      key: "social",
      icon: <Share2 className="h-3.5 w-3.5" />,
      label: t("mb.sig.social"),
      value: `${model.avgSocial.toFixed(0)}/100`,
      pct: model.avgSocial,
    },
    {
      key: "web",
      icon: <Globe className="h-3.5 w-3.5" />,
      label: t("mb.sig.web"),
      value: `%${model.weakWebPct.toFixed(0)}`,
      pct: model.weakWebPct,
    },
  ];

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
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={city}
            onChange={(e) => {
              setCity(e.target.value);
              setSelected(null);
            }}
            className="rounded-lg border border-border bg-transparent px-2.5 py-1.5 text-xs"
            aria-label={t("mb.city")}
          >
            <option value="all">{t("mb.allCities")}</option>
            {cities.map((c) => (
              <option key={c} value={c}>
                {tCity(t, c)}
              </option>
            ))}
          </select>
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
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 lg:gap-6">
        {/* Funnel */}
        <div className="xl:col-span-2 space-y-4">
          <div>
            <p className="text-[11px] uppercase tracking-wider text-muted-foreground mb-3">
              {t("mb.funnel")}
            </p>
            <ol className="space-y-2.5">
              {steps.map((s, i) => {
                const pctOfTop = steps[0].value > 0 ? (s.value / steps[0].value) * 100 : 0;
                const prevStep = i === 0 ? s.value : steps[i - 1].value;
                const pctOfPrev = prevStep > 0 ? (s.value / prevStep) * 100 : 0;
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

          {/* Gün/hafta kırılımı */}
          <div className="rounded-xl bg-white/[0.03] border border-border p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <div>
                <p className="text-xs font-semibold flex items-center gap-1.5">
                  <CalendarDays className="h-3.5 w-3.5 text-primary" />
                  {t("mb.breakdown")}
                </p>
                <p className="text-[11px] text-muted-foreground">{t("mb.breakdownSub")}</p>
              </div>
              <div className="inline-flex rounded-lg border border-border overflow-hidden text-[11px]">
                {(["day", "week"] as Gran[]).map((g) => (
                  <button
                    key={g}
                    onClick={() => {
                      setGran(g);
                      setSelected(null);
                    }}
                    className={`px-2.5 py-1 font-medium transition ${
                      gran === g ? "bg-primary/15 text-primary" : "text-muted-foreground hover:bg-white/5"
                    }`}
                  >
                    {g === "day" ? t("mb.daily") : t("mb.weekly")}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-end gap-[3px] h-28">
              {buckets.map((b, i) => (
                <button
                  key={b.label + i}
                  onClick={() => setSelected(i)}
                  title={`${b.full} · ${fmtNum(b.value)}`}
                  aria-label={`${b.full} ${b.value}`}
                  className="group flex-1 h-full flex items-end"
                >
                  <span
                    className={`w-full rounded-t transition-all ${
                      i === activeIdx
                        ? "bg-primary"
                        : "bg-primary/35 group-hover:bg-primary/60"
                    }`}
                    style={{ height: `${Math.max(6, (b.value / maxB) * 100)}%` }}
                  />
                </button>
              ))}
            </div>
            <div className="mt-1 flex justify-between text-[10px] text-muted-foreground">
              <span>{buckets[0]?.label}</span>
              <span>{buckets[buckets.length - 1]?.label}</span>
            </div>

            <div className="mt-3 rounded-lg border border-border bg-white/[0.02] p-3">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[11px] font-semibold">
                  {active.full} · {fmtNum(active.value)}
                </p>
                <span
                  className={`text-[11px] font-semibold tabular-nums ${
                    deltaPct >= 0 ? "text-primary" : "text-destructive"
                  }`}
                >
                  {deltaPct >= 0 ? "+" : ""}
                  {deltaPct.toFixed(1)}%
                </span>
              </div>
              {tier === "free" ? (
                <p className="mt-1.5 text-[11px] text-muted-foreground">{t("mb.whyLocked")}</p>
              ) : (
                <p className="mt-1.5 text-[11px] text-muted-foreground leading-relaxed">
                  {tier === "pro" ? `${periodExplain.slice(0, 160)}…` : periodExplain}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Trend + Signals + AI */}
        <div className="space-y-4">
          <div className="rounded-xl bg-white/[0.03] border border-border p-4">
            <p className="text-xs font-semibold">{t("mb.trend")}</p>
            <p className="text-[11px] text-muted-foreground">{t("mb.trendSub")}</p>
            <div className="mt-3 grid grid-cols-2 gap-2 text-center">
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

          {/* Sinyal paneli */}
          <div className="rounded-xl bg-white/[0.03] border border-border p-4">
            <p className="text-xs font-semibold">{t("mb.signals")}</p>
            <p className="text-[11px] text-muted-foreground mb-3">{t("mb.signalsSub")}</p>
            <div className="space-y-2.5">
              {signals.map((s) => (
                <div key={s.key}>
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="flex items-center gap-1.5 text-muted-foreground">
                      {s.icon}
                      {s.label}
                    </span>
                    <span className="font-semibold tabular-nums">{s.value}</span>
                  </div>
                  <div className="mt-1 h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-primary to-chart-3"
                      style={{ width: `${Math.min(100, Math.max(3, s.pct))}%` }}
                    />
                  </div>
                </div>
              ))}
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
