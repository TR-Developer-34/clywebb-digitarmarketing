import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Gauge } from "lucide-react";
import { getDiscoverStatus } from "@/lib/tier.functions";
import { useAuth } from "@/lib/auth";
import { useTier, TIER_QUOTAS } from "@/lib/tier";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { useRadarCredits } from "@/lib/radar-credits";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

function Ring({ pct, tone }: { pct: number; tone: string }) {
  const r = 8;
  const c = 2 * Math.PI * r;
  return (
    <svg viewBox="0 0 20 20" className="h-4 w-4 -rotate-90">
      <circle cx="10" cy="10" r={r} fill="none" strokeWidth="3" className="stroke-current opacity-20" />
      <circle
        cx="10"
        cy="10"
        r={r}
        fill="none"
        strokeWidth="3"
        strokeLinecap="round"
        className={cn("stroke-current transition-all", tone)}
        strokeDasharray={`${(pct / 100) * c} ${c}`}
      />
    </svg>
  );
}

/** Paket haklarının ne kadarının kaldığını gösteren sade gösterge. */
export function UsageMeter({ variant = "pill" }: { variant?: "pill" | "block" }) {
  const { t } = useI18n();
  const { user } = useAuth();
  const { tier } = useTier();
  const quotas = TIER_QUOTAS[tier];
  const { data: radarCredits } = useRadarCredits();

  const fetchDiscover = useServerFn(getDiscoverStatus);
  const { data } = useQuery({
    queryKey: ["discover-status", user?.id ?? "anon", tier],
    queryFn: () => fetchDiscover(),
    enabled: Boolean(user),
    staleTime: 60_000,
    refetchInterval: 60_000,
  });

  if (!user) return null;

  const limit = data?.limit ?? quotas.discoverMonthlyViews;
  const used = data?.used ?? 0;
  const remaining = Math.max(0, limit - used);
  const pct = limit > 0 ? Math.round((remaining / limit) * 100) : 0;

  const tone =
    limit === 0
      ? "text-muted-foreground"
      : pct <= 15
        ? "text-destructive"
        : pct <= 40
          ? "text-chart-3"
          : "text-primary";

  const label = limit === 0 ? t("usage.locked") : `${remaining}/${limit}`;

  const detail = (
    <div className="space-y-1.5 text-xs">
      <p className="font-semibold">{t("usage.title")}</p>
      <p className="flex justify-between gap-6">
        <span className="text-muted-foreground">{t("ov.discover")}</span>
        <span className="tabular-nums font-medium">
          {limit === 0 ? t("ov.noDiscover") : `${remaining} ${t("ov.remaining")}`}
        </span>
      </p>
      <p className="flex justify-between gap-6">
        <span className="text-muted-foreground">{t("ov.scans")}</span>
        <span className="tabular-nums font-medium">
          {radarCredits?.unlimited ? t("ov.unlimited") : radarCredits ? `${radarCredits.remaining} ${t("ov.remaining")}` : "—"}
        </span>
      </p>
      <p className="flex justify-between gap-6">
        <span className="text-muted-foreground">{t("ov.radar")}</span>
        <span className="tabular-nums font-medium">{quotas.radarRadiusM / 1000} km</span>
      </p>
      <p className="pt-1 text-[11px] text-muted-foreground">{t("usage.hint")}</p>
    </div>
  );

  if (variant === "block") {
    return (
      <Link
        to="/profile"
        className="mx-3 mb-2 flex items-center gap-2.5 rounded-xl border border-border bg-white/[0.03] px-3 py-2.5 hover:border-primary/40 transition"
      >
        <span className={tone}>
          <Ring pct={pct} tone="" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[10px] uppercase tracking-wider text-muted-foreground">
            {t("usage.title")}
          </span>
          <span className="block text-xs font-semibold tabular-nums">
            {label}{" "}
            {limit > 0 && (
              <span className="font-normal text-muted-foreground">{t("ov.remaining")}</span>
            )}
          </span>
        </span>
      </Link>
    );
  }

  return (
    <TooltipProvider delayDuration={150}>
      <Tooltip>
        <TooltipTrigger asChild>
          <Link
            to="/profile"
            aria-label={t("usage.title")}
            className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-border bg-white/[0.03] px-2 py-1.5 text-[11px] font-semibold text-muted-foreground hover:text-foreground hover:border-primary/40 transition"
          >
            <span className={tone}>
              <Ring pct={pct} tone="" />
            </span>
            {limit === 0 ? (
              <Gauge className="h-3.5 w-3.5" />
            ) : (
              <span className="tabular-nums">{label}</span>
            )}
          </Link>
        </TooltipTrigger>
        <TooltipContent side="bottom">{detail}</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
