import { useUiCopy } from "@/lib/ui-copy";
import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { CreditCard, Loader2, CheckCircle2, AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import {
  startCheckout,
  capturePaypal,
  getPaymentOptions,
  getLatestOrder,
} from "@/lib/payments.functions";
import { useTier, type Tier } from "@/lib/tier";
import { useGuardWait } from "@/lib/use-guard-wait";
import { useI18n } from "@/lib/i18n";

type PaidTier = "pro" | "proPlus";

/**
 * Plan detay sayfasındaki gerçek ödeme akışı:
 * kart (PayTR) veya PayPal ile ödeme, dönüşte paketin otomatik yükseltilmesi.
 */
export function PlanCheckout({ planTier, planName }: { planTier: Tier; planName: string }) {
  const copy = useUiCopy();
  const { lang } = useI18n();
  const TR = lang === "tr";
  const { refreshTier } = useTier();
  const qc = useQueryClient();
  const guardWait = useGuardWait();

  const start = useServerFn(startCheckout);
  const capture = useServerFn(capturePaypal);
  const options = useServerFn(getPaymentOptions);
  const latestOrder = useServerFn(getLatestOrder);

  const [busy, setBusy] = useState<"paytr" | "paypal" | "iyzico" | "verify" | null>(null);
  const [available, setAvailable] = useState<{ paytr: boolean; paypal: boolean; iyzico: boolean } | null>(null);

  useEffect(() => {
    let alive = true;
    void options()
      .then((o) => alive && setAvailable(o))
      .catch(() => alive && setAvailable({ paytr: false, paypal: false, iyzico: false }));
    return () => {
      alive = false;
    };
  }, [options]);

  const afterUpgrade = async () => {
    await refreshTier();
    await qc.invalidateQueries({ queryKey: ["discover-status"] });
    await qc.invalidateQueries({ queryKey: ["my-tier"] });
  };

  // Ödeme sağlayıcısından dönüş
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const clean = () =>
      window.history.replaceState({}, "", window.location.pathname);

    const paypalToken = params.get("token");
    if (params.get("paypal") === "return" && paypalToken) {
      setBusy("verify");
      void capture({ data: { orderId: paypalToken } })
        .then(async (res) => {
          if (res.ok) {
            toast.success(TR ? "Ödeme alındı, paketiniz güncellendi." : "Payment received, your plan is updated.");
            await afterUpgrade();
          } else {
            toast.error(TR ? "Ödeme doğrulanamadı." : "Payment could not be verified.");
          }
        })
        .catch(() => toast.error(TR ? "Ödeme doğrulanamadı." : "Payment could not be verified."))
        .finally(() => {
          setBusy(null);
          clean();
        });
      return;
    }

    if (params.get("payment") === "success") {
      setBusy("verify");
      let tries = 0;
      const poll = async () => {
        tries += 1;
        const order = await latestOrder().catch(() => null);
        if (order?.status === "paid") {
          toast.success(TR ? "Ödeme alındı, paketiniz güncellendi." : "Payment received, your plan is updated.");
          await afterUpgrade();
          setBusy(null);
          clean();
          return;
        }
        if (tries >= 10) {
          toast.message(
            TR
              ? "Ödemeniz işleniyor. Onaylandığında paketiniz otomatik yükselecek."
              : "Your payment is being processed. Your plan upgrades automatically once confirmed.",
          );
          setBusy(null);
          clean();
          return;
        }
        setTimeout(() => void poll(), 2000);
      };
      void poll();
    } else if (params.get("payment") === "pending") {
      toast.message(
        TR
          ? "Ödeme onaylanmadı. Yükseltme talebiniz 'Bekliyor' durumunda, yönetici onayından sonra paketiniz açılacak."
          : "Payment not confirmed. Your upgrade is 'Pending' and will be activated after admin approval.",
      );
      clean();
    } else if (params.get("payment") === "fail") {
      toast.error(TR ? copy("Ödeme tamamlanamadı.") : "Payment was not completed.");
      clean();
    } else if (params.get("payment") === "cancel") {
      toast.message(TR ? "Ödeme iptal edildi." : "Payment cancelled.");
      clean();
    }
    // yalnızca ilk yüklemede
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (planTier === "free") return null;
  const tier = planTier as PaidTier;

  const go = async (provider: "paytr" | "paypal" | "iyzico") => {
    setBusy(provider);
    try {
      const res = await start({
        data: { tier, provider, origin: window.location.origin },
      });
      if ("url" in res) {
        // Ödeme sayfaları çerçeve içinde açılmaz; üst pencerede ya da yeni sekmede aç.
        try {
          if (window.top && window.top !== window.self) {
            const w = window.open(res.url, "_blank", "noopener");
            if (!w) window.top.location.href = res.url;
          } else {
            window.location.href = res.url;
          }
        } catch {
          window.open(res.url, "_blank", "noopener");
        }
        return;
      }
      toast.error(
        TR
          ? "Ödeme başlatılamadı. Lütfen daha sonra tekrar deneyin."
          : "Could not start the payment. Please try again later.",
      );
    } catch (error) {
      guardWait.handleError(error);
      toast.error(error instanceof Error ? error.message : copy("Ödeme başlatılamadı."));
    } finally {
      setBusy(null);
    }
  };

  const noProvider = available && !available.paytr && !available.paypal && !available.iyzico;

  if (busy === "verify") {
    return (
      <span className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold bg-primary/15 text-primary">
        <Loader2 className="h-4 w-4 animate-spin" />
        {TR ? "Ödeme doğrulanıyor…" : "Verifying payment…"}
      </span>
    );
  }

  if (noProvider) {
    return (
      <div className="flex items-start gap-2 rounded-lg border border-border bg-white/[0.03] px-4 py-3 text-xs text-muted-foreground max-w-md">
        <AlertTriangle className="h-4 w-4 shrink-0 text-chart-3" />
        <span>
          {TR
            ? "Ödeme altyapısı henüz etkin değil. Kart ve PayPal ödemeleri, sağlayıcı bilgileri tanımlandığı anda bu sayfadan yapılabilecek."
            : "Payments are not activated yet. Card and PayPal checkout appear here as soon as the provider details are set."}
        </span>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap gap-3">
      {guardWait.remaining > 0 && <p role="status" className="w-full text-sm text-warning">{copy("Lütfen {n} saniye ara verin; ödeme başlatma geçici olarak durduruldu.").replace("{n}", String(guardWait.remaining))}</p>}
      {(available?.iyzico ?? true) && (
        <button
          type="button"
          onClick={() => void go("iyzico")}
          disabled={busy !== null || guardWait.remaining > 0}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold bg-gradient-to-r from-primary to-chart-3 text-primary-foreground hover:opacity-90 transition disabled:opacity-60"
        >
          {busy === "iyzico" ? <Loader2 className="h-4 w-4 animate-spin" /> : <CreditCard className="h-4 w-4" />}
          {TR ? `Banka / kredi kartı (iyzico) — ${planName}` : `Card via iyzico — ${planName}`}
        </button>
      )}
      {(available?.paytr ?? false) && (
        <button
          type="button"
          onClick={() => void go("paytr")}
          disabled={busy !== null || guardWait.remaining > 0}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold bg-gradient-to-r from-primary to-chart-3 text-primary-foreground hover:opacity-90 transition disabled:opacity-60"
        >
          {busy === "paytr" ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <CreditCard className="h-4 w-4" />
          )}
          {TR ? `Banka kartı ile ${planName} al` : `Pay by card — ${planName}`}
        </button>
      )}
      {(available?.paypal ?? false) && (
        <button
          type="button"
          onClick={() => void go("paypal")}
          disabled={busy !== null || guardWait.remaining > 0}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold border border-border bg-white/[0.04] hover:bg-white/[0.08] transition disabled:opacity-60"
        >
          {busy === "paypal" ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <CheckCircle2 className="h-4 w-4" />
          )}
          PayPal
        </button>
      )}
    </div>
  );
}
