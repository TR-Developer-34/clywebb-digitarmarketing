import { useUiCopy } from "@/lib/ui-copy";
import { createFileRoute, Link } from "@tanstack/react-router";
import { DashboardLayout } from "@/components/dashboard-layout";
import { Badge, ScoreRing } from "@/components/ui-bits";
import { type Business, cities, industries } from "@/lib/mock-data";
import { useBusinessOverrides, visibleBusinesses } from "@/lib/business-overrides";
import { useBusinessCatalogue } from "@/lib/business-catalogue";
import { csvCell } from "@/lib/csv-cell";
import { useI18n, fmtMoney, tCity, tIndustry } from "@/lib/i18n";
import {
  Mail as MailIcon,
  Search,
  MapPin,
  SlidersHorizontal,
  Star,
  Globe,
  RotateCcw,
  ArrowDownUp,
  X,
  Download,
  LayoutGrid,
  Rows3,
  Zap,
  ChevronDown,
  Users,
  TrendingUp,
  Building2,
} from "lucide-react";
import { useMemo, useState } from "react";
import { useTier } from "@/lib/tier";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";

type SortKey = "score" | "revenue" | "reviews" | "name" | "employees" | "growth" | "recent";
type RuleKey = "verified" | "adsActive" | "hasEcommerce" | "chain" | "independent" | "growing" | "stale";
type ViewMode = "grid" | "table";
type Preset = "noSite" | "hot" | "bigDeal" | "fresh";

