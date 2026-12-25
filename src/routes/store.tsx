import { useUiCopy } from "@/lib/ui-copy";
import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Compass, Radar, Building2, Loader2, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { DashboardLayout } from "@/components/dashboard-layout";
import { useAuth } from "@/lib/auth";
import { ADDON_PACKS, type AddonKind } from "@/lib/addons";
import { startAddonCheckout, getMyCredits, getPaymentOptions } from "@/lib/payments.functions";

export const Route = createFileRoute("/store")({
  head: () => ({
    links: [{ rel: "canonical", href: "https://clywebb-digitarmarketing.lovable.app/store" }],
    meta: [
      { property: "og:url", content: "https://clywebb-digitarmarketing.lovable.app/store" },
      { title: "Ek Hak Satın Al — ClyWebb" },
      { name: "description", content: "Serbest gezinme, ek tarama ve işletme görüntüleme haklarını paketinize ek olarak satın alın." },
      { property: "og:title", content: "Ek Hak Satın Al — ClyWebb" },
      { property: "og:description", content: "Paketinize ek serbest gezinme, tarama ve işletme görüntüleme hakları." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: StorePage,
});

const KINDS: Record<AddonKind, { title: string; desc: string; unit: string; icon: typeof Compass }> = {
  roam: { title: "Serbest gezinme hakkı", desc: "Harita üzerinde serbestçe gezip işletme detayı açma hakkı. Free pakette de kullanılabilir.", unit: "hak", icon: Compass },
  scan: { title: "Ek işletme tarama kredisi", desc: "Her yeni işletme 1 kredi kullanır. Aylık paket hakkınızdan sonra kullanılır ve ay sonunda silinmez.", unit: "işletme", icon: Radar },
  view: { title: "Ek işletme görüntüleme", desc: "Paket sınırının üzerinde daha fazla işletme detayını görüntüleyin.", unit: "işletme", icon: Building2 },
};

function StorePage() {
  const copy = useUiCopy();
  const { user } = useAuth();
  const start = useServerFn(startAddonCheckout);
  const credits = useServerFn(getMyCredits);
  const options = useServerFn(getPaymentOptions);
  const [bal, setBal] = useState<{ roam: number; scan: number; view: number } | null>(null);
  const [ready, setReady] = useState<boolean | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  useEffect(() => {
    void options().then((o) => setReady(o.iyzico)).catch(() => setReady(false));
    const q = new URLSearchParams(window.location.search).get("payment");
    if (q === "success") toast.success(copy("Ödeme alındı, haklarınız hesabınıza yüklendi."));
    else if (q === "fail") toast.error(copy("Ödeme tamamlanamadı."));
    else if (q === "pending") toast.message(copy("Ödeme onay bekliyor."));
    if (q) window.history.replaceState({}, "", "/store");
  }, [options]);

  useEffect(() => {
    if (user) void credits().then(setBal).catch(() => {});
  }, [user, credits]);

  const buy = async (id: string) => {
    if (!user) return toast.error(copy("Satın almak için giriş yapın."));
    setBusy(id);
    try {
      const r = await start({ data: { packId: id, origin: window.location.origin } });
      if ("url" in r) window.location.href = r.url;
      else toast.error(r.error === "iyzico_not_configured" ? copy("Kart ile ödeme henüz aktif değil.") : copy("Ödeme başlatılamadı."));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : copy("Ödeme başlatılamadı."));
    } finally {
      setBusy(null);
    }
  };

  return (
    <DashboardLayout title={copy("Ek hak satın al")} subtitle={copy("Paketinizi değiştirmeden ihtiyacınız kadar ek hak alın. Ödeme iyzico ile güvenli kart ödemesidir.")}>
      <div className="space-y-6">

        {bal && (
          <div className="grid grid-cols-3 gap-3">
            {(Object.keys(KINDS) as AddonKind[]).map((k) => (
              <div key={k} className="rounded-xl border border-border bg-card p-4">
                <div className="text-xs text-muted-foreground">{copy(KINDS[k].title)}</div>
                <div className="text-2xl font-semibold">{bal[k]}</div>
              </div>
            ))}
          </div>
        )}

        {ready === false && (
          <div className="rounded-xl border border-border bg-muted p-3 text-sm text-muted-foreground">
            {copy("Kart ile ödeme yakında aktif olacak. Şimdilik paketler görüntülenebilir.")}</div>
        )}

        {(Object.keys(KINDS) as AddonKind[]).map((k) => {
          const K = KINDS[k];
          return (
            <section key={k} className="rounded-2xl border border-border bg-card p-5">
              <div className="mb-4 flex items-start gap-3">
                <K.icon className="mt-0.5 h-5 w-5 text-primary" />
                <div>
                  <h2 className="font-semibold">{copy(K.title)}</h2>
                  <p className="text-sm text-muted-foreground">{copy(K.desc)}</p>
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                {ADDON_PACKS.filter((p) => p.kind === k).map((p) => (
                  <div key={p.id} className="flex flex-col rounded-xl border border-border bg-background p-4">
                    <div className="text-lg font-semibold">{p.amount} {copy(K.unit)}</div>
                    <div className="text-2xl font-bold text-primary">{p.priceTry} ₺</div>
                    <div className="mb-3 text-xs text-muted-foreground">
                      {(p.priceTry / p.amount).toFixed(p.priceTry / p.amount < 10 ? 1 : 0)} ₺ / {copy(K.unit)}
                    </div>
                    <button
                      onClick={() => buy(p.id)}
                      disabled={!!busy || ready === false}
                      className="mt-auto inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-3 py-2 text-sm font-medium text-primary-foreground disabled:opacity-50"
                    >
                      {busy === p.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
                      {copy("Satın al")}</button>
                  </div>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </DashboardLayout>
  );
}
