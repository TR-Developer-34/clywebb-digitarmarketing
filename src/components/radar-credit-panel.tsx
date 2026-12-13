import { Link } from "@tanstack/react-router";
import { Coins, RefreshCw } from "lucide-react";
import { useRadarCredits } from "@/lib/radar-credits";
import { useI18n } from "@/lib/i18n";

export function RadarCreditPanel() {
  const { data, isPending, isError, refetch, isFetching } = useRadarCredits();
  const { lang } = useI18n();
  const tr = lang === "tr";
  const text = (a: string, b: string) => tr ? a : b;
  return <section aria-label={text("Radar kredilerim", "My radar credits")} className="rounded-2xl border border-border bg-card p-5">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h2 className="flex items-center gap-2 font-semibold"><Coins className="h-5 w-5 text-primary" />{text("Radar kredilerim", "My radar credits")}</h2>
      <div className="flex items-center gap-3">
        <button type="button" aria-label={text("Kredi bakiyesini yenile", "Refresh credit balance")} onClick={() => void refetch()} disabled={isFetching} className="rounded-lg p-2 text-muted-foreground disabled:opacity-50"><RefreshCw className={`h-4 w-4 ${isFetching ? "animate-spin" : ""}`} /></button>
        <Link to="/store" className="text-sm font-semibold text-primary">{text("Ek kredi al", "Buy extra credits")}</Link>
      </div>
    </div>
    {isError ? <p role="alert" className="mt-4 text-sm text-destructive">{text("Bakiye yüklenemedi. Yenile düğmesiyle tekrar deneyin.", "Balance could not load. Try Refresh.")}</p> :
      isPending || !data ? <p role="status" className="mt-4 text-sm text-muted-foreground">{text("Krediler yükleniyor…", "Loading credits…")}</p> : <>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {[
            [text("Aylık paket hakkı", "Monthly plan allowance"), data.unlimited ? text("Sınırsız", "Unlimited") : `${data.packageRemaining} / ${data.limit}`],
            [text("Satın alınan ek kredi", "Purchased extra credits"), String(data.addonRemaining)],
            [text("Toplam kalan işletme", "Total remaining businesses"), data.unlimited ? text("Sınırsız", "Unlimited") : String(data.remaining)],
          ].map(([label, value]) => <div key={label} className="rounded-xl bg-muted/40 p-4"><p className="text-xs text-muted-foreground">{label}</p><p className="mt-1 text-2xl font-semibold tabular-nums">{value}</p></div>)}
        </div>
        <p className="mt-3 text-xs leading-relaxed text-muted-foreground">{data.unlimited ? text("Yetkili hesabınız kredi harcamadan sınırsız kullanır.", "Staff accounts have unlimited use without spending credits.") : text("Her yeni işletme 1 kredi kullanır. Önce aylık paket hakkınız, sonra ek krediniz kullanılır. Aynı işletme tekrar ücretlendirilmez; başarısız taramada kredi harcanmaz. Aylık haklar her takvim ayında yenilenir; satın alınan ek krediler silinmez.", "Each new business uses 1 credit. Monthly allowance is used first, then purchased credits. The same business is not charged twice; failed scans cost nothing. Monthly allowances reset each calendar month; purchased credits do not expire.")}</p>
        {data.history.length > 0 && <div className="mt-4 border-t border-border pt-3"><p className="mb-2 text-xs font-semibold">{text("Son kredi kullanımları", "Recent credit usage")}</p><ul className="space-y-2">{data.history.map(item => <li key={item.place_id} className="flex justify-between gap-3 text-xs text-muted-foreground"><span>{text("1 işletme", "1 business")} · {item.source === "package" ? text("Aylık paket", "Monthly plan") : text("Ek kredi", "Extra credit")}</span><time dateTime={item.created_at}>{new Date(item.created_at).toLocaleDateString(tr ? "tr-TR" : "en-GB")}</time></li>)}</ul></div>}
      </>}
  </section>;
}