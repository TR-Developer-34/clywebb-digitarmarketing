import { Crown } from "lucide-react";
import type { Tier } from "@/lib/tier";
import { tierLabel } from "@/lib/tier";
import { cn } from "@/lib/utils";

export function TierBadge({
  tier,
  size = "sm",
  showLabel = true,
}: {
  tier: Tier;
  size?: "sm" | "md" | "lg";
  showLabel?: boolean;
}) {
  const sizes = {
    sm: { badge: "h-6 px-2 text-[10px]", icon: "h-3 w-3" },
    md: { badge: "h-8 px-3 text-xs", icon: "h-4 w-4" },
    lg: { badge: "h-10 px-4 text-sm", icon: "h-5 w-5" },
  }[size];

  if (tier === "free") {
    return (
      <span
        className={cn(
          "inline-flex items-center gap-1 rounded-full font-semibold border",
          "border-border bg-white/10 text-foreground",
          sizes.badge
        )}
        title="Free"
      >
        <span className="h-2 w-2 rounded-full bg-muted-foreground/60" />
        {showLabel && <span>Free</span>}
      </span>
    );
  }

  if (tier === "pro") {
    return (
      <span
        className={cn(
          "inline-flex items-center gap-1 rounded-full font-semibold",
          "bg-white text-neutral-900 border border-neutral-300 shadow-sm",
          sizes.badge
        )}
        title="Pro"
      >
        <Crown className={cn(sizes.icon, "text-neutral-700")} fill="none" strokeWidth={2} />
        {showLabel && <span>Pro</span>}
      </span>
    );
  }

  // proPlus — sarı taç, parlayan renkli rozet
  return (
    <span
      className={cn(
        "relative inline-flex items-center gap-1 rounded-full font-bold",
        "text-white overflow-hidden",
        sizes.badge
      )}
      style={{
        background:
          "linear-gradient(120deg,#f59e0b,#ec4899,#8b5cf6,#3b82f6,#10b981)",
        backgroundSize: "300% 300%",
        animation: "clyShine 4s linear infinite",
        boxShadow:
          "0 0 12px rgba(236,72,153,0.55), 0 0 24px rgba(139,92,246,0.35)",
      }}
      title="Pro Plus"
    >
      <Crown
        className={cn(sizes.icon, "drop-shadow-[0_0_3px_rgba(255,215,0,0.9)]")}
        style={{ color: "#facc15" }}
        fill="#facc15"
      />
      {showLabel && <span className="drop-shadow-[0_1px_2px_rgba(0,0,0,0.4)]">{tierLabel("proPlus")}</span>}
    </span>
  );
}
