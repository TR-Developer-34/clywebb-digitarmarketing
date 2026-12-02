import { useEffect, useRef, useState } from "react";
import { Bell, X, Megaphone } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";

export type Announcement = {
  id: string;
  title: string;
  body: string;
  level: string;
  published: boolean;
  created_at: string;
};

const SEEN_KEY = "clywebb.announcements.seen";

/** Üst bardaki duyuru zili — moderatörlerin yazdığı bildirimleri gösterir. */
export function AnnouncementsBell() {
  const { user } = useAuth();
  const { lang } = useI18n();
  const tr = lang === "tr";
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<Announcement[]>([]);
  const [seen, setSeen] = useState<string[]>([]);
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      setSeen(JSON.parse(window.localStorage.getItem(SEEN_KEY) ?? "[]"));
    } catch {
      setSeen([]);
    }
  }, []);

  useEffect(() => {
    if (!user) {
      setItems([]);
      return;
    }
    let cancelled = false;
    const load = async () => {
      const { data } = await supabase
        .from("announcements")
        .select("id, title, body, level, published, created_at")
        .eq("published", true)
        .order("created_at", { ascending: false })
        .limit(20);
      if (!cancelled) setItems((data ?? []) as Announcement[]);
    };
    void load();
    const timer = window.setInterval(load, 60000);
    const channel = supabase
      .channel(`announcements-${Math.random().toString(36).slice(2)}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "announcements" }, () => void load())
      .subscribe();
    const onFocus = () => void load();
    window.addEventListener("focus", onFocus);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
      window.removeEventListener("focus", onFocus);
      void supabase.removeChannel(channel);
    };
  }, [user]);

  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, [open]);

  const unread = items.filter((a) => !seen.includes(a.id));

  const markSeen = () => {
    const ids = items.map((a) => a.id);
    setSeen(ids);
    try {
      window.localStorage.setItem(SEEN_KEY, JSON.stringify(ids));
    } catch {
      /* yoksay */
    }
  };

  return (
    <div className="relative" ref={boxRef}>
      <button
        onClick={() => {
          setOpen((o) => !o);
          if (!open) markSeen();
        }}
        className="p-2 rounded-lg hover:bg-white/5 relative"
        aria-label={tr ? "Bildirimler" : "Notifications"}
      >
        <Bell className="h-5 w-5" />
        {unread.length > 0 && (
          <span className="absolute top-1 right-1 min-w-[16px] h-4 px-1 rounded-full bg-primary text-primary-foreground text-[10px] font-bold grid place-items-center">
            {unread.length}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 max-h-[70vh] overflow-auto rounded-2xl glass-strong border border-border p-3 z-50 shadow-xl">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              {tr ? "Duyurular" : "Announcements"}
            </span>
            <button onClick={() => setOpen(false)} className="p-1 rounded-md hover:bg-white/5">
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          {items.length === 0 && (
            <p className="text-xs text-muted-foreground py-6 text-center">
              {tr ? "Henüz duyuru yok." : "No announcements yet."}
            </p>
          )}
          <ul className="space-y-2">
            {items.map((a) => (
              <li key={a.id} className="rounded-xl border border-border p-3 bg-white/[0.02]">
                <div className="flex items-center gap-1.5">
                  <Megaphone
                    className={`h-3.5 w-3.5 ${
                      a.level === "critical"
                        ? "text-destructive"
                        : a.level === "warning"
                          ? "text-chart-3"
                          : "text-primary"
                    }`}
                  />
                  <p className="text-sm font-semibold">{a.title}</p>
                </div>
                <p className="mt-1 text-xs text-muted-foreground leading-relaxed whitespace-pre-line">
                  {a.body}
                </p>
                <p className="mt-1.5 text-[10px] text-muted-foreground">
                  {new Date(a.created_at).toLocaleDateString(tr ? "tr-TR" : "en-GB")}
                </p>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
