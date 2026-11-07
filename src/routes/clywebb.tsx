import { createFileRoute, Link } from "@tanstack/react-router";
import { useI18n } from "@/lib/i18n";
import {
  Sparkles,
  ArrowRight,
  Globe,
  Search as SearchIcon,
  Megaphone,
  LayoutDashboard,
  Radar as RadarIcon,
  Check,
  Rocket,
} from "lucide-react";

import { BrandWordmark } from "@/components/brand";
export const Route = createFileRoute("/clywebb")({
  head: () => ({
    links: [{ rel: "canonical", href: "https://clywebb-digitarmarketing.lovable.app/clywebb" }],
    meta: [
      { property: "og:url", content: "https://clywebb-digitarmarketing.lovable.app/clywebb" },
      { title: "ClyWebb — Dijital Büyüme Stüdyosu" },
      {
        name: "description",
        content:
          "ClyWebb; web tasarımı, yerel SEO ve reklam yönetimiyle KOBİ'leri dijitalde büyütür. ClyWebb radarıyla desteklenen veri odaklı dijital ajans.",
      },
      { property: "og:title", content: "ClyWebb — Dijital Büyüme Stüdyosu" },
      {
        property: "og:description",
        content: "Web sitesi, yerel SEO ve reklam yönetimi: veriyle büyüyen KOBİ'ler için dijital stüdyo.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ClyWebbLanding,
});

function ClyWebbLanding() {
  const { lang } = useI18n();
  const tr = lang === "tr";

  const services = [
    {
      icon: Globe,
      title: tr ? "Web Tasarım & Geliştirme" : "Web Design & Development",
      body: tr
        ? "Dönüşüm odaklı, hızlı ve mobil öncelikli web siteleri. Ortalama 10 günde yayında."
        : "Conversion-focused, fast, mobile-first websites. Live in ~10 days.",
    },
    {
      icon: SearchIcon,
      title: tr ? "Yerel SEO" : "Local SEO",
      body: tr
        ? "Google İşletme optimizasyonu, teknik SEO ve içerik ile haritada ilk 3'e çıkın."
        : "Google Business optimisation, technical SEO and content to reach the local top 3.",
    },
    {
      icon: Megaphone,
      title: tr ? "Reklam Yönetimi" : "Ads Management",
      body: tr
        ? "Google & Meta kampanyaları; coğrafi hedefleme ve haftalık ROAS raporlaması."
        : "Google & Meta campaigns with geo-targeting and weekly ROAS reporting.",
    },
    {
      icon: RadarIcon,
      title: tr ? "ClyWebb Radar Erişimi" : "ClyWebb Radar Access",
      body: tr
        ? "Çevrenizdeki işletmeleri tarayın, rakip analizini yapay zekâ ile çıkarın."
        : "Scan nearby businesses and get AI competitor analysis.",
    },
  ];

  const steps = [
    { n: "01", t: tr ? "Keşif" : "Discovery", b: tr ? "İşletmenizi radarla tarar, dijital eksiklerinizi çıkarırız." : "We scan your business and map the digital gaps." },
    { n: "02", t: tr ? "Plan" : "Plan", b: tr ? "Bütçenize uygun 30/60/90 günlük büyüme planı hazırlanır." : "A 30/60/90-day growth plan tailored to your budget." },
    { n: "03", t: tr ? "Uygulama" : "Build", b: tr ? "Site, SEO ve kampanyalar hayata geçirilir." : "Website, SEO and campaigns go live." },
    { n: "04", t: tr ? "Ölçüm" : "Measure", b: tr ? "Aylık raporla gelir etkisi şeffaf biçimde izlenir." : "Monthly reports track the revenue impact transparently." },
  ];

  const packages = [
    {
      name: tr ? "Başlangıç" : "Starter",
      price: "₺7.500",
      items: [
        tr ? "Tek sayfa dönüşüm sitesi" : "One-page conversion site",
        tr ? "Google İşletme kurulumu" : "Google Business setup",
        tr ? "Temel yerel SEO" : "Basic local SEO",
      ],
    },
    {
      name: tr ? "Büyüme" : "Growth",
      price: "₺18.000",
      highlight: true,
      items: [
        tr ? "Çok sayfalı kurumsal site" : "Multi-page corporate site",
        tr ? "Aylık SEO çalışması" : "Monthly SEO work",
        tr ? "Google & Meta reklam yönetimi" : "Google & Meta ads management",
        tr ? "Aylık performans raporu" : "Monthly performance report",
      ],
    },
    {
      name: tr ? "Ölçek" : "Scale",
      price: "₺35.000",
      items: [
        tr ? "E-ticaret / rezervasyon altyapısı" : "E-commerce / booking stack",
        tr ? "İçerik üretimi + sosyal medya" : "Content production + social",
        tr ? "CRM & otomasyon entegrasyonu" : "CRM & automation integration",
        tr ? "Özel müşteri temsilcisi" : "Dedicated account manager",
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Nav */}
      <header className="sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link to="/clywebb" className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-primary to-chart-3 grid place-items-center">
              <Sparkles className="h-4.5 w-4.5 text-primary-foreground" />
            </div>
            <BrandWordmark className="text-lg" />
          </Link>
          <nav className="flex items-center gap-2">
            <Link
              to="/"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium border border-border hover:border-primary/40"
            >
              <LayoutDashboard className="h-4 w-4" /> ClyWebb
            </Link>
            <Link
              to="/auth"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-semibold bg-gradient-to-r from-primary to-chart-3 text-primary-foreground hover:opacity-90"
            >
              {tr ? "Ücretsiz analiz" : "Free audit"} <ArrowRight className="h-4 w-4" />
            </Link>
          </nav>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div
          className="absolute inset-0 opacity-60 pointer-events-none"
          style={{ background: "var(--gradient-glow)" }}
          aria-hidden
        />
        <div className="relative mx-auto max-w-6xl px-4 sm:px-6 py-20 lg:py-28 text-center">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold uppercase tracking-wider bg-primary/10 text-primary border border-primary/30">
            <Rocket className="h-3.5 w-3.5" />
            {tr ? "Veri odaklı dijital stüdyo" : "Data-driven digital studio"}
          </span>
          <h1 className="mt-5 text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.08]">
            {tr ? "İşletmenizi dijitalde" : "Grow your business"}{" "}
            <span className="gradient-text">{tr ? "görünür kılalım" : "where it matters"}</span>
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-sm sm:text-base text-muted-foreground leading-relaxed">
            {tr
              ? "ClyWebb; web sitesi, yerel SEO ve reklam yönetimini tek çatı altında toplar. ClyWebb radarının yapay zekâ analizleriyle hangi işin gerçekten gelir getireceğini önceden görürsünüz."
              : "ClyWebb combines websites, local SEO and ads management. Powered by ClyWebb radar's AI analysis, you see which work actually drives revenue — before you pay for it."}
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/auth"
              className="inline-flex items-center gap-1.5 px-5 py-3 rounded-xl text-sm font-semibold bg-gradient-to-r from-primary to-chart-3 text-primary-foreground hover:opacity-90"
            >
              {tr ? "Hemen başlayın" : "Get started"} <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/radar"
              className="inline-flex items-center gap-1.5 px-5 py-3 rounded-xl text-sm font-semibold border border-border hover:border-primary/40"
            >
              <RadarIcon className="h-4 w-4" /> {tr ? "Radarı deneyin" : "Try the radar"}
            </Link>
          </div>

          <dl className="mx-auto mt-14 grid max-w-3xl grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { k: tr ? "Yayına alınan site" : "Sites shipped", v: "120+" },
              { k: tr ? "Ort. dönüşüm artışı" : "Avg. conversion lift", v: "+%38" },
              { k: tr ? "Ort. ROAS" : "Avg. ROAS", v: "3.6x" },
              { k: tr ? "Müşteri memnuniyeti" : "Client satisfaction", v: "4.9★" },
            ].map((s) => (
              <div key={s.k} className="rounded-2xl glass p-4">
                <dt className="text-[11px] uppercase tracking-wider text-muted-foreground">{s.k}</dt>
                <dd className="mt-1 text-xl font-bold tabular-nums">{s.v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Services */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 py-14">
        <h2 className="text-xl sm:text-2xl font-bold">{tr ? "Hizmetler" : "Services"}</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          {tr ? "Büyüme için gereken her şey, tek ekipten." : "Everything you need to grow, from one team."}
        </p>
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {services.map((s) => (
            <article key={s.title} className="rounded-2xl glass p-5 hover:border-primary/40 transition">
              <span className="inline-grid h-10 w-10 place-items-center rounded-xl bg-primary/10 text-primary">
                <s.icon className="h-5 w-5" />
              </span>
              <h3 className="mt-3 font-semibold text-sm">{s.title}</h3>
              <p className="mt-1.5 text-xs text-muted-foreground leading-relaxed">{s.body}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Process */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 py-14">
        <h2 className="text-xl sm:text-2xl font-bold">{tr ? "Nasıl çalışıyoruz?" : "How we work"}</h2>
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {steps.map((s) => (
            <div key={s.n} className="rounded-2xl border border-border p-5 bg-white/[0.02]">
              <span className="text-2xl font-bold text-primary/60 tabular-nums">{s.n}</span>
              <h3 className="mt-2 font-semibold text-sm">{s.t}</h3>
              <p className="mt-1 text-xs text-muted-foreground leading-relaxed">{s.b}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Packages */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 py-14">
        <h2 className="text-xl sm:text-2xl font-bold">{tr ? "Paketler" : "Packages"}</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          {tr ? "Tek seferlik kurulum + aylık yönetim. KDV hariç." : "One-off setup + monthly management. VAT excluded."}
        </p>
        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
          {packages.map((p) => (
            <div
              key={p.name}
              className={`relative rounded-2xl p-6 flex flex-col ${
                p.highlight
                  ? "border border-primary/50 bg-gradient-to-b from-primary/[0.08] to-transparent"
                  : "glass"
              }`}
            >
              {p.highlight && (
                <span className="absolute -top-2 right-4 text-[10px] font-semibold tracking-wider uppercase px-2 py-0.5 rounded-full bg-primary text-primary-foreground">
                  {tr ? "En çok tercih edilen" : "Most popular"}
                </span>
              )}
              <h3 className="font-semibold">{p.name}</h3>
              <p className="mt-3 text-3xl font-bold tabular-nums">{p.price}</p>
              <ul className="mt-4 space-y-2 text-xs flex-1">
                {p.items.map((i) => (
                  <li key={i} className="flex gap-2 text-foreground/80">
                    <Check className="h-3.5 w-3.5 text-primary shrink-0 mt-0.5" />
                    {i}
                  </li>
                ))}
              </ul>
              <Link
                to="/auth"
                className="mt-6 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-semibold border border-border hover:border-primary/50"
              >
                {tr ? "Teklif alın" : "Request a quote"}
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 pb-20">
        <div className="rounded-3xl glass-strong p-8 sm:p-12 text-center relative overflow-hidden">
          <div className="absolute inset-0 opacity-50 pointer-events-none" style={{ background: "var(--gradient-glow)" }} aria-hidden />
          <div className="relative">
            <h2 className="text-2xl sm:text-3xl font-bold">
              {tr ? "İşletmenizin dijital karnesini ücretsiz çıkaralım" : "Get your free digital scorecard"}
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm text-muted-foreground">
              {tr
                ? "5 dakikada web, SEO, yorum ve reklam durumunuzu analiz edip somut bir yol haritası paylaşıyoruz."
                : "In 5 minutes we analyse your web, SEO, reviews and ads, then share a concrete roadmap."}
            </p>
            <Link
              to="/auth"
              className="mt-6 inline-flex items-center gap-1.5 px-5 py-3 rounded-xl text-sm font-semibold bg-gradient-to-r from-primary to-chart-3 text-primary-foreground hover:opacity-90"
            >
              {tr ? "Ücretsiz analizi başlat" : "Start the free audit"} <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-border">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-8 flex flex-wrap items-center justify-between gap-3 text-xs text-muted-foreground">
          <span>© {new Date().getFullYear()} ClyWebb — {tr ? "ClyWebb ürünüdür" : "a ClyWebb product"}</span>
          <div className="flex items-center gap-4">
            <Link to="/kvkk" className="hover:text-foreground">{tr ? "KVKK & Gizlilik" : "Privacy"}</Link>
            <Link to="/" className="hover:text-foreground">ClyWebb</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
