import { useEffect, useRef, useState } from "react";
import { Bell, CheckCheck, Megaphone, MessageCircle, Settings, X } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import { getNotificationPreferences } from "@/lib/notification-preferences.functions";
import {
  DEFAULT_NOTIFICATION_PREFERENCES,
  shouldShowNotification,
} from "@/lib/notification-preferences";

export type Announcement = {
  id: string;
  title: string;
  body: string;
  level: string;
  published: boolean;
  created_at: string;
};
type Notice = {
  id: string;
  title: string;
  body: string;
  read_at: string | null;
  thread_id: string | null;
  created_at: string;
  staff: boolean;
};

const SEEN_KEY = "clywebb.announcements.seen";

export function AnnouncementsBell() {
  const { user, isModerator } = useAuth();
  const { lang } = useI18n();
  const tr = lang === "tr";
  const getPreferences = useServerFn(getNotificationPreferences);
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<Announcement[]>([]);
  const [notices, setNotices] = useState<Notice[]>([]);
  const [seen, setSeen] = useState<string[]>([]);
  const [error, setError] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);

  const { data: preferences = DEFAULT_NOTIFICATION_PREFERENCES } = useQuery({
    queryKey: ["notification-preferences", user?.id ?? "anon"],
    enabled: Boolean(user),
    queryFn: () => getPreferences(),
    staleTime: 30_000,
  });

  useEffect(() => {
    setOpen(false);
    setItems([]);
    setNotices([]);
    if (!user) {
      setSeen([]);
      return;
    }
    try {
      setSeen(JSON.parse(localStorage.getItem(`${SEEN_KEY}.${user.id}`) ?? "[]"));
    } catch {
      setSeen([]);
    }
  }, [user?.id]);

  useEffect(() => {
    if (!user) return;
    let alive = true;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const load = async () => {
      const [announcements, own, staff] = await Promise.all([
        supabase.from("announcements").select("id,title,body,level,published,created_at").eq("published", true).order("created_at", { ascending: false }).limit(20),
        supabase.from("user_notifications").select("id,title,body,read_at,thread_id,created_at").eq("user_id", user.id).order("created_at", { ascending: false }).limit(30),
        isModerator
          ? supabase.from("moderator_notifications").select("id,title,body,read_at,thread_id,created_at").eq("moderator_id", user.id).order("created_at", { ascending: false }).limit(30)
          : Promise.resolve({ data: [], error: null }),
      ]);
      if (!alive) return;
      setError(Boolean(announcements.error || own.error || staff.error));
      if (!announcements.error) setItems(announcements.data ?? []);
      if (!own.error && !staff.error) {
        setNotices([
          ...(own.data ?? []).map((notice) => ({ ...notice, staff: false })),
          ...(staff.data ?? []).map((notice) => ({ ...notice, staff: true })),
        ].sort((a, b) => b.created_at.localeCompare(a.created_at)));
      }
    };
    const schedule = () => {
      clearTimeout(timer);
      timer = setTimeout(() => void load(), 150);
    };
    void load();
    const poll = setInterval(() => void load(), 30_000);
    const channel = supabase.channel(`notification-bell-${user.id}-${Math.random()}`)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "announcements" }, schedule)
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "announcements" }, schedule)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "user_notifications", filter: `user_id=eq.${user.id}` }, schedule)
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "user_notifications", filter: `user_id=eq.${user.id}` }, schedule);
    if (isModerator) {
      channel.on("postgres_changes", { event: "INSERT", schema: "public", table: "moderator_notifications", filter: `moderator_id=eq.${user.id}` }, schedule);
    }
    channel.subscribe((status) => {
      if (status === "SUBSCRIBED") schedule();
    });
    window.addEventListener("focus", schedule);
    return () => {
      alive = false;
      clearTimeout(timer);
      clearInterval(poll);
      window.removeEventListener("focus", schedule);
      void supabase.removeChannel(channel);
    };
  }, [user?.id, isModerator]);

  useEffect(() => {
    if (!open) return;
    const close = (event: MouseEvent) => {
      if (boxRef.current && !boxRef.current.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [open]);

  const visibleItems = shouldShowNotification(preferences, "announcement") ? items : [];
  const visibleNotices = notices.filter((notice) => shouldShowNotification(preferences, notice.staff ? "staff" : "support"));
  const unread = visibleItems.filter((item) => !seen.includes(item.id)).length + visibleNotices.filter((notice) => !notice.read_at).length;

  const markNotice = async (notice: Notice) => {
    if (notice.read_at) return;
    const readAt = new Date().toISOString();
    const { error: updateError } = await supabase
      .from(notice.staff ? "moderator_notifications" : "user_notifications")
      .update({ read_at: readAt })
      .eq("id", notice.id);
    if (updateError) {
      setError(true);
      return;
    }
    setNotices((previous) => previous.map((item) => item.id === notice.id ? { ...item, read_at: readAt } : item));
  };

  const markAllRead = async () => {
    const unreadNotices = visibleNotices.filter((notice) => !notice.read_at);
    const results = await Promise.all(unreadNotices.map((notice) => markNotice(notice)));
    void results;
    if (!user) return;
    const nextSeen = [...new Set([...seen, ...visibleItems.map((item) => item.id)])];
    setSeen(nextSeen);
    localStorage.setItem(`${SEEN_KEY}.${user.id}`, JSON.stringify(nextSeen));
  };

  return (
    <div className="relative" ref={boxRef}>
      <button type="button" onClick={() => setOpen((value) => !value)} aria-label={tr ? "Bildirimler" : "Notifications"} aria-expanded={open} className="relative rounded-lg p-2 transition-colors hover:bg-muted">
        <Bell className="h-5 w-5" />
        {unread > 0 && <span className="absolute right-0 top-0 grid h-4 min-w-4 place-items-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground">{unread}</span>}
      </button>
      {open && (
        <div role="dialog" aria-label={tr ? "Bildirim kutusu" : "Notification centre"} className="fixed inset-x-4 top-16 z-50 max-h-[70vh] overflow-y-auto sm:absolute sm:inset-x-auto sm:right-0 sm:top-auto sm:mt-2 sm:w-[380px] rounded-2xl border border-border bg-card p-4 shadow-xl">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold">{tr ? "Bildirimler ve duyurular" : "Notifications and announcements"}</h2>
            <div className="flex items-center gap-1">
              <Link to="/profile" aria-label={tr ? "Bildirim ayarları" : "Notification settings"} onClick={() => setOpen(false)} className="rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"><Settings className="h-4 w-4" /></Link>
              <button type="button" aria-label={tr ? "Bildirimleri kapat" : "Close notifications"} onClick={() => setOpen(false)} className="rounded-md p-1.5 hover:bg-muted"><X className="h-4 w-4" /></button>
            </div>
          </div>
          {error && <p role="alert" className="mb-2 text-xs text-destructive">{tr ? "Bildirimler alınamadı; bağlantı yenilendiğinde tekrar denenecek." : "Notifications could not load; we will retry when the connection refreshes."}</p>}
          {unread > 0 && <button type="button" onClick={() => void markAllRead()} className="mb-3 inline-flex items-center gap-1.5 text-xs font-medium text-primary"><CheckCheck className="h-3.5 w-3.5" />{tr ? "Tümünü okundu işaretle" : "Mark all as read"}</button>}
          {!visibleItems.length && !visibleNotices.length && !error && (
            <div className="py-6 text-center">
              <p className="text-xs text-muted-foreground">{tr ? "Görüntülenecek bildirim yok." : "No notifications to show."}</p>
              <Link to="/profile" onClick={() => setOpen(false)} className="mt-2 inline-block text-xs text-primary">{tr ? "Bildirim ayarlarını aç" : "Open notification settings"}</Link>
            </div>
          )}
          <ul className="space-y-2">
            {visibleNotices.map((notice) => (
              <li key={notice.id} className={`rounded-xl border p-3 ${notice.read_at ? "border-border" : "border-primary/50 bg-primary/5"}`}>
                <p className="flex items-center gap-2 text-sm font-semibold"><MessageCircle className="h-4 w-4 text-primary" />{notice.title}</p>
                <p className="mt-1 whitespace-pre-line text-xs text-muted-foreground">{notice.body}</p>
                <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                  <button type="button" onClick={() => void markNotice(notice)} disabled={Boolean(notice.read_at)} className="text-xs text-primary disabled:text-muted-foreground">{notice.read_at ? (tr ? "Okundu" : "Read") : tr ? "Okundu işaretle" : "Mark as read"}</button>
                  {notice.staff && notice.thread_id ? <Link to="/support" onClick={() => void markNotice(notice)} className="text-xs text-primary">{tr ? "Destek kutusunda aç" : "Open support inbox"}</Link> : <Link to="/account" className="text-xs text-primary">{tr ? "Sohbet geçmişi" : "Chat history"}</Link>}
                </div>
              </li>
            ))}
          </ul>
          {visibleItems.length > 0 && <h3 className="mb-2 mt-4 text-xs font-semibold text-muted-foreground">{tr ? "Duyurular" : "Announcements"}</h3>}
          <ul className="space-y-2">
            {visibleItems.map((announcement) => (
              <li key={announcement.id} className="rounded-xl border border-border p-3">
                <p className="flex items-center gap-2 text-sm font-semibold"><Megaphone className="h-4 w-4 text-primary" />{announcement.title}</p>
                <p className="mt-1 whitespace-pre-line text-xs text-muted-foreground">{announcement.body}</p>
                {!seen.includes(announcement.id) && <button type="button" onClick={() => {
                  if (!user) return;
                  const next = [...seen, announcement.id];
                  setSeen(next);
                  localStorage.setItem(`${SEEN_KEY}.${user.id}`, JSON.stringify(next));
                }} className="mt-2 text-xs text-primary">{tr ? "Duyuruyu okudum" : "Mark announcement as read"}</button>}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
