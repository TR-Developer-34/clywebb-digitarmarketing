import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { DashboardLayout } from "@/components/dashboard-layout";
import { Badge, ScoreRing } from "@/components/ui-bits";
import { businesses, type Business } from "@/lib/mock-data";
import { useI18n, fmtMoney } from "@/lib/i18n";
import {
  ArrowLeft,
  Globe,
  Instagram,
  Star,
  Sparkles,
  Mail,
  Phone,
  MapPin,
  AlertTriangle,
  CheckCircle2,
} from "lucide-react";

export const Route = createFileRoute("/business/$id")({
  head: ({ params }) => {
    const b = businesses.find((x) => x.id === params.id);
    return {
      meta: [
        { title: `${b?.name ?? "Business"} — ClyApp` },
        { name: "description", content: b ? `AI opportunity analysis for ${b.name} in ${b.city}.` : "Business detail" },
      ],
    };
  },
  loader: ({ params }) => {
    const b = businesses.find((x) => x.id === params.id);
    if (!b) throw notFound();
    return { business: b };
  },
  notFoundComponent: () => <BusinessNotFound />,
  errorComponent: ({ error }) => <BusinessError message={error.message} />,
  component: BusinessDetail,
});

function BusinessNotFound() {
  const { t } = useI18n();
  return (
    <DashboardLayout title={t("detail.notFoundTitle")}>
      <p className="text-muted-foreground">{t("detail.notFoundBody")}</p>
    </DashboardLayout>
  );
}

function BusinessError({ message }: { message: string }) {
  const { t } = useI18n();
  return (
    <DashboardLayout title={t("detail.errorTitle")}>
      <p className="text-destructive text-sm">{message}</p>
    </DashboardLayout>
  );
}

const websiteStatusKey = {
  missing: { key: "detail.websiteMissing", tone: "destructive" as const, icon: AlertTriangle },
  outdated: { key: "detail.websiteOutdated", tone: "warning" as const, icon: AlertTriangle },
  modern: { key: "detail.websiteModern", tone: "success" as const, icon: CheckCircle2 },
};

