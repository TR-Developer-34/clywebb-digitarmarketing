import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { CreditCard, MessageCircle, Crown, Loader2 } from "lucide-react";
import { DashboardLayout } from "@/components/dashboard-layout";
import { PlanCheckout } from "@/components/plan-checkout";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { useTier, tierLabel } from "@/lib/tier";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/account")({
  head: () => ({
    links: [{ rel: "canonical", href: "https://clywebio.dev/account" }],
    meta: [
      { property: "og:url", content: "https://clywebio.dev/account" },
      { title: "Hesabım — ClyWebb" },
      { name: "description", content: "Paketiniz, ödeme geçmişiniz ve ClyBot sohbetleriniz tek panelde." },
      { property: "og:title", content: "Hesabım — ClyWebb" },
      { property: "og:description", content: "Paketinizi yönetin, ödemelerinizi ve destek sohbetlerinizi görün." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AccountPage,
});

function AccountPage() {
  const { user } = useAuth();
  const { tier } = useTier();
  const { lang } = useI18n();
  const TR = lang === "tr";
  const [openThread, setOpenThread] = useState<string | null>(null);

  const orders = useQuery({
    queryKey: ["my-orders", user?.id, tier],
    enabled: Boolean(user),
    queryFn: async () =>
      (
        await supabase
          .from("payment_orders")
          .select("id, merchant_oid, tier, provider, amount_try, status, failed_reason, created_at, updated_at")
          .order("created_at", { ascending: false })
          .limit(50)
      ).data ?? [],
  });
  const threads = useQuery({
    queryKey: ["my-threads", user?.id],
    enabled: Boolean(user),
    queryFn: async () =>
      (
        await supabase
          .from("support_threads")
          .select("id, status, subject, last_message_at")
          .order("last_message_at", { ascending: false })
          .limit(50)
      ).data ?? [],
  });
  const messages = useQuery({
    queryKey: ["my-thread-msgs", openThread],
    enabled: Boolean(openThread),
    queryFn: async () =>
      (
        await supabase
          .from("support_messages")
          .select("id, role, content, created_at")
          .eq("thread_id", openThread!)
          .order("created_at")
      ).data ?? [],
  });

  if (!user) {
    return (
      <DashboardLayout title={TR ? "Hesabım" : "My account"}>
        <p className="text-sm text-muted-foreground">
          {TR ? "Paneli görmek için " : "To see your panel, "}
          <Link to="/auth" className="text-primary underline">{TR ? "giriş yapın" : "sign in"}</Link>.
        </p>
      </DashboardLayout>
    );
  }

  const st = (s: string) =>
    TR
      ? s === "paid" ? "Ödendi" : s === "refunded" ? "İade edildi" : s === "failed" ? "Başarısız" : "Bekliyor"
      : s === "paid" ? "Paid" : s === "refunded" ? "Refunded" : s === "failed" ? "Failed" : "Pending";
  const date = (d: string) => new Date(d).toLocaleString(TR ? "tr-TR" : "en-US");

  return (
    <DashboardLayout
      title={TR ? "Hesabım" : "My account"}
      subtitle={TR ? "Paketiniz, ödeme geçmişiniz ve destek sohbetleriniz" : "Your plan, payments and support chats"}
    >
      <div className="grid gap-4 lg:grid-cols-2">
        <section className="rounded-2xl glass p-5 lg:col-span-2">
          <p className="flex items-center gap-2 text-sm font-semibold">
            <Crown className="h-4 w-4 text-primary" />
            {TR ? "Mevcut paket: " : "Current plan: "}
            <span className="text-primary">{tierLabel(tier)}</span>
          </p>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {(["pro", "proPlus"] as const)
              .filter((t) => t !== tier && !(tier === "proPlus" && t === "pro"))
              .map((t) => (
                <div key={t} className="rounded-xl border border-border p-4 space-y-3">
                  <p className="text-sm font-semibold">
                    {tierLabel(t)} — {t === "pro" ? "500 ₺" : "1.500 ₺"}/{TR ? "ay" : "mo"}
                  </p>
                  <PlanCheckout planTier={t} planName={tierLabel(t)} />
                </div>
              ))}
            {tier === "proPlus" && (
              <p className="text-xs text-muted-foreground">{TR ? "En üst paketi kullanıyorsunuz." : "You are on the top plan."}</p>
            )}
          </div>
        </section>

        <section className="rounded-2xl glass p-5">
          <p className="flex items-center gap-2 text-sm font-semibold mb-3">
            <CreditCard className="h-4 w-4 text-primary" />
            {TR ? "Ödeme geçmişi" : "Payment history"}
          </p>
          {orders.isLoading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : orders.data?.length ? (
            <ul className="space-y-2 text-xs">
              {orders.data.map((o) => (
                <li key={o.id} className="rounded-lg bg-muted/40 px-3 py-2">
                  <div className="flex items-center gap-2">
                    <span className="font-medium">{tierLabel(o.tier as "pro" | "proPlus")}</span>
                    <span className="text-muted-foreground">{Number(o.amount_try).toLocaleString("tr-TR")} ₺ · {o.provider}</span>
                    <span
                      className={cn(
                        "ml-auto rounded-full px-2 py-0.5 text-[10px] font-semibold",
                        o.status === "paid" ? "bg-primary/15 text-primary" : o.status === "failed" ? "bg-destructive/15 text-destructive" : o.status === "refunded" ? "bg-accent text-accent-foreground" : "bg-muted text-muted-foreground",
                      )}
                    >
                      {st(o.status)}
                    </span>
                  </div>
                  <dl className="mt-1 grid grid-cols-[auto_1fr] gap-x-2 text-[10px] text-muted-foreground">
                    <dt>{TR ? "Ödeme tarihi" : "Payment date"}</dt>
                    <dd>{date(o.created_at)}</dd>
                    <dt>{TR ? "İşlem no" : "Transaction no"}</dt>
                    <dd className="font-mono break-all">{o.merchant_oid}</dd>
                    <dt>{TR ? "Durum" : "Status"}</dt>
                    <dd>
                      {st(o.status)}
                      {o.status === "pending" && (TR ? " — yönetici onayı bekleniyor" : " — awaiting admin approval")}
                      {o.failed_reason ? ` (${o.failed_reason})` : ""}
                    </dd>
                  </dl>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-muted-foreground">{TR ? "Henüz ödeme yok." : "No payments yet."}</p>
          )}
        </section>

        <section className="rounded-2xl glass p-5">
          <p className="flex items-center gap-2 text-sm font-semibold mb-3">
            <MessageCircle className="h-4 w-4 text-primary" />
            {TR ? "ClyBot sohbetlerim" : "My ClyBot chats"}
          </p>
          {threads.data?.length ? (
            <ul className="space-y-2 text-xs">
              {threads.data.map((t) => (
                <li key={t.id}>
                  <button
                    type="button"
                    onClick={() => setOpenThread(openThread === t.id ? null : t.id)}
                    className="flex w-full items-center gap-2 rounded-lg bg-muted/40 px-3 py-2 text-left hover:bg-muted"
                  >
                    <span className="font-medium">{date(t.last_message_at)}</span>
                    <span className="ml-auto text-[10px] text-muted-foreground">
                      {t.status === "closed" ? (TR ? "Kapandı" : "Closed") : TR ? "Açık" : "Open"}
                    </span>
                  </button>
                  {openThread === t.id && (
                    <div className="mt-2 space-y-1.5 rounded-lg border border-border p-2">
                      {messages.data?.map((m) => (
                        <p key={m.id} className={cn("whitespace-pre-wrap", m.role === "user" ? "text-foreground" : "text-muted-foreground")}>
                          <span className="font-semibold">
                            {m.role === "user" ? (TR ? "Siz" : "You") : m.role === "moderator" ? (TR ? "Yetkili" : "Agent") : m.role === "bot" ? "ClyBot" : TR ? "Sistem" : "System"}:
                          </span>{" "}
                          {m.content}
                        </p>
                      ))}
                    </div>
                  )}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-muted-foreground">{TR ? "Henüz sohbet yok." : "No chats yet."}</p>
          )}
        </section>
      </div>
    </DashboardLayout>
  );
}
