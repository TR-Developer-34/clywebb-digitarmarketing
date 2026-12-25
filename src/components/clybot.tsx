import { useUiCopy } from "@/lib/ui-copy";
import { useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { MessageCircle, X, Send, Loader2, LifeBuoy, ShieldCheck } from "lucide-react";
import {
  openThread,
  sendSupportMessage,
  getThreadMessages,
  escalateThread,
  type SupportMessage,
  type ThreadStatus,
} from "@/lib/support.functions";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { SUPPORT_CATEGORIES, supportCategoryLabel, type SupportCategory } from "@/lib/support-categories";
import { Link } from "@tanstack/react-router";
import { VerifiedBadge } from "@/components/verified-badge";
import { useGuardWait } from "@/lib/use-guard-wait";
import { CLYBOT_OPEN_EVENT } from "@/lib/clybot-events";

/** Her sayfada açılabilen ClyBot destek sohbeti. */
export function ClyBot() {
  const copy = useUiCopy();
  const { user } = useAuth();
  const { lang } = useI18n();
  const TR = lang === "tr";

  const open = useServerFn(openThread);
  const send = useServerFn(sendSupportMessage);
  const poll = useServerFn(getThreadMessages);
  const escalate = useServerFn(escalateThread);

  const [isOpen, setIsOpen] = useState(false);
  const [category, setCategory] = useState<SupportCategory | null>(null);
  const [opening, setOpening] = useState(false);
  const [threadId, setThreadId] = useState<string | null>(null);
  const [status, setStatus] = useState<ThreadStatus>("bot");
  const [messages, setMessages] = useState<SupportMessage[]>([]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const guardWait = useGuardWait();
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const openRequested = (event: Event) => {
      const requested = (event as CustomEvent<SupportCategory>).detail;
      if (!SUPPORT_CATEGORIES.some((item) => item.id === requested)) return;
      setCategory(requested);
      setIsOpen(true);
    };
    window.addEventListener(CLYBOT_OPEN_EVENT, openRequested);
    return () => window.removeEventListener(CLYBOT_OPEN_EVENT, openRequested);
  }, []);

  useEffect(() => {
    if (!isOpen || !user || !category) return;
    let alive = true;
    setOpening(true);
    setThreadId(null);
    setMessages([]);
    void open({ data: { category } })
      .then((res) => {
        if (!alive) return;
        setThreadId(res.thread.id);
        setStatus(res.thread.status);
        setMessages(res.messages);
      })
      .catch((error: unknown) => { if (alive) { guardWait.handleError(error); toast.error(error instanceof Error ? error.message : copy("Sohbet açılamadı. Tekrar deneyin.")); } })
      .finally(() => { if (alive) setOpening(false); });
    return () => { alive = false; };
  }, [isOpen, user, category, open]);

  // Moderatör devraldığında yanıtları yakalamak için hafif yoklama
  useEffect(() => {
    if (!isOpen || !threadId) return;
    const id = setInterval(() => {
      void poll({ data: { threadId } })
        .then((res) => {
          if (res.status === "closed") {
            // Kapatılan sohbet bir daha gösterilmez; sonraki açılışta yeni sohbet başlar.
            setThreadId(null);
            setMessages([]);
            setStatus("bot");
            setIsOpen(false);
            toast.info(TR ? "Destek sohbeti yetkili tarafından kapatıldı." : "The support chat was closed by an agent.");
            return;
          }
          setStatus(res.status);
          setMessages(res.messages);
        })
        .catch(() => undefined);
    }, 8000);
    return () => clearInterval(id);
  }, [isOpen, threadId, poll, TR]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [messages, isOpen]);

  useEffect(() => {
    if (isOpen) inputRef.current?.focus();
  }, [isOpen, busy]);

  if (!user) return null;

  const submit = async () => {
    const value = text.trim();
    if (!value || !threadId || busy || guardWait.remaining > 0) return;
    setText("");
    setBusy(true);
    setMessages((prev) => [
      ...prev,
      {
        id: `tmp-${Date.now()}`,
        role: "user",
        content: value,
        created_at: new Date().toISOString(),
      },
    ]);
    try {
      const res = await send({ data: { threadId, text: value } });
      setMessages(res.messages);
      setStatus(res.status);
    } catch (error) {
      guardWait.handleError(error);
      setText(value);
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: "system",
          content: error instanceof Error ? error.message : copy("Mesaj gönderilemedi. Tekrar deneyin."),
          created_at: new Date().toISOString(),
        },
      ]);
    } finally {
      setBusy(false);
    }
  };

  const statusLabel =
    status === "moderator"
      ? TR
        ? "Yetkili sohbette"
        : "Agent in chat"
      : status === "escalated"
        ? TR
          ? "Yetkiliye aktarıldı"
          : "Escalated to an agent"
        : TR
          ? "ClyBot yanıtlıyor"
          : "ClyBot is answering";

  return (
    <>
      {!isOpen && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label="ClyBot"
          className="fixed bottom-5 right-5 z-50 inline-flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-primary to-chart-3 text-primary-foreground shadow-lg hover:scale-105 transition"
        >
          <MessageCircle className="h-5 w-5" />
        </button>
      )}

      {isOpen && (
        <div className="fixed bottom-5 right-5 z-50 flex h-[min(560px,80vh)] w-[min(380px,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-2xl">
          <header className="flex items-center gap-2 border-b border-border px-4 py-3">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-primary/15 text-primary">
              <LifeBuoy className="h-4 w-4" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="flex items-center gap-1.5 text-sm font-semibold">ClyBot <VerifiedBadge verified={Boolean(user.email_confirmed_at)} compact /></span>
              {category && <span className="block text-[11px] text-primary">{copy(supportCategoryLabel(category))}</span>}
              <span className="block text-[11px] text-muted-foreground">{statusLabel}</span>
            </span>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label={TR ? "Kapat" : copy("Close")}
              className="text-muted-foreground hover:text-foreground transition"
            >
              <X className="h-4 w-4" />
            </button>
          </header>

          <div className="flex-1 space-y-3 overflow-y-auto px-4 py-3">
            {!category && <div className="space-y-3">
              <h2 className="text-sm font-semibold">{copy("Hangi konuda yardıma ihtiyacınız var?")}</h2>
              {SUPPORT_CATEGORIES.map(c => <button key={c.id} type="button" onClick={() => setCategory(c.id)} className="block w-full rounded-xl border border-border bg-muted/40 p-3 text-left text-sm hover:border-primary">{copy(c.label)}</button>)}
              <p className="text-[11px] text-muted-foreground">{copy("Aydınlatma metni: Seçtiğiniz başlık, mesajlarınız ve hesap bilgileriniz destek sunmak için işlenir. Konunuzun çözüm moderatörüne bildirim gönderilir; gerektiğinde başka bir moderatör yardımcı olabilir. Bildirimlerde mesajınızın tamamı paylaşılmaz.")}{" "}<Link to="/kvkk" className="text-primary underline">{copy("KVKK ve haklarınız")}</Link></p>
            </div>}
            {opening && <p className="text-xs text-muted-foreground">{copy("Sohbet açılıyor…")}</p>}
            {category && messages.length === 0 && !opening && (
              <p className="text-sm text-muted-foreground">
                {TR
                  ? "Merhaba! Ben ClyBot. Paketler, ödeme, radar veya keşfet ile ilgili sorununuzu yazın; çözemezsem yetkili bir moderatöre aktarırım."
                  : "Hi! I'm ClyBot. Tell me about your issue with plans, payment, radar or discover — if I can't solve it, I'll hand you over to a human agent."}
              </p>
            )}
            {messages.map((m) => (
              <div
                key={m.id}
                className={cn(
                  "text-sm leading-relaxed",
                  m.role === "user" ? "flex justify-end" : "flex justify-start",
                )}
              >
                {m.role === "system" ? (
                  <span className="mx-auto rounded-full bg-muted px-3 py-1 text-[11px] text-muted-foreground">
                    {m.content}
                  </span>
                ) : (
                  <span
                    className={cn(
                      "max-w-[85%] whitespace-pre-wrap rounded-2xl px-3 py-2",
                      m.role === "user"
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted/60 text-foreground",
                    )}
                  >
                    {m.role === "moderator" && (
                      <span className="mb-1 flex items-center gap-1 text-[11px] font-semibold text-primary">
                        <ShieldCheck className="h-3 w-3" />
                        {TR ? "Yetkili" : "Agent"}
                      </span>
                    )}
                    {m.content}
                  </span>
                )}
              </div>
            ))}
            {busy && (
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                {TR ? "ClyBot düşünüyor…" : "ClyBot is thinking…"}
              </div>
            )}
            <div ref={endRef} />
          </div>

          <div className="border-t border-border p-3">
            {guardWait.remaining > 0 && <p role="status" className="mb-2 text-xs text-warning">{copy("İşlem geçici olarak durduruldu. {n} saniye ara verin.").replace("{n}", String(guardWait.remaining))}</p>}
            {category && <button type="button" disabled={busy} onClick={() => { setCategory(null); setThreadId(null); setMessages([]); }} className="mb-2 text-xs text-primary">{copy("Başka bir konu seç")}</button>}
            <div className="flex items-end gap-2">
              <textarea
                ref={inputRef}
                rows={2}
                disabled={!threadId || opening}
                aria-label={copy("Destek mesajı")}
                value={text}
                onChange={(e) => setText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    void submit();
                  }
                }}
                placeholder={TR ? "Sorununuzu yazın…" : "Describe your issue…"}
                className="min-h-[44px] flex-1 resize-none rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary/50"
              />
              <button
                type="button"
                onClick={() => void submit()}
                disabled={busy || guardWait.remaining > 0 || !text.trim() || !threadId}
                aria-label={TR ? "Gönder" : "Send"}
                className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-primary text-primary-foreground disabled:opacity-50"
              >
                <Send className="h-4 w-4" />
              </button>
            </div>
            {status === "bot" && threadId && (
              <button
                type="button"
                disabled={guardWait.remaining > 0}
                onClick={() => {
                  void escalate({ data: { threadId } }).then(() => setStatus("escalated")).catch((error: unknown) => { guardWait.handleError(error); toast.error(error instanceof Error ? error.message : copy("İşlem tamamlanamadı.")); });
                }}
                className="mt-2 text-[11px] text-muted-foreground hover:text-foreground transition"
              >
                {TR ? "Yetkiliye bağlan" : "Talk to a human agent"}
              </button>
            )}
          </div>
        </div>
      )}
    </>
  );
}