function BusinessDetail() {
  const { business: b } = Route.useLoaderData() as { business: Business };
  const websiteStatus = websiteStatusKey[b.website];
  const StatusIcon = websiteStatus.icon;
  const { t } = useI18n();
  const websiteLabel = t(websiteStatus.key);

  return (
    <DashboardLayout
      title={b.name}
      subtitle={`${b.industry} • ${b.district}, ${b.city}`}
      actions={
        <Link
          to="/search"
          className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium hover:bg-white/5"
        >
          <ArrowLeft className="h-4 w-4" /> {t("detail.back")}
        </Link>
      }
    >
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 lg:gap-6">
        {/* LEFT: main column */}
        <div className="xl:col-span-2 space-y-4 lg:space-y-6">
          {/* Header card */}
          <div className="rounded-2xl glass p-5 lg:p-6 relative overflow-hidden">
            <div
              className="absolute -top-20 -right-20 h-60 w-60 rounded-full opacity-40 blur-3xl"
              style={{ background: "var(--gradient-primary)" }}
            />
            <div className="relative grid grid-cols-[minmax(0,1fr)_auto] gap-4 items-start">
              <div className="min-w-0">
                <div className="flex flex-wrap gap-1.5 mb-3">
                  {b.needs.map((n) => (
                    <Badge key={n} variant="primary">
                      {n}
                    </Badge>
                  ))}
                </div>
                <h2 className="text-2xl lg:text-3xl font-bold">{b.name}</h2>
                <div className="mt-2 flex flex-wrap gap-4 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1.5">
                    <MapPin className="h-4 w-4" /> {b.district}, {b.city}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Star className="h-4 w-4" /> {b.reviews} ({b.reviewCount})
                  </span>
                </div>
                <div className="mt-5 flex flex-wrap gap-2">
                  <button className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold bg-gradient-to-r from-primary to-chart-3 text-primary-foreground hover:opacity-90">
                    <Mail className="h-4 w-4" /> {t("detail.startOutreach")}
                  </button>
                  <button className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium bg-white/5 border border-border hover:bg-white/10">
                    <Phone className="h-4 w-4" /> {t("detail.addToCrm")}
                  </button>
                </div>
              </div>
              <div className="shrink-0 text-center">
                <ScoreRing score={b.score} size={96} />
                <p className="mt-2 text-[11px] uppercase tracking-wider text-muted-foreground">
                  {t("detail.opportunity")}
                </p>
              </div>
            </div>
          </div>

          {/* Channel analysis */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 lg:gap-4">
            <ChannelCard
              icon={<Globe className="h-4 w-4" />}
              title={t("ch.website")}
              metric={websiteLabel}
              tone={websiteStatus.tone}
              detail={lang === "tr" ? "Mobil skor 38 • LCP 4.8s • Yapısal veri yok" : "Mobile score 38 • Largest Contentful Paint 4.8s • No structured data"}
            />
            <ChannelCard
              icon={<Instagram className="h-4 w-4" />}
              title={t("ch.social")}
              metric={lang === "tr" ? `${b.social}/100 aktivite` : `${b.social}/100 activity`}
              tone={b.social >= 60 ? "success" : b.social >= 35 ? "warning" : "destructive"}
              detail={lang === "tr" ? "Son gönderi 11 gün önce • 1.2k takipçi • %2.3 etkileşim" : "Last post 11 days ago • 1.2k followers • 2.3% engagement"}
            />
            <ChannelCard
              icon={<Star className="h-4 w-4" />}
              title={t("ch.reviews")}
              metric={lang === "tr" ? `${b.reviews} ★ ortalama` : `${b.reviews} ★ avg`}
              tone={b.reviews >= 4.3 ? "success" : "warning"}
              detail={lang === "tr" ? `${b.reviewCount} yorum • Son 30 günde 3 yanıtsız • Duygu +0.62` : `${b.reviewCount} reviews • 3 unanswered in last 30d • Sentiment +0.62`}
            />
          </div>

          {/* AI Recommendations */}
          <div className="rounded-2xl glass p-5 lg:p-6">
            <div className="flex items-center gap-2 mb-1">
              <Sparkles className="h-4 w-4 text-primary" />
              <h3 className="font-semibold">{t("detail.aiTitle")}</h3>
            </div>
            <p className="text-xs text-muted-foreground mb-4">{t("detail.aiSub")}</p>
            <div className="space-y-3">
              {[
                {
                  title: "Lead with a modern website rebuild",
                  body: "Their current site lacks mobile optimization and conversion tracking. Showcase a Lighthouse before/after.",
                  uplift: "+38% close rate",
                },
                {
                  title: "Bundle local SEO + Google Business",
                  body: `Top 3 competitors in ${b.district} outrank them on 14 of 20 priority keywords.`,
                  uplift: "+€2,400 MRR",
                },
                {
                  title: "Automate review responses",
                  body: "3 unanswered 3★ reviews in the last 30 days. Position AI auto-reply as a quick win.",
                  uplift: "Fast yes",
                },
              ].map((r) => (
                <div
                  key={r.title}
                  className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3 p-4 rounded-xl bg-white/[0.03] border border-border hover:border-primary/30 transition"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold">{r.title}</p>
                    <p className="text-xs text-muted-foreground mt-1">{r.body}</p>
                  </div>
                  <Badge variant="primary">{r.uplift}</Badge>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* RIGHT: side column */}
        <div className="space-y-4 lg:space-y-6">
          <div className="rounded-2xl glass p-5">
            <h3 className="font-semibold mb-3">{t("detail.scoreBreakdown")}</h3>
            <div className="space-y-3">
              {[
                { label: "Website quality", value: b.website === "modern" ? 80 : b.website === "outdated" ? 45 : 20 },
                { label: "Social signal", value: b.social },
                { label: "Review health", value: Math.round((b.reviews / 5) * 100) },
                { label: "Competitor gap", value: 100 - b.score + 30 },
                { label: "Budget fit", value: 72 },
              ].map((m) => (
                <div key={m.label}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-muted-foreground">{m.label}</span>
                    <span className="font-semibold tabular-nums">{Math.min(100, m.value)}</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-white/[0.06] overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-primary to-chart-3"
                      style={{ width: `${Math.min(100, m.value)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl glass p-5">
            <h3 className="font-semibold mb-3">{t("detail.contact")}</h3>
            <div className="space-y-2.5 text-sm">
              <Row icon={<Mail className="h-4 w-4" />} text={`info@${b.name.toLowerCase().replace(/\s+/g, "")}.com.tr`} />
              <Row icon={<Phone className="h-4 w-4" />} text="+90 555 014 22 87" />
              <Row icon={<Globe className="h-4 w-4" />} text={`${b.name.toLowerCase().replace(/\s+/g, "")}.com.tr`} />
              <Row icon={<MapPin className="h-4 w-4" />} text={`${b.district}, ${b.city}, Türkiye`} />
            </div>
          </div>

          <div className="rounded-2xl glass p-5 relative overflow-hidden">
            <div
              className="absolute inset-0 opacity-40"
              style={{ background: "var(--gradient-glow)" }}
            />
            <div className="relative flex items-center gap-3">
              <StatusIcon className="h-5 w-5 text-primary shrink-0" />
              <div className="text-sm">
                {t("detail.deal")}{" "}
                <span className="font-semibold tabular-nums">
                  {fmtMoney(b.revenuePotential)}
                </span>{" "}
                {t("detail.window")}
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

function ChannelCard({
  icon,
  title,
  metric,
  detail,
  tone,
}: {
  icon: React.ReactNode;
  title: string;
  metric: string;
  detail: string;
  tone: "success" | "warning" | "destructive";
}) {
  const toneClass = {
    success: "text-[color:var(--success)]",
    warning: "text-[color:var(--warning)]",
    destructive: "text-destructive",
  }[tone];
  return (
    <div className="rounded-2xl glass p-4 lg:p-5">
      <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-muted-foreground">
        <span className="h-7 w-7 rounded-lg bg-primary/15 text-primary grid place-items-center">
          {icon}
        </span>
        {title}
      </div>
      <p className={`mt-3 font-semibold capitalize ${toneClass}`}>{metric}</p>
      <p className="mt-2 text-xs text-muted-foreground leading-relaxed">{detail}</p>
    </div>
  );
}

function Row({ icon, text }: { icon: React.ReactNode; text: string }) {
  return (
    <div className="flex items-center gap-2 text-muted-foreground">
      <span className="text-primary">{icon}</span>
      <span className="truncate">{text}</span>
    </div>
  );
}
