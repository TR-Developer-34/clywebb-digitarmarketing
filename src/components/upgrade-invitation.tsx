import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth";
import { useTier } from "@/lib/tier";
import { useI18n } from "@/lib/i18n";
import { nextUpgrade } from "@/lib/upgrade";

export function UpgradeInvitation({ compact = false }: { compact?: boolean }) {
  const { isModerator, loading } = useAuth();
  const { tier, tierLoading } = useTier();
  const { lang } = useI18n();
  const target = nextUpgrade(tier, isModerator);
  if (loading || tierLoading || !target) return null;
  const pro = target === "pro";
  const name = pro ? "Pro" : "Pro Plus";
  const label = lang === "tr" ? `${name}’a geç` : `Upgrade to ${name}`;
  const benefit = lang === "tr"
    ? pro ? "100 aylık tarama · 2 km radar" : "250 aylık tarama · 5 km radar · CSV/Excel"
    : pro ? "100 monthly scans · 2 km radar" : "250 monthly scans · 5 km radar · CSV/Excel";
  if (compact) return <Button asChild size="sm"><Link to="/plans/$tier" params={{ tier: target }}>{label}<ArrowUpRight /></Link></Button>;
  return (
    <section className="mx-3 my-4 border-t border-border pt-4" aria-label={lang === "tr" ? "Paket yükseltme" : "Plan upgrade"}>
      <p className="text-sm font-semibold">{lang === "tr" ? "Daha fazla işletmeye ulaş" : "Reach more businesses"}</p>
      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{benefit}</p>
      <Button asChild className="mt-3 w-full"><Link to="/plans/$tier" params={{ tier: target }}>{label}<ArrowUpRight /></Link></Button>
    </section>
  );
}