export const Route = createFileRoute("/search")({
  head: () => ({
    links: [{ rel: "canonical", href: "https://clywebb-digitarmarketing.lovable.app/search" }],
    meta: [
      { property: "og:url", content: "https://clywebb-digitarmarketing.lovable.app/search" },
      { title: "İşletme Ara — ClyWebb" },
      {
        name: "description",
        content:
          "Türkiye genelinde yüksek potansiyelli işletmeleri yapay zekâ skoru, hızlı filtreler ve canlı harita ile bulun.",
      },
      { property: "og:title", content: "İşletme Ara — ClyWebb" },
      { property: "og:description", content: "AI skoru, filtreler ve harita ile işletme keşfi." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SearchPage,
});

function SearchPage() {
  const copy = useUiCopy();
  const { data: allBusinesses } = useBusinessCatalogue();
  const { t, lang } = useI18n();
  const tr = lang === "tr";
  const { tier } = useTier();
  const { isModerator } = useAuth();
  const canExport = tier === "proPlus" || isModerator;
  const [query, setQuery] = useState("");
  const [city, setCity] = useState("All cities");
  const [industry, setIndustry] = useState("All industries");
  const [minScore, setMinScore] = useState(0);
  const [sortKey, setSortKey] = useState<SortKey>("score");
  const [website, setWebsite] = useState<"any" | "missing" | "outdated" | "modern">("any");
  const [minRevenue, setMinRevenue] = useState(0);
  const [onlyNew, setOnlyNew] = useState(false);
  const [view, setView] = useState<ViewMode>("grid");
  const [advanced, setAdvanced] = useState(false);
  const [size, setSize] = useState<"all" | "micro" | "small" | "medium" | "large">("all");
  const [competition, setCompetition] = useState<"all" | "low" | "medium" | "high">("all");
  const [minRating, setMinRating] = useState(0);
  const [minReviewCount, setMinReviewCount] = useState(0);
  const [minSocial, setMinSocial] = useState(0);
  const [foundedAfter, setFoundedAfter] = useState(0);
  const [priceLevel, setPriceLevel] = useState<0 | 1 | 2 | 3 | 4>(0);
  const [rules, setRules] = useState<RuleKey[]>([]);
  const [ruleMode, setRuleMode] = useState<"all" | "any">("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [resultPage, setResultPage] = useState({ source: null as typeof allBusinesses | null, count: 24 });


  const cityLabel = (c: string) => (c === "All cities" ? t("search.allCities") : tCity(t, c));
  const industryLabel = (i: string) =>
    i === "All industries" ? t("search.allIndustries") : tIndustry(t, i);

  const resetFilters = () => {
    setQuery(""); setCity("All cities"); setIndustry("All industries");
    setMinScore(0); setSortKey("score"); setWebsite("any");
    setMinRevenue(0); setOnlyNew(false);
    setSize("all"); setCompetition("all"); setMinRating(0); setMinReviewCount(0);
    setMinSocial(0); setFoundedAfter(0); setPriceLevel(0); setRules([]); setRuleMode("all");
  };

  const toggleRule = (r: RuleKey) =>
    setRules((prev) => (prev.includes(r) ? prev.filter((x) => x !== r) : [...prev, r]));

  const ruleLabel = (r: RuleKey) =>
    ({
      verified: tr ? "Doğrulanmış kayıt" : "Verified listing",
      adsActive: tr ? "Reklam veriyor" : "Running ads",
      hasEcommerce: tr ? "E-ticaret var" : "Has e-commerce",
      chain: tr ? "Zincir işletme" : "Chain business",
      independent: tr ? "Bağımsız işletme" : "Independent",
      growing: tr ? "Büyüyor (%10+)" : "Growing (10%+)",
      stale: tr ? "6 aydır hareketsiz" : "Inactive 6+ months",
    }[r]);

  const ruleTest = (b: Business, r: RuleKey) =>
    r === "verified" ? b.verified
      : r === "adsActive" ? b.adsActive
        : r === "hasEcommerce" ? b.hasEcommerce
          : r === "chain" ? b.chain
            : r === "independent" ? !b.chain
              : r === "growing" ? b.growth >= 10
                : b.lastActivityDays >= 180;

  const sizeLabel = (v: typeof size) =>
    ({
      all: tr ? "Büyüklük (hepsi)" : "Size (any)",
      micro: tr ? "Mikro (1-9)" : "Micro (1-9)",
      small: tr ? "Küçük (10-49)" : "Small (10-49)",
      medium: tr ? "Orta (50-149)" : "Medium (50-149)",
      large: tr ? "Büyük (150+)" : "Large (150+)",
    }[v]);

  const competitionLabel = (v: typeof competition) =>
    ({
      all: tr ? "Rekabet (hepsi)" : "Competition (any)",
      low: tr ? "Düşük rekabet" : "Low competition",
      medium: tr ? "Orta rekabet" : "Medium competition",
      high: tr ? "Yüksek rekabet" : "High competition",
    }[v]);

  const presetActive = (p: Preset) =>
    p === "noSite" ? website === "missing"
      : p === "hot" ? minScore >= 80
        : p === "bigDeal" ? minRevenue >= 50000
          : onlyNew;

  const togglePreset = (p: Preset) => {
    if (p === "noSite") setWebsite(website === "missing" ? "any" : "missing");
    else if (p === "hot") setMinScore(minScore >= 80 ? 0 : 80);
    else if (p === "bigDeal") setMinRevenue(minRevenue >= 50000 ? 0 : 50000);
    else setOnlyNew(!onlyNew);
  };

  const presetLabel = (p: Preset) =>
    ({
      noSite: tr ? "Web sitesi yok" : "No website",
      hot: tr ? "Skor 80+" : "Score 80+",
      bigDeal: tr ? "Yüksek gelir" : "High revenue",
      fresh: tr ? "Yeni fırsatlar" : "New opportunities",
    }[p]);

  const { data: overrides } = useBusinessOverrides();
  const results = useMemo(() => {
    const filtered = visibleBusinesses(allBusinesses, overrides).filter(
      (b) =>
        (!query || b.name.toLowerCase().includes(query.toLowerCase())) &&
        (city === "All cities" || b.city === city) &&
        (industry === "All industries" || b.industry === industry) &&
        (website === "any" || b.website === website) &&
        b.revenuePotential >= minRevenue &&
        (!onlyNew || b.status === "new") &&
        (size === "all" || b.size === size) &&
        (competition === "all" || b.competition === competition) &&
        b.reviews >= minRating &&
        b.reviewCount >= minReviewCount &&
        b.social >= minSocial &&
        (foundedAfter === 0 || b.foundedYear >= foundedAfter) &&
        (priceLevel === 0 || b.priceLevel === priceLevel) &&
        (rules.length === 0 ||
          (ruleMode === "all"
            ? rules.every((r) => ruleTest(b, r))
            : rules.some((r) => ruleTest(b, r)))) &&
        b.score >= minScore
    );
    const sorted = [...filtered];
    if (sortKey === "score") sorted.sort((a, b) => b.score - a.score);
    else if (sortKey === "revenue") sorted.sort((a, b) => b.revenuePotential - a.revenuePotential);
    else if (sortKey === "reviews") sorted.sort((a, b) => b.reviews - a.reviews);
    else if (sortKey === "employees") sorted.sort((a, b) => b.employees - a.employees);
    else if (sortKey === "growth") sorted.sort((a, b) => b.growth - a.growth);
    else if (sortKey === "recent") sorted.sort((a, b) => a.lastActivityDays - b.lastActivityDays);
    else sorted.sort((a, b) => a.name.localeCompare(b.name));
    return sorted;
  }, [query, city, industry, minScore, sortKey, website, minRevenue, onlyNew,
    size, competition, minRating, minReviewCount, minSocial, foundedAfter, priceLevel, rules, ruleMode, overrides, allBusinesses]);
  const visibleCount = resultPage.source === results ? resultPage.count : 24;
  const displayedResults = results.slice(0, visibleCount);

  const sortLabel = (k: SortKey) => ({
    score: tr ? "Skor (yüksek → düşük)" : "Score (high → low)",
    revenue: tr ? "Potansiyel gelir" : "Revenue potential",
    reviews: tr ? "Yorum puanı" : "Review rating",
    name: tr ? "İsme göre (A → Z)" : "Name (A → Z)",
    employees: tr ? "Çalışan sayısı" : "Employee count",
    growth: tr ? "Büyüme oranı" : "Growth rate",
    recent: tr ? "Son aktivite" : "Most recent activity",
  }[k]);

  const websiteLabel = (v: typeof website) => ({
    any: tr ? "Web sitesi (hepsi)" : "Website (any)",
    missing: tr ? "Web sitesi yok" : "Missing website",
    outdated: tr ? "Eski web sitesi" : "Outdated website",
    modern: tr ? "Modern web sitesi" : "Modern website",
  }[v]);

  const siteStatusLabel = (v: "missing" | "outdated" | "modern") => ({
    missing: tr ? "site yok" : "no site",
    outdated: tr ? "eski site" : "outdated",
    modern: tr ? "modern site" : "modern",
  }[v]);


  return (
    <DashboardLayout
      title={t("search.title")}
      subtitle={`${results.length} ${t("search.matchSuffix")}`}
    >
      <div className="space-y-6">
        {/* Filter bar */}
        <div className="rounded-2xl glass p-4 lg:p-5">
          <div className="flex flex-col lg:flex-row gap-3">
            <div className="relative flex-1 min-w-0">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input
                aria-label={t("search.placeholder")}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t("search.placeholder")}
                className="w-full h-11 pl-10 pr-3 rounded-xl bg-white/[0.04] border border-border focus:border-primary/50 focus:outline-none text-sm placeholder:text-muted-foreground"
              />
            </div>
            <div className="grid grid-cols-2 lg:flex gap-3">
              <FilterSelect value={city} onChange={setCity} options={cities} labelFor={cityLabel} />
              <FilterSelect value={industry} onChange={setIndustry} options={industries} labelFor={industryLabel} />
              <FilterSelect
                value={website}
                onChange={(v) => setWebsite(v as typeof website)}
                options={["any", "missing", "outdated", "modern"]}
                labelFor={(v) => websiteLabel(v as typeof website)}
              />
              <FilterSelect
                value={sortKey}
                onChange={(v) => setSortKey(v as SortKey)}
                options={["score", "revenue", "reviews", "employees", "growth", "recent", "name"]}
                labelFor={(v) => sortLabel(v as SortKey)}
              />
            </div>
          </div>

          {/* Hızlı filtreler */}
          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1 text-[11px] uppercase tracking-wider text-muted-foreground mr-1">
              <Zap className="h-3.5 w-3.5 text-primary" />
              {tr ? "Hızlı filtreler" : "Quick filters"}
            </span>
            {(["noSite", "hot", "bigDeal", "fresh"] as Preset[]).map((p) => (
              <button
                key={p}
                onClick={() => togglePreset(p)}
                className={`px-2.5 py-1 rounded-full text-[11px] font-medium border transition ${
                  presetActive(p)
                    ? "bg-primary/15 text-primary border-primary/40"
                    : "border-border text-muted-foreground hover:border-primary/30"
                }`}
              >
                {presetLabel(p)}
              </button>
            ))}
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <SlidersHorizontal className="h-3.5 w-3.5" />
              {t("search.scoreAtLeast")}
            </div>
            <input
              aria-label={t("search.placeholder") + " — min. skor"}
              type="range"
              min={0}
              max={100}
              value={minScore}
              onChange={(e) => setMinScore(Number(e.target.value))}
              className="flex-1 max-w-xs accent-[color:var(--color-primary)]"
            />
            <span className="text-sm font-semibold tabular-nums w-10">{minScore}</span>

            <div className="inline-flex rounded-lg border border-border overflow-hidden">
              <button
                onClick={() => setView("grid")}
                aria-label={tr ? "Kart görünümü" : "Card view"}
                className={`px-2 py-1.5 ${view === "grid" ? "bg-primary/15 text-primary" : "text-muted-foreground"}`}
              >
                <LayoutGrid className="h-3.5 w-3.5" />
              </button>
              <button
                onClick={() => setView("table")}
                aria-label={tr ? "Tablo görünümü" : "Table view"}
                className={`px-2 py-1.5 ${view === "table" ? "bg-primary/15 text-primary" : "text-muted-foreground"}`}
              >
                <Rows3 className="h-3.5 w-3.5" />
              </button>
            </div>

            <button
              onClick={resetFilters}
              className="ml-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-border hover:border-primary/40"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              {tr ? "Filtreleri sıfırla" : "Reset filters"}
            </button>
            <button
              onClick={() => exportResultsCsv(results, lang)}
              disabled={results.length === 0 || !canExport}
              title={canExport ? undefined : (tr ? "CSV / Excel dışa aktarım Pro Plus pakette" : "CSV / Excel export is a Pro Plus feature")}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-border hover:border-primary/40 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Download className="h-3.5 w-3.5" />
              CSV
            </button>
            <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
              <ArrowDownUp className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{sortLabel(sortKey)}</span>
            </span>
          </div>

          {/* Gelişmiş filtreler */}
          <div className="mt-4 border-t border-border pt-3">
            <button
              onClick={() => setAdvanced(!advanced)}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-primary"
            >
              <ChevronDown className={`h-3.5 w-3.5 transition ${advanced ? "rotate-180" : ""}`} />
              {tr ? "Gelişmiş filtreler" : "Advanced filters"}
              {(size !== "all" || competition !== "all" || minRating > 0 || minReviewCount > 0 || minSocial > 0 || foundedAfter > 0 || priceLevel > 0 || rules.length > 0) && (
                <span className="ml-1 px-1.5 py-0.5 rounded-full bg-primary/15 text-primary text-[10px]">
                  {tr ? "aktif" : "on"}
                </span>
              )}
            </button>

            {advanced && (
              <div className="mt-3 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <FilterSelect
                    value={size}
                    onChange={(v) => setSize(v as typeof size)}
                    options={["all", "micro", "small", "medium", "large"]}
                    labelFor={(v) => sizeLabel(v as typeof size)}
                  />
                  <FilterSelect
                    value={competition}
                    onChange={(v) => setCompetition(v as typeof competition)}
                    options={["all", "low", "medium", "high"]}
                    labelFor={(v) => competitionLabel(v as typeof competition)}
                  />
                  <FilterSelect
                    value={String(priceLevel)}
                    onChange={(v) => setPriceLevel(Number(v) as typeof priceLevel)}
                    options={["0", "1", "2", "3", "4"]}
                    labelFor={(v) =>
                      v === "0" ? (tr ? "Fiyat seviyesi (hepsi)" : "Price level (any)") : "₺".repeat(Number(v))
                    }
                  />
                  <FilterSelect
                    value={String(foundedAfter)}
                    onChange={(v) => setFoundedAfter(Number(v))}
                    options={["0", "1990", "2000", "2010", "2018", "2022"]}
                    labelFor={(v) =>
                      v === "0"
                        ? (tr ? "Kuruluş yılı (hepsi)" : "Founded (any)")
                        : tr ? `${v} ve sonrası` : `${v} or newer`
                    }
                  />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                  <RangeField
                    label={tr ? "Min. puan" : "Min. rating"}
                    value={minRating}
                    onChange={setMinRating}
                    min={0}
                    max={5}
                    step={0.1}
                    display={minRating.toFixed(1)}
                  />
                  <RangeField
                    label={tr ? "Min. yorum" : "Min. reviews"}
                    value={minReviewCount}
                    onChange={setMinReviewCount}
                    min={0}
                    max={1000}
                    step={25}
                    display={String(minReviewCount)}
                  />
                  <RangeField
                    label={tr ? "Min. sosyal medya" : "Min. social"}
                    value={minSocial}
                    onChange={setMinSocial}
                    min={0}
                    max={100}
                    step={5}
                    display={`${minSocial}%`}
                  />
                </div>

                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-[11px] uppercase tracking-wider text-muted-foreground">
                      {tr ? "Kurallar" : "Rules"}
                    </span>
                    <div className="inline-flex rounded-lg border border-border overflow-hidden">
                      {(["all", "any"] as const).map((m) => (
                        <button
                          key={m}
                          onClick={() => setRuleMode(m)}
                          className={`px-2 py-1 text-[11px] font-medium ${ruleMode === m ? "bg-primary/15 text-primary" : "text-muted-foreground"}`}
                        >
                          {m === "all" ? (tr ? "Tümü" : "All") : tr ? "Herhangi biri" : "Any"}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {(["verified", "adsActive", "hasEcommerce", "growing", "stale", "chain", "independent"] as RuleKey[]).map((r) => (
                      <button
                        key={r}
                        onClick={() => toggleRule(r)}
                        className={`px-2.5 py-1 rounded-full text-[11px] font-medium border transition ${
                          rules.includes(r)
                            ? "bg-primary/15 text-primary border-primary/40"
                            : "border-border text-muted-foreground hover:border-primary/30"
                        }`}
                      >
                        {ruleLabel(r)}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Active filter chips */}
          {(query || city !== "All cities" || industry !== "All industries" || website !== "any" || minScore > 0 || minRevenue > 0 || onlyNew || size !== "all" || competition !== "all" || minRating > 0 || minReviewCount > 0 || minSocial > 0 || foundedAfter > 0 || priceLevel > 0 || rules.length > 0) && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {query && (
                <FilterChip label={`"${query}"`} onClear={() => setQuery("")} />
              )}
              {city !== "All cities" && (
                <FilterChip label={cityLabel(city)} onClear={() => setCity("All cities")} />
              )}
              {industry !== "All industries" && (
                <FilterChip label={industryLabel(industry)} onClear={() => setIndustry("All industries")} />
              )}
              {website !== "any" && (
                <FilterChip label={websiteLabel(website)} onClear={() => setWebsite("any")} />
              )}
              {minScore > 0 && (
                <FilterChip label={`≥ ${minScore}`} onClear={() => setMinScore(0)} />
              )}
              {minRevenue > 0 && (
                <FilterChip label={`≥ ${fmtMoney(minRevenue)}`} onClear={() => setMinRevenue(0)} />
              )}
              {onlyNew && (
                <FilterChip label={tr ? "Yeni fırsatlar" : "New opportunities"} onClear={() => setOnlyNew(false)} />
              )}
              {size !== "all" && <FilterChip label={sizeLabel(size)} onClear={() => setSize("all")} />}
              {competition !== "all" && (
                <FilterChip label={competitionLabel(competition)} onClear={() => setCompetition("all")} />
              )}
              {minRating > 0 && <FilterChip label={`★ ≥ ${minRating.toFixed(1)}`} onClear={() => setMinRating(0)} />}
              {minReviewCount > 0 && (
                <FilterChip label={`${minReviewCount}+ ${tr ? "yorum" : "reviews"}`} onClear={() => setMinReviewCount(0)} />
              )}
              {minSocial > 0 && <FilterChip label={`${tr ? "Sosyal" : "Social"} ≥ ${minSocial}%`} onClear={() => setMinSocial(0)} />}
              {foundedAfter > 0 && (
                <FilterChip label={`${tr ? "Kuruluş" : "Founded"} ≥ ${foundedAfter}`} onClear={() => setFoundedAfter(0)} />
              )}
              {priceLevel > 0 && <FilterChip label={"₺".repeat(priceLevel)} onClear={() => setPriceLevel(0)} />}
              {rules.map((r) => (
                <FilterChip key={r} label={ruleLabel(r)} onClear={() => toggleRule(r)} />
              ))}
            </div>
          )}
        </div>

        {/* Quick stats */}
        {results.length > 0 && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <QuickStat label={tr ? "Sonuç" : "Results"} value={String(results.length)} />
            <QuickStat
              label={tr ? "Ort. skor" : "Avg. score"}
              value={String(Math.round(results.reduce((s, b) => s + b.score, 0) / results.length))}
            />
            <QuickStat
              label={tr ? "En yüksek skor" : "Top score"}
              value={String(Math.max(...results.map((b) => b.score)))}
            />
            <QuickStat
              label={tr ? "Toplam potansiyel" : "Total potential"}
              value={fmtMoney(results.reduce((s, b) => s + b.revenuePotential, 0))}
            />
          </div>
        )}

        {/* Map + results */}
        <div className="grid grid-cols-1 xl:grid-cols-5 gap-4 lg:gap-6">
          <MapPanel results={results} selectedId={selectedId} onSelect={setSelectedId} />

          <div className="xl:col-span-3">
            {results.length === 0 && (
              <div className="text-center py-16 text-muted-foreground rounded-2xl glass">
                {t("search.empty")}
              </div>
            )}

            {results.length > 0 && view === "table" && (
              <div className="rounded-2xl glass overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left text-[11px] uppercase tracking-wider text-muted-foreground border-b border-border">
                      <th className="px-4 py-3">{tr ? copy("İşletme") : "Business"}</th>
                      <th className="px-4 py-3">{tr ? copy("Şehir") : "City"}</th>
                      <th className="px-4 py-3">{tr ? "Site" : "Site"}</th>
                      <th className="px-4 py-3 text-right">{tr ? "Çalışan" : "Staff"}</th>
                      <th className="px-4 py-3 text-right">{tr ? "Kuruluş" : "Founded"}</th>
                      <th className="px-4 py-3 text-right">{tr ? "Büyüme" : "Growth"}</th>
                      <th className="px-4 py-3 text-right">{tr ? "Skor" : "Score"}</th>
                      <th className="px-4 py-3 text-right">{tr ? "Potansiyel" : "Potential"}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {displayedResults.map((b) => (
                      <tr key={b.id} className="border-b border-border last:border-0 hover:bg-primary/5">
                        <td className="px-4 py-3">
                          <Link to="/business/$id" params={{ id: b.id }} className="font-medium hover:text-primary">
                            {b.name}
                          </Link>
                          <div className="text-[11px] text-muted-foreground">{tIndustry(t, b.industry)}</div>
                        </td>
                        <td className="px-4 py-3 text-xs text-muted-foreground">
                          {b.district}, {tCity(t, b.city)}
                        </td>
                        <td className="px-4 py-3 text-xs">{siteStatusLabel(b.website)}</td>
                        <td className="px-4 py-3 text-right tabular-nums text-xs">{b.employees}</td>
                        <td className="px-4 py-3 text-right tabular-nums text-xs">{b.foundedYear}</td>
                        <td className="px-4 py-3 text-right tabular-nums text-xs">
                          {b.growth > 0 ? "+" : ""}{b.growth}%
                        </td>
                        <td className="px-4 py-3 text-right font-semibold tabular-nums">{b.score}</td>
                        <td className="px-4 py-3 text-right tabular-nums">{fmtMoney(b.revenuePotential)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {results.length > 0 && view === "grid" && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 lg:gap-4">
                {displayedResults.map((b) => (
                  <Link
                    key={b.id}
                    to="/business/$id"
                    params={{ id: b.id }}
                    onMouseEnter={() => setSelectedId(b.id)}
                    className={`group rounded-2xl glass p-4 lg:p-5 transition-all ${
                      selectedId === b.id ? "border-primary/60" : "hover:border-primary/40"
                    }`}

                  >
                    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
                      <div className="min-w-0">
                        <p className="text-xs text-muted-foreground">{tIndustry(t, b.industry)}</p>
                        <h3 className="mt-0.5 font-semibold truncate group-hover:text-primary transition">
                          {b.name}
                        </h3>
                        <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
                          <MapPin className="h-3 w-3" />
                          {b.district}, {tCity(t, b.city)}
                        </p>
                      </div>
                      <ScoreRing score={b.score} size={56} />
                    </div>

                    <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                      <Mini icon={<Globe className="h-3.5 w-3.5" />} label={siteStatusLabel(b.website)} />
                      <Mini icon={<Star className="h-3.5 w-3.5" />} label={`${b.reviews} ★`} />
                      <Mini label={`${b.social}% ${t("search.socialSuffix")}`} />
                    </div>

                    <div className="mt-2 grid grid-cols-3 gap-2 text-center">
                      <Mini icon={<Users className="h-3.5 w-3.5" />} label={`${b.employees}`} />
                      <Mini icon={<Building2 className="h-3.5 w-3.5" />} label={String(b.foundedYear)} />
                      <Mini
                        icon={<TrendingUp className="h-3.5 w-3.5" />}
                        label={`${b.growth > 0 ? "+" : ""}${b.growth}%`}
                      />
                    </div>

                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {b.verified && <Badge>{tr ? "Doğrulanmış" : "Verified"}</Badge>}
                      {b.adsActive && <Badge>{tr ? "Reklam aktif" : "Ads live"}</Badge>}
                      {b.hasEcommerce && <Badge>{tr ? "E-ticaret" : "E-commerce"}</Badge>}
                      {b.needs.slice(0, 3).map((n) => (
                        <Badge key={n} variant="primary">
                          {n}
                        </Badge>
                      ))}
                    </div>

                    <div className="mt-4 pt-4 border-t border-border flex items-center justify-between text-xs">
                      <span className="text-muted-foreground">{t("search.revenuePotential")}</span>
                      <span className="font-semibold tabular-nums">
                        {fmtMoney(b.revenuePotential)}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
            {visibleCount < results.length && (
              <div className="mt-4 flex justify-center">
                <Button variant="outline" onClick={() => setResultPage({ source: results, count: visibleCount + 24 })}>
                  {tr ? "Daha fazla işletme" : "More businesses"}<ChevronDown />
                </Button>
              </div>
            )}
          </div>

        </div>
      </div>
    </DashboardLayout>
  );
}

function FilterSelect({
  value,
  onChange,
  options,
  labelFor,
}: {
  value: string;
  onChange: (v: string) => void;
  options: string[];
  labelFor?: (v: string) => string;
}) {
  return (
    <select
      aria-label={options[0] ?? "Filtre"}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="h-11 px-3 rounded-xl bg-white/[0.04] border border-border focus:border-primary/50 focus:outline-none text-sm appearance-none cursor-pointer min-w-[140px]"
    >
      {options.map((o) => (
        <option key={o} value={o} className="bg-background">
          {labelFor ? labelFor(o) : o}
        </option>
      ))}
    </select>
  );
}

function RangeField({
  label,
  value,
  onChange,
  min,
  max,
  step,
  display,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  min: number;
  max: number;
  step: number;
  display: string;
}) {
  return (
    <div className="flex items-center gap-3">
      <span className="text-xs text-muted-foreground w-28 shrink-0">{label}</span>
      <input
        aria-label={label}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="flex-1 accent-[color:var(--color-primary)]"
      />
      <span className="text-xs font-semibold tabular-nums w-12 text-right">{display}</span>
    </div>
  );
}

function Mini({ icon, label }: { icon?: React.ReactNode; label: string }) {
  return (
    <div className="flex items-center justify-center gap-1 px-2 py-1.5 rounded-lg bg-white/[0.03] text-[11px] text-muted-foreground capitalize">
      {icon}
      {label}
    </div>
  );
}

function MapPanel({
  results,
  selectedId,
  onSelect,
}: {
  results: Business[];
  selectedId: string | null;
  onSelect: (id: string | null) => void;
}) {
  const copy = useUiCopy();
  const { t, lang } = useI18n();
  const tr = lang === "tr";
  const [layer, setLayer] = useState<"pins" | "heat">("pins");

  const project = (b: Business) => ({
    x: 100 + ((b.lng - 26) / 18) * 600,
    y: 280 - ((b.lat - 36) / 6) * 140,
  });

  const hot = results.filter((b) => b.score >= 80).length;
  const totalPotential = results.reduce((s, b) => s + b.revenuePotential, 0);
  const selected = results.find((b) => b.id === selectedId) ?? null;

  // City clusters for the hotspot legend
  const clusters = Object.entries(
    results.reduce<Record<string, { count: number; score: number; value: number }>>((acc, b) => {
      const c = (acc[b.city] ??= { count: 0, score: 0, value: 0 });
      c.count += 1;
      c.score += b.score;
      c.value += b.revenuePotential;
      return acc;
    }, {}),
  )
    .map(([city, v]) => ({ city, count: v.count, avg: Math.round(v.score / v.count), value: v.value }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 4);

  const pinColor = (score: number) =>
    score >= 85 ? "var(--color-primary)" : score >= 70 ? "var(--color-chart-3)" : "oklch(0.68 0.03 258)";

  return (
    <div className="xl:col-span-2 rounded-2xl glass p-4 lg:p-5 relative overflow-hidden min-h-[320px]">
      <div className="flex items-start justify-between gap-2 mb-3">
        <div className="min-w-0">
          <h3 className="font-semibold text-sm">{t("search.mapTitle")}</h3>
          <p className="text-xs text-muted-foreground">{t("search.mapSub")}</p>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <div className="inline-flex rounded-lg border border-border overflow-hidden">
            <button
              onClick={() => setLayer("pins")}
              className={`px-2 py-1 text-[11px] font-medium ${layer === "pins" ? "bg-primary/15 text-primary" : "text-muted-foreground"}`}
            >
              {tr ? "İşaretçi" : "Pins"}
            </button>
            <button
              onClick={() => setLayer("heat")}
              className={`px-2 py-1 text-[11px] font-medium ${layer === "heat" ? "bg-primary/15 text-primary" : "text-muted-foreground"}`}
            >
              {tr ? "Isı" : "Heat"}
            </button>
          </div>
          <Badge variant="primary">{t("search.beta")}</Badge>
        </div>
      </div>

      {/* Live KPI strip */}
      <div className="grid grid-cols-3 gap-2 mb-3">
        <MapKpi label={tr ? "Görünen" : "Visible"} value={String(results.length)} />
        <MapKpi label={tr ? "Sıcak (80+)" : "Hot (80+)"} value={String(hot)} />
        <MapKpi label={tr ? "Potansiyel" : "Potential"} value={fmtMoney(totalPotential)} />
      </div>

      <div className="relative rounded-xl overflow-hidden h-[280px] lg:h-[420px] bg-[radial-gradient(ellipse_at_center,oklch(0.24_0.04_262)_0%,oklch(0.16_0.02_260)_70%)]">
        {/* Grid */}
        <svg className="absolute inset-0 w-full h-full opacity-30" aria-hidden>
          <defs>
            <pattern id="grid" width="32" height="32" patternUnits="userSpaceOnUse">
              <path d="M 32 0 L 0 0 0 32" fill="none" stroke="oklch(1 0 0 / 0.06)" strokeWidth="1" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
        </svg>

        <svg viewBox="0 0 800 400" className="absolute inset-0 w-full h-full p-6" preserveAspectRatio="xMidYMid meet">
          <defs>
            <radialGradient id="heatDot">
              <stop offset="0%" stopColor="var(--color-primary)" stopOpacity="0.75" />
              <stop offset="100%" stopColor="var(--color-primary)" stopOpacity="0" />
            </radialGradient>
          </defs>
          <path
            d="M60,200 Q120,140 220,150 Q320,120 420,150 Q520,135 620,160 Q720,180 740,230 Q700,300 600,310 Q500,330 400,310 Q300,330 200,310 Q100,290 60,230 Z"
            fill="oklch(0.22 0.04 262 / 0.6)"
            stroke="oklch(0.70 0.20 255 / 0.5)"
            strokeWidth="1.5"
          />

          {layer === "heat" &&
            results.map((b) => {
              const { x, y } = project(b);
              return (
                <circle
                  key={`h-${b.id}`}
                  cx={x}
                  cy={y}
                  r={26 + (b.score / 100) * 34}
                  fill="url(#heatDot)"
                  opacity={0.25 + (b.score / 100) * 0.45}
                />
              );
            })}

          {layer === "pins" &&
            results.map((b, i) => {
              const { x, y } = project(b);
              const r = 4 + (b.score / 100) * 8;
              const isSel = b.id === selectedId;
              return (
                <g
                  key={b.id}
                  className="cursor-pointer"
                  onClick={() => onSelect(isSel ? null : b.id)}
                  role="button"
                  aria-label={b.name}
                >
                  <circle cx={x} cy={y} r={r + 6} fill={pinColor(b.score)} opacity={0.15}>
                    <animate
                      attributeName="r"
                      values={`${r + 4};${r + 12};${r + 4}`}
                      dur="2.4s"
                      begin={`${(i % 10) * 0.2}s`}
                      repeatCount="indefinite"
                    />
                    <animate
                      attributeName="opacity"
                      values="0.6;0;0.6"
                      dur="2.4s"
                      begin={`${(i % 10) * 0.2}s`}
                      repeatCount="indefinite"
                    />
                  </circle>
                  <circle
                    cx={x}
                    cy={y}
                    r={isSel ? r + 3 : r}
                    fill={pinColor(b.score)}
                    stroke={isSel ? "oklch(1 0 0)" : "oklch(0.95 0.02 255)"}
                    strokeWidth={isSel ? 3 : 1.5}
                  />
                  <title>{`${b.name} — ${b.score}`}</title>
                </g>
              );
            })}
        </svg>

        {/* Legend */}
        <div className="absolute top-3 left-3 flex flex-col gap-1 text-[10px] text-muted-foreground">
          <span className="px-2 py-1 rounded-md bg-background/70 backdrop-blur inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full" style={{ background: "var(--color-primary)" }} />
            85+
          </span>
          <span className="px-2 py-1 rounded-md bg-background/70 backdrop-blur inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full" style={{ background: "var(--color-chart-3)" }} />
            70–84
          </span>
          <span className="px-2 py-1 rounded-md bg-background/70 backdrop-blur inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-muted-foreground" />
            &lt;70
          </span>
        </div>

        {/* Selected business card */}
        {selected && (
          <div className="absolute bottom-3 left-3 right-3 rounded-xl border border-primary/30 bg-background/85 backdrop-blur p-3">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="text-sm font-semibold truncate">{selected.name}</p>
                <p className="text-[11px] text-muted-foreground truncate">
                  {tIndustry(t, selected.industry)} · {selected.district}, {tCity(t, selected.city)}
                </p>
              </div>
              <button
                onClick={() => onSelect(null)}
                className="text-muted-foreground hover:text-foreground"
                aria-label={tr ? "Kapat" : copy("Close")}
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
            <div className="mt-2 flex items-center justify-between text-[11px]">
              <span className="text-muted-foreground">
                {tr ? "Skor" : "Score"}:{" "}
                <span className="font-semibold text-foreground tabular-nums">{selected.score}</span>
                {" · "}
                {fmtMoney(selected.revenuePotential)}
              </span>
              <Link
                to="/business/$id"
                params={{ id: selected.id }}
                className="font-semibold text-primary"
              >
                {tr ? "Detay" : "Details"} →
              </Link>
            </div>
          </div>
        )}

        {!selected && (
          <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-[11px] text-muted-foreground">
            <span className="px-2 py-1 rounded-md bg-background/60 backdrop-blur">
              {results.length} {t("search.pinned")}
            </span>
            <span className="px-2 py-1 rounded-md bg-background/60 backdrop-blur">© ClyWebb</span>
          </div>
        )}
      </div>

      {/* City hotspots */}
      {clusters.length > 0 && (
        <div className="mt-3">
          <p className="text-[11px] uppercase tracking-wider text-muted-foreground mb-1.5">
            {tr ? "Yoğunluk noktaları" : "Hotspots"}
          </p>
          <div className="space-y-1.5">
            {clusters.map((c) => (
              <div key={c.city} className="flex items-center gap-2">
                <span className="w-20 shrink-0 text-[11px] truncate">{tCity(t, c.city)}</span>
                <span className="flex-1 h-1.5 rounded-full bg-white/10 overflow-hidden">
                  <span
                    className="block h-full rounded-full bg-gradient-to-r from-primary to-chart-3"
                    style={{ width: `${(c.count / clusters[0].count) * 100}%` }}
                  />
                </span>
                <span className="text-[11px] tabular-nums text-muted-foreground w-24 text-right">
                  {c.count} · ⌀{c.avg}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function MapKpi({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-white/[0.03] border border-border px-2 py-1.5 text-center">
      <p className="text-[10px] uppercase tracking-wider text-muted-foreground truncate">{label}</p>
      <p className="text-xs font-semibold tabular-nums truncate">{value}</p>
    </div>
  );
}


function FilterChip({ label, onClear }: { label: string; onClear: () => void }) {
  const copy = useUiCopy();
  return (
    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium bg-primary/10 text-primary border border-primary/20">
      {label}
      <button
        type="button"
        onClick={onClear}
        className="hover:bg-primary/20 rounded-full p-0.5 -mr-1"
        aria-label={copy("Remove filter")}
      >
        <X className="h-3 w-3" />
      </button>
    </span>
  );
}

function QuickStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl glass px-4 py-3">
      <div className="text-[11px] uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className="mt-1 text-lg font-semibold tabular-nums">{value}</div>
    </div>
  );
}

function exportResultsCsv(rows: Business[], lang: "tr" | "en") {
  const headers = ["id", "name", "industry", "city", "district", "score", "reviews", "reviewCount", "social", "website", "employees", "size", "foundedYear", "verified", "adsActive", "hasEcommerce", "priceLevel", "growth", "competition", "lastActivityDays", "email", "phone", "revenuePotential"];
  const csv = [
    headers.join(","),
    ...rows.map((b) =>
      [b.id, b.name, b.industry, b.city, b.district, b.score, b.reviews, b.reviewCount, b.social, b.website,
        b.employees, b.size, b.foundedYear, b.verified, b.adsActive, b.hasEcommerce, b.priceLevel, b.growth,
        b.competition, b.lastActivityDays, b.email ?? "", b.phone ?? "", b.revenuePotential]
        .map(csvCell)
        .join(",")
    ),
  ].join("\n");
  const blob = new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `clywebb-search-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
  void lang;
}

/** Seçilen işletmenin e-posta adresine hazır tanıtım maili açar. */
function outreachMailto(b: { name: string; email?: string }, tr: boolean) {
  const subject = tr
    ? `${b.name} için dijital büyüme önerisi`
    : `Digital growth proposal for ${b.name}`;
  const body = tr
    ? `Merhaba ${b.name} ekibi,\n\nİşletmenizi ClyWebb radarında inceledik ve web, yerel SEO ve reklam tarafında hızlı kazanç fırsatları tespit ettik.\n\nKısa bir görüşme için uygun bir zaman paylaşabilir misiniz?\n\nSevgiler,\nClyWebb`
    : `Hello ${b.name} team,\n\nWe reviewed your business on the ClyWebb radar and found a few quick wins across web, local SEO and ads.\n\nWould you be open to a short call?\n\nBest,\nClyWebb`;
  const to = b.email ?? `info@${b.name.toLowerCase().replace(/[^a-z0-9]+/g, "")}.com.tr`;
  return `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
