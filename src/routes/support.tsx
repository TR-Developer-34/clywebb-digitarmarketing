import { useUiCopy } from "@/lib/ui-copy";
import { SUPPORT_CATEGORIES } from "@/lib/support-categories";
import { SupportSpecialities } from "@/components/support-specialities";
import { supabase } from "@/integrations/supabase/client";
import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { DashboardLayout } from "@/components/dashboard-layout";
import { VerifiedBadge } from "@/components/verified-badge";
import {
  listSupportThreads,
  getThreadMessages,
  moderatorReply,
  closeThread,
  listMyModeratorNotifications,
  markNotificationRead,
  getUserOrders,
  deliverPackage,
  type ModeratorThread,
  type SupportMessage,
} from "@/lib/support.functions";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { Bell, Send, ShieldCheck, CheckCircle2, Loader2, Package, Crown } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/support")({
  head: () => ({
    links: [{ rel: "canonical", href: "https://clywebio.dev/support" }],
    meta: [
      { property: "og:url", content: "https://clywebio.dev/support" },
      { title: "Destek Kutusu — ClyWebb" },
      {
        name: "description",
        content: "Moderatörler için ClyBot destek sohbetleri ve bildirim kutusu.",
      },
      { property: "og:title", content: "Destek Kutusu — ClyWebb" },
      {
        property: "og:description",
        content: "ClyBot'un çözemediği destek sohbetlerini devralın ve yanıtlayın.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: SupportInbox,
});

function SupportInbox() {
  const copy = useUiCopy();
  const { lang } = useI18n();
  const TR = lang === "tr";
  const { user, isModerator } = useAuth();

  const fetchThreads = useServerFn(listSupportThreads);
  const fetchMessages = useServerFn(getThreadMessages);
  const reply = useServerFn(moderatorReply);
  const close = useServerFn(closeThread);
  const fetchNotifs = useServerFn(listMyModeratorNotifications);
  const markRead = useServerFn(markNotificationRead);

  const [activeId, setActiveId] = useState<string | null>(null);
  const [messages, setMessages] = useState<SupportMessage[]>([]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const fetchOrders = useServerFn(getUserOrders);
  const deliver = useServerFn(deliverPackage);
  const [menu, setMenu] = useState<{ x: number; y: number; thread: ModeratorThread } | null>(null);

  const { data: threads = [], refetch } = useQuery({
    queryKey: ["support-threads", user?.id ?? "anon"],
    queryFn: () => fetchThreads() as Promise<ModeratorThread[]>,
    enabled: Boolean(user && isModerator),
    refetchInterval: 15_000,
  });

  const { data: notifications = [], refetch: refetchNotifs } = useQuery({
    queryKey: ["moderator-notifications", user?.id ?? "anon"],
    queryFn: () => fetchNotifs(),
    enabled: Boolean(user && isModerator),
    refetchInterval: 30_000,
  });

  useEffect(() => {
    if (!activeId) return;
    let alive = true;
    const load = () =>
      void fetchMessages({ data: { threadId: activeId } })
        .then((res) => alive && setMessages(res.messages))
        .catch(() => undefined);
    load();
    const id = setInterval(load, 10_000);
    return () => {
      alive = false;
      clearInterval(id);
    };
  }, [activeId, fetchMessages]);

  const send = async () => {
    const value = text.trim();
    if (!value || !activeId || threads.find(t => t.id === activeId)?.status === "closed") return;
    setBusy(true);
    setText("");
    try {
      await reply({ data: { threadId: activeId, text: value } });
      const res = await fetchMessages({ data: { threadId: activeId } });
      setMessages(res.messages);
      await refetch();
    } catch {
      setText(value);
      toast.error(TR ? "Yanıt gönderilemedi; sohbet kapanmış olabilir." : "Could not send the reply; the chat may be closed.");
      void refetch();
    } finally {
      setBusy(false);
    }
  };

  const activeThread = threads.find((t) => t.id === activeId) ?? null;
  const { data: orderInfo, refetch: refetchOrders } = useQuery({
    queryKey: ["user-orders", activeThread?.user_id ?? "none"],
    queryFn: () => fetchOrders({ data: { userId: activeThread!.user_id! } }),
    enabled: Boolean(activeThread?.user_id),
  });

  useEffect(() => {
    if (!menu) return;
    const hide = () => setMenu(null);
    window.addEventListener("click", hide);
    window.addEventListener("scroll", hide, true);
    return () => {
      window.removeEventListener("click", hide);
      window.removeEventListener("scroll", hide, true);
    };
  }, [menu]);

  const doDeliver = async (th: ModeratorThread, tier: "free" | "pro" | "proPlus") => {
    setMenu(null);
    if (!th.user_id) return;
    const res = await deliver({ data: { userId: th.user_id, tier, threadId: th.id } });
    if (res.ok) {
      toast.success(TR ? "Paket üyeye teslim edildi." : "Package delivered to the member.");
      if (th.id === activeId) {
        const m = await fetchMessages({ data: { threadId: th.id } });
        setMessages(m.messages);
      }
      void refetchOrders();
    } else toast.error(TR ? "Paket teslim edilemedi." : "Could not deliver the package.");
  };

  const tierLabel = (t: string) => (t === "proPlus" ? "Pro Plus" : t === "pro" ? "Pro" : "Free");
  const statusText = (s: string) =>
    TR
      ? s === "paid" ? "Ödendi" : s === "refunded" ? "İade edildi" : s === "failed" ? "Başarısız" : "Bekliyor"
      : s === "paid" ? "Paid" : s === "refunded" ? "Refunded" : s === "failed" ? "Failed" : "Pending";

  useEffect(() => {
    if (!user || !isModerator) return;
    const channel = supabase.channel(`support-inbox-${user.id}-${Math.random()}`)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "moderator_notifications", filter: `moderator_id=eq.${user.id}` }, () => void refetchNotifs())
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "support_threads" }, () => void refetch())
      .subscribe(status => { if (status === "SUBSCRIBED") { void refetch(); void refetchNotifs(); } });
    return () => { void supabase.removeChannel(channel); };
  }, [user, isModerator, refetch, refetchNotifs]);
  const unread = notifications.filter((n) => !n.read_at);

  if (!isModerator) return <DashboardLayout title={copy("Destek kutusu")}><p className="text-sm text-muted-foreground">{copy("Bu sayfa yalnızca moderatör ve admin hesapları içindir.")}</p></DashboardLayout>;

  return (
    <DashboardLayout
      title={TR ? copy("Destek kutusu") : "Support inbox"}
      subtitle={
        TR
          ? "ClyBot'un çözemediği sohbetler burada. Yanıt yazdığınızda sohbeti bottan devralırsınız."
          : "Chats ClyBot could not resolve. Replying hands the chat over from the bot to you."
      }
    >
      <SupportSpecialities />
      {unread.length > 0 && (
        <div className="mb-5 rounded-xl border border-chart-3/40 bg-chart-3/10 p-4">
          <p className="flex items-center gap-2 text-sm font-semibold">
            <Bell className="h-4 w-4 text-chart-3" />
            {TR ? `${unread.length} yeni bildirim` : `${unread.length} new notifications`}
          </p>
          <ul className="mt-2 space-y-2">
            {unread.slice(0, 5).map((n) => (
              <li key={n.id} className="flex items-start justify-between gap-3 text-xs">
                <span>
                  <span className="font-medium">{n.title}</span>
                  <span className="block text-muted-foreground">{n.body}</span>
                  <span className="block text-[10px] text-muted-foreground/70">
                    {(n.channels ?? []).join(" · ")}
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    if (n.thread_id) setActiveId(n.thread_id);
                    void markRead({ data: { id: n.id } }).then(() => refetchNotifs());
                  }}
                  className="shrink-0 rounded-md border border-border px-2 py-1 hover:bg-white/[0.06] transition"
                >
                  {TR ? "Aç" : "Open"}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-[320px_1fr]">
        <aside className="rounded-xl border border-border bg-card/50 divide-y divide-border/60 max-h-[70vh] overflow-y-auto">
          {threads.length === 0 && (
            <p className="p-4 text-sm text-muted-foreground">
              {TR ? "Henüz destek sohbeti yok." : "No support chats yet."}
            </p>
          )}
          {SUPPORT_CATEGORIES.map(category => <div key={category.id}><h2 className="bg-muted/30 px-4 py-3 text-xs font-semibold text-primary">{copy(category.label)} · {threads.filter(t => t.category === category.id).length}</h2>{threads.filter(t => t.category === category.id).map((th) => (
            <button
              key={th.id}
              type="button"
              onClick={() => setActiveId(th.id)}
              onContextMenu={(e) => {
                e.preventDefault();
                setMenu({ x: e.clientX, y: e.clientY, thread: th });
              }}
              className={cn(
                "block w-full px-4 py-3 text-left hover:bg-white/[0.04] transition",
                activeId === th.id && "bg-white/[0.06]",
              )}
            >
              <span className="flex items-center justify-between gap-2">
                <span className="text-sm font-medium">{th.subject}</span>
                <span
                  className={cn(
                    "rounded-full px-2 py-0.5 text-[10px] font-semibold",
                    th.status === "escalated"
                      ? "bg-destructive/15 text-destructive"
                      : th.status === "moderator"
                        ? "bg-primary/15 text-primary"
                        : "bg-muted text-muted-foreground",
                  )}
                >
                  {th.status}
                </span>
              </span>
              <span className="mt-1 block truncate text-xs text-muted-foreground">{th.preview}</span>
            </button>
          ))}</div>)}
        </aside>

        <section className="rounded-xl border border-border bg-card/50 flex flex-col min-h-[50vh]">
          {!activeId ? (
            <p className="m-auto text-sm text-muted-foreground">
              {TR ? "Soldan bir sohbet seçin." : "Select a chat on the left."}
            </p>
          ) : (
            <>
              {activeThread?.user_id && (
                <div className="border-b border-border p-3 text-xs">
                  <p className="flex items-center gap-2 font-semibold">
                    <Package className="h-3.5 w-3.5 text-primary" />
                    {TR ? "Paket kayıtları" : "Package records"}
                    <span className="ml-auto rounded-full bg-primary/15 px-2 py-0.5 text-[10px] text-primary">
                      {TR ? "Güncel paket: " : "Current: "}
                      {tierLabel(orderInfo?.tier ?? "free")}
                    </span>
                  </p>
                  {orderInfo && orderInfo.orders.length === 0 ? (
                    <p className="mt-2 text-muted-foreground">
                      {TR ? "Bu üyenin satın alma kaydı yok." : "No purchases for this member."}
                    </p>
                  ) : (
                    <ul className="mt-2 max-h-32 space-y-1 overflow-y-auto">
                      {orderInfo?.orders.map((o) => (
                        <li key={o.id} className="flex items-center gap-2 rounded-md bg-muted/40 px-2 py-1">
                          <span className="font-medium">{tierLabel(o.tier)}</span>
                          <span className="text-muted-foreground">
                            {Number(o.amount_try).toLocaleString("tr-TR")} ₺ · {o.provider}
                          </span>
                          <span className="text-muted-foreground">
                            {new Date(o.created_at).toLocaleString(TR ? "tr-TR" : "en-US")}
                          </span>
                          <span
                            className={cn(
                              "ml-auto rounded-full px-2 py-0.5 text-[10px] font-semibold",
                              o.status === "paid"
                                ? "bg-primary/15 text-primary"
                                : o.status === "failed"
                                  ? "bg-destructive/15 text-destructive"
                                  : o.status === "refunded"
                                    ? "bg-accent text-accent-foreground"
                                    : "bg-muted text-muted-foreground",
                            )}
                          >
                            {statusText(o.status)}
                          </span>
                          {o.status === "pending" && (
                            <span className="text-[10px] text-muted-foreground">{TR ? "Sağlayıcı doğrulaması bekleniyor" : "Awaiting provider verification"}</span>
                          )}
                        </li>
                      ))}
                    </ul>
                  )}
                  <p className="mt-2 text-[10px] text-muted-foreground">
                    {TR
                      ? "Paket teslimi için soldaki sohbete sağ tıklayın."
                      : "Right-click a chat on the left to deliver a package."}
                  </p>
                </div>
              )}
              <div className="flex-1 space-y-3 overflow-y-auto p-4 max-h-[55vh]">
                {messages.map((m) => (
                  <div
                    key={m.id}
                    className={cn("flex", m.role === "user" ? "justify-start" : "justify-end")}
                  >
                    <span
                      className={cn(
                        "max-w-[80%] whitespace-pre-wrap rounded-2xl px-3 py-2 text-sm",
                        m.role === "user"
                          ? "bg-muted/60"
                          : m.role === "moderator"
                            ? "bg-primary text-primary-foreground"
                            : "bg-white/[0.05]",
                      )}
                    >
                      {m.role === "moderator" && (
                        <span className="mb-1 flex items-center gap-1 text-[11px] font-semibold">
                          <ShieldCheck className="h-3 w-3" />
                          {TR ? "Yetkili" : "Agent"}
                        </span>
                      )}
                      {m.content}
                    </span>
                  </div>
                ))}
              </div>
              <div className="border-t border-border p-3">
                <div className="flex items-end gap-2">
                  <textarea
                    rows={2}
                    disabled={activeThread?.status === "closed"}
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        void send();
                      }
                    }}
                    placeholder={TR ? "Yanıtınızı yazın…" : "Write your reply…"}
                    className="min-h-[44px] flex-1 resize-none rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary/50"
                  />
                  <button
                    type="button"
                    onClick={() => void send()}
                    disabled={busy || !text.trim() || activeThread?.status === "closed"}
                    className="grid h-9 w-9 place-items-center rounded-lg bg-primary text-primary-foreground disabled:opacity-50"
                    aria-label={TR ? "Gönder" : "Send"}
                  >
                    {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                  </button>
                </div>
                <button
                  type="button"
                  disabled={busy || activeThread?.status === "closed"}
                  onClick={() => {
                    void close({ data: { threadId: activeId } }).then(() => {
                      setActiveId(null);
                      setMessages([]);
                      void refetch();
                    }).catch(() => toast.error(TR ? "Sohbet kapatılamadı." : "Could not close the chat."));
                  }}
                  className="mt-2 inline-flex items-center gap-1 text-[11px] text-muted-foreground hover:text-foreground transition"
                >
                  <CheckCircle2 className="h-3 w-3" />
                  {TR ? "Sohbeti kapat" : "Close chat"}
                </button>
              </div>
            </>
          )}
        </section>
      </div>
      {menu && (
        <div
          role="menu"
          style={{ left: menu.x, top: menu.y }}
          className="fixed z-50 min-w-[200px] rounded-lg border border-border bg-popover p-1 text-sm text-popover-foreground shadow-xl"
          onClick={(e) => e.stopPropagation()}
        >
          <p className="px-2 py-1 text-[11px] text-muted-foreground">
            {TR ? "Üyeye paket teslim et" : "Deliver package to member"}
          </p>
          {(["pro", "proPlus", "free"] as const).map((t) => (
            <button
              key={t}
              type="button"
              role="menuitem"
              disabled={!menu.thread.user_id}
              onClick={() => void doDeliver(menu.thread, t)}
              className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left hover:bg-muted disabled:opacity-50"
            >
              <Crown className="h-3.5 w-3.5 text-primary" />
              {t === "free" ? (TR ? "Free'ye düşür" : "Downgrade to Free") : tierLabel(t)}
            </button>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
