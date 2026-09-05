import { cn } from "@/lib/utils";
import { useI18n } from "@/lib/i18n";
import type { ReactNode } from "react";
import { Info } from "lucide-react";
import { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider } from "@/components/ui/tooltip";

export function StatCard({
  label,
  value,
  delta,
  icon,
  accent = false,
}: {
  label: string;
  value: string;
  delta?: string;
  icon?: ReactNode;
  accent?: boolean;
}) {
  const positive = delta?.trim().startsWith("+");
  const { t } = useI18n();
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-2xl p-5 glass transition-all hover:border-primary/40",
        accent && "border-primary/30"
      )}
    >
      {accent && (
        <div
          className="absolute inset-0 opacity-50 pointer-events-none"
          style={{ background: "var(--gradient-glow)" }}
        />
      )}
      <div className="relative flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider truncate">
            {label}
          </p>
          <p className="mt-2 text-2xl lg:text-3xl font-bold tracking-tight">{value}</p>
          {delta && (
            <p
              className={cn(
                "mt-1.5 text-xs font-medium",
                positive ? "text-[color:var(--success)]" : "text-destructive"
              )}
            >
              {delta} {t("vsLastMonth")}
            </p>
          )}
        </div>
        {icon && (
          <div className="shrink-0 h-10 w-10 rounded-xl bg-primary/15 text-primary grid place-items-center">
            {icon}
          </div>
        )}
      </div>
    </div>
  );
}

export function ScoreRing({ score, size = 64 }: { score: number; size?: number }) {
  const r = (size - 8) / 2;
  const c = 2 * Math.PI * r;
  const offset = c - (score / 100) * c;
  const color =
    score >= 80 ? "var(--color-primary)" : score >= 60 ? "var(--color-warning)" : "var(--color-destructive)";
  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} stroke="oklch(1 0 0 / 0.08)" strokeWidth={6} fill="none" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={color}
          strokeWidth={6}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset 600ms ease" }}
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-sm font-bold">{score}</div>
    </div>
  );
}

export function Badge({
  children,
  variant = "default",
}: {
  children: ReactNode;
  variant?: "default" | "primary" | "success" | "warning" | "muted";
}) {
  const map: Record<string, string> = {
    default: "bg-white/5 text-foreground border border-border",
    primary: "bg-primary/15 text-primary border border-primary/30",
    success: "bg-[color:var(--success)]/15 text-[color:var(--success)] border border-[color:var(--success)]/30",
    warning: "bg-[color:var(--warning)]/15 text-[color:var(--warning)] border border-[color:var(--warning)]/30",
    muted: "bg-muted text-muted-foreground border border-border",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium",
        map[variant]
      )}
    >
      {children}
    </span>
  );
}

/** Fiyat/özellik satırı — üzerine gelince açıklayıcı tooltip gösterir */
export function FeatureRow({
  label,
  ok,
  tooltipKey,
}: {
  label: string;
  ok: boolean;
  tooltipKey?: string;
}) {
  const { t } = useI18n();
  const hasTip = !!tooltipKey && tooltipKey in (t as unknown as Record<string, string>) ? true : !!tooltipKey;
  return (
    <li className="flex gap-2 items-start">
      <span
        className={cn(
          "mt-0.5 h-3.5 w-3.5 shrink-0 rounded-full grid place-items-center text-[10px] font-bold",
          ok ? "bg-primary/15 text-primary" : "bg-muted text-muted-foreground"
        )}
      >
        {ok ? "✓" : "–"}
      </span>
      <span className={cn("flex-1", ok ? "text-foreground/80" : "text-muted-foreground line-through decoration-muted-foreground/40")}>
        {label}
      </span>
      {hasTip && (
        <TooltipProvider delayDuration={150}>
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                type="button"
                aria-label={t("a11y.info")}
                className="mt-0.5 text-muted-foreground/60 hover:text-foreground transition"
              >
                <Info className="h-3.5 w-3.5" />
              </button>
            </TooltipTrigger>
            <TooltipContent side="left" className="max-w-[220px] leading-relaxed">
              {t(tooltipKey!)}
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      )}
    </li>
  );
}
