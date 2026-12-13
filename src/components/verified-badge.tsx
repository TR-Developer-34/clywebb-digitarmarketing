import { BadgeCheck } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export function VerifiedBadge({
  verified,
  compact = false,
  className,
}: {
  verified: boolean;
  compact?: boolean;
  className?: string;
}) {
  const { lang } = useI18n();
  if (!verified) return null;
  const label = lang === "tr" ? "Doğrulanmış hesap" : "Verified account";
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border border-primary/30 bg-primary/10 font-semibold text-primary",
        compact ? "p-1" : "px-2.5 py-1 text-[11px]",
        className,
      )}
      title={label}
      aria-label={label}
    >
      <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
      {!compact && label}
    </span>
  );
}
