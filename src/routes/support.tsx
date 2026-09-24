import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { DashboardLayout } from "@/components/dashboard-layout";
import {
  listSupportThreads,
  getThreadMessages,
  moderatorReply,
  closeThread,
  listMyModeratorNotifications,
  markNotificationRead,
  type ModeratorThread,
  type SupportMessage,
} from "@/lib/support.functions";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { Bell, Send, ShieldCheck, CheckCircle2, Loader2 } from "lucide-react";

export const Route = createFileRoute("/support")({
  head: () => ({
    meta: [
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
  const { lang } = useI18n();
  const TR = lang === "tr";
  const { user } = useAuth();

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

  const { data: threads = [], refetch } = useQuery({
    queryKey: ["support-threads", user?.id ?? "anon"],
    queryFn: () => fetchThreads() as Promise<ModeratorThread[]>,
    enabled: Boolean(user),
    refetchInterval: 15_000,
  });

  const { data: notifications = [], refetch: refetchNotifs } = useQuery({
    queryKey: ["moderator-notifications", user?.id ?? "anon"],
    queryFn: () => fetchNotifs(),
    enabled: Boolean(user),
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
    if (!value || !activeId) return;
    setBusy(true);
    setText("");
    try {
      await reply({ data: { threadId: activeId, text: value } });
      const res = await fetchMessages({ data: { threadId: activeId } });
      setMessages(res.messages);
      await refetch();
    } finally {
      setBusy(false);
    }
  };

  const unread = notifications.filter((n) => !n.read_at);

  return (
    <DashboardLayout
      title={TR ? "Destek kutusu" : "Support inbox"}
      subtitle={
        TR
          ? "ClyBot'un çözemediği sohbetler burada. Yanıt yazdığınızda sohbeti bottan devralırsınız."
          : "Chats ClyBot could not resolve. Replying hands the chat over from the bot to you."
      }
    >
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
          {threads.map((th) => (
            <button
              key={th.id}
              type="button"
              onClick={() => setActiveId(th.id)}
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
          ))}
        </aside>

        <section className="rounded-xl border border-border bg-card/50 flex flex-col min-h-[50vh]">
          {!activeId ? (
            <p className="m-auto text-sm text-muted-foreground">
              {TR ? "Soldan bir sohbet seçin." : "Select a chat on the left."}
            </p>
          ) : (
            <>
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
                    disabled={busy || !text.trim()}
                    className="grid h-9 w-9 place-items-center rounded-lg bg-primary text-primary-foreground disabled:opacity-50"
                    aria-label={TR ? "Gönder" : "Send"}
                  >
                    {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    void close({ data: { threadId: activeId } }).then(() => refetch());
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
    </DashboardLayout>
  );
}
