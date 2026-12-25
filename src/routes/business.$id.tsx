import { useUiCopy } from "@/lib/ui-copy";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { DashboardLayout } from "@/components/dashboard-layout";
import { Badge, ScoreRing } from "@/components/ui-bits";
import type { Business } from "@/lib/mock-data";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getBusinessDetail } from "@/lib/business-read.functions";
import { useI18n, fmtMoney, tIndustry, tCity } from "@/lib/i18n";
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
    const url = `https://clywebb-digitarmarketing.lovable.app/business/${params.id}`;
    const desc = "ClyWebb işletme detayı: yapay zekâ destekli fırsat analizi, dijital ihtiyaçlar ve rekabet skoru.";
    return {
      links: [{ rel: "canonical", href: url }],
      meta: [
        { title: "İşletme — ClyWebb" },
        { name: "description", content: desc },
        { property: "og:title", content: "İşletme — ClyWebb" },
        { property: "og:description", content: desc },
        { property: "og:url", content: url },
        { property: "og:type", content: "article" },
        { name: "twitter:card", content: "summary" },
      ],
    };
  },
  notFoundComponent: () => <BusinessNotFound />,
  errorComponent: ({ error }) => <BusinessError message={error instanceof Error ? error.message : String(error)} />,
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
  const copy = useUiCopy();
  const { id } = Route.useParams();
  const { user, isModerator, loading } = useAuth();
  const fetchDetail = useServerFn(getBusinessDetail);
  const { data, isPending, error } = useQuery({
    queryKey: ["business-detail", id, user?.id ?? "anon", isModerator],
    queryFn: () => fetchDetail({ data: { id } }),
    enabled: !loading,
    staleTime: 0,
  });
  if (loading || isPending) return <DashboardLayout title={copy("İşletme")}><p className="text-sm text-muted-foreground">{copy("Yükleniyor…")}</p></DashboardLayout>;
  if (error) return <BusinessError message={copy("İşletme bilgileri yüklenemedi.")} />;
  if (!data) return <BusinessNotFound />;
  return <BusinessDetailView b={data} />;
}

function BusinessDetailView({ b }: { b: Business }) {
  const websiteStatus = websiteStatusKey[b.website];
  const StatusIcon = websiteStatus.icon;
  const { t, lang } = useI18n();
  const websiteLabel = t(websiteStatus.key);




  return (
    <DashboardLayout
      title={b.name}
      subtitle={`${tIndustry(t, b.industry)} • ${b.district}, ${tCity(t, b.city)}`}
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
                    <MapPin className="h-4 w-4" /> {b.district}, {tCity(t, b.city)}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Star className="h-4 w-4" /> {b.reviews} ({b.reviewCount})
                  </span>
                </div>
                <div className="mt-5 flex flex-wrap gap-2">
                  <a
                    href={mailtoFor(b, lang)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold bg-gradient-to-r from-primary to-chart-3 text-primary-foreground hover:opacity-90"
                  >
                    <Mail className="h-4 w-4" /> {t("detail.startOutreach")}
                  </a>
                  {b.phone && (
                    <a
                      href={`tel:${b.phone.replace(/\s/g, "")}`}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium bg-white/5 border border-border hover:bg-white/10"
                    >
                      <Phone className="h-4 w-4" /> {b.phone}
                    </a>
                  )}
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
              detail={t("detail.websiteDetail")}
            />
            <ChannelCard
              icon={<Instagram className="h-4 w-4" />}
              title={t("ch.social")}
              metric={`${b.social}${t("detail.socialMetricSuffix")}`}
              tone={b.social >= 60 ? "success" : b.social >= 35 ? "warning" : "destructive"}
              detail={t("detail.socialDetail")}
            />
            <ChannelCard
              icon={<Star className="h-4 w-4" />}
              title={t("ch.reviews")}
              metric={`${b.reviews} ${t("detail.reviewsMetricSuffix")}`}
              tone={b.reviews >= 4.3 ? "success" : "warning"}
              detail={`${b.reviewCount} ${t("detail.reviewsDetailSuffix")}`}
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
                { title: t("rec.r1.title"), body: t("rec.r1.body"), uplift: t("rec.r1.uplift") },
                { title: t("rec.r2.title"), body: t("rec.r2.body"), uplift: t("rec.r2.uplift") },
                { title: t("rec.r3.title"), body: t("rec.r3.body"), uplift: t("rec.r3.uplift") },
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
                { label: t("sb.website"), value: b.website === "modern" ? 80 : b.website === "outdated" ? 45 : 20 },
                { label: t("sb.social"), value: b.social },
                { label: t("sb.reviews"), value: Math.round((b.reviews / 5) * 100) },
                { label: t("sb.gap"), value: 100 - b.score + 30 },
                { label: t("sb.budget"), value: 72 },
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
              <Row icon={<MapPin className="h-4 w-4" />} text={`${b.district}, ${tCity(t, b.city)}, Türkiye`} />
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

/** İşletmenin e-posta adresine hazır bir tanıtım maili açar. */
function mailtoFor(b: Business, lang: "tr" | "en") {
  const to = b.email ?? `info@${b.name.toLowerCase().replace(/[^a-z0-9]+/g, "")}.com.tr`;
  const subject =
    lang === "tr"
      ? `${b.name} için dijital büyüme önerisi`
      : `Digital growth proposal for ${b.name}`;
  const body =
    lang === "tr"
      ? `Merhaba ${b.name} ekibi,\n\nİşletmenizi ClyWebb radarında inceledik. Web sitesi, yerel SEO ve reklam tarafında hızlı kazanç sağlayacak birkaç fırsat tespit ettik.\n\nKısa bir görüşme için uygun olduğunuz bir zaman paylaşabilir misiniz?\n\nSevgiler,\nClyWebb`
      : `Hello ${b.name} team,\n\nWe reviewed your business on the ClyWebb radar and spotted a few quick wins across your website, local SEO and ads.\n\nWould you be open to a short call this week?\n\nBest,\nClyWebb`;
  return `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
