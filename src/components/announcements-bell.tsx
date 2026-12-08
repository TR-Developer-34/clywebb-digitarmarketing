import { useEffect, useRef, useState } from 'react';
import { Bell, X, Megaphone, MessageCircle } from 'lucide-react';
import { Link } from '@tanstack/react-router';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { useI18n } from '@/lib/i18n';
export type Announcement = { id: string; title: string; body: string; level: string; published: boolean; created_at: string };
type Notice = { id: string; title: string; body: string; read_at: string | null; thread_id: string | null; created_at: string; staff: boolean };
const SEEN_KEY = 'clywebb.announcements.seen';
export function AnnouncementsBell() {
 const { user, isModerator } = useAuth();
 const { lang } = useI18n();
 const tr = lang === 'tr';
 const [open,setOpen] = useState(false);
 const [items,setItems] = useState<Announcement[]>([]);
 const [notices,setNotices] = useState<Notice[]>([]);
 const [seen,setSeen] = useState<string[]>([]);
 const [error,setError] = useState(false);
 const boxRef = useRef<HTMLDivElement>(null);
 useEffect(() => {
  setOpen(false); setItems([]); setNotices([]);
  if (!user) { setSeen([]); return; }
  try { setSeen(JSON.parse(localStorage.getItem(`${SEEN_KEY}.${user.id}`) ?? '[]')); } catch { setSeen([]); }
 },[user?.id]);
 useEffect(() => {
  if (!user) return;
  let alive = true;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const load = async () => {
   const [announcements, own, staff] = await Promise.all([
    supabase.from('announcements').select('id,title,body,level,published,created_at').eq('published',true).order('created_at',{ascending:false}).limit(20),
    supabase.from('user_notifications').select('id,title,body,read_at,thread_id,created_at').eq('user_id',user.id).order('created_at',{ascending:false}).limit(30),
    isModerator ? supabase.from('moderator_notifications').select('id,title,body,read_at,thread_id,created_at').eq('moderator_id',user.id).order('created_at',{ascending:false}).limit(30) : Promise.resolve({data:[],error:null}),
   ]);
   if (!alive) return;
   setError(Boolean(announcements.error || own.error || staff.error));
   if (!announcements.error) setItems(announcements.data ?? []);
   if (!own.error && !staff.error) setNotices([...(own.data ?? []).map(n=>({...n,staff:false})),...(staff.data ?? []).map(n=>({...n,staff:true}))].sort((a,b)=>b.created_at.localeCompare(a.created_at)));
  };
  const schedule = () => { clearTimeout(timer); timer=setTimeout(() => void load(),150); };
  void load();
  const poll = setInterval(() => void load(),30000);
  const channel = supabase.channel(`notification-bell-${user.id}-${Math.random()}`)
   .on('postgres_changes',{event:'INSERT',schema:'public',table:'announcements'},schedule)
   .on('postgres_changes',{event:'UPDATE',schema:'public',table:'announcements'},schedule)
   .on('postgres_changes',{event:'INSERT',schema:'public',table:'user_notifications',filter:`user_id=eq.${user.id}`},schedule)
   .on('postgres_changes',{event:'UPDATE',schema:'public',table:'user_notifications',filter:`user_id=eq.${user.id}`},schedule);
  if (isModerator) channel.on('postgres_changes',{event:'INSERT',schema:'public',table:'moderator_notifications',filter:`moderator_id=eq.${user.id}`},schedule);
  channel.subscribe(status => { if(status==='SUBSCRIBED') schedule(); });
  window.addEventListener('focus',schedule);
  return () => { alive=false; clearTimeout(timer); clearInterval(poll); window.removeEventListener('focus',schedule); void supabase.removeChannel(channel); };
 },[user?.id,isModerator]);
 useEffect(() => {
  if(!open) return;
  const close = (e:MouseEvent) => { if(boxRef.current&&!boxRef.current.contains(e.target as Node)) setOpen(false); };
  document.addEventListener('mousedown',close);
  return () => document.removeEventListener('mousedown',close);
 },[open]);
 const unread = items.filter(a=>!seen.includes(a.id)).length+notices.filter(n=>!n.read_at).length;
 const markNotice = async(n:Notice) => {
  const {error} = await supabase.from(n.staff?'moderator_notifications':'user_notifications').update({read_at:new Date().toISOString()}).eq('id',n.id);
  if(error) { setError(true); return; }
  setNotices(prev=>prev.map(item=>item.id===n.id?{...item,read_at:new Date().toISOString()}:item));
 };
 return <div className="relative" ref={boxRef}>
 <button type="button" onClick={()=>setOpen(v=>!v)} aria-label={tr?'Bildirimler':'Notifications'} aria-expanded={open} className="relative rounded-lg p-2 hover:bg-muted">
 <Bell className="h-5 w-5"/>{unread>0&&<span className="absolute right-0 top-0 grid h-4 min-w-4 place-items-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground">{unread}</span>}
 </button>
 {open&&<div role="dialog" aria-label="Bildirim kutusu" className="absolute right-0 z-50 mt-2 max-h-[70vh] w-[min(360px,calc(100vw-2rem))] overflow-y-auto rounded-2xl border border-border bg-card p-4 shadow-xl">
 <div className="mb-3 flex items-center justify-between"><h2 className="text-sm font-semibold">{tr?'Bildirimler ve duyurular':'Notifications and announcements'}</h2><button type="button" aria-label="Bildirimleri kapat" onClick={()=>setOpen(false)}><X className="h-4 w-4"/></button></div>
 {error&&<p className="mb-2 text-xs text-destructive">Bildirimler alınamadı; bağlantı yenilendiğinde tekrar denenecek.</p>}
 {!items.length&&!notices.length&&!error&&<p className="py-5 text-center text-xs text-muted-foreground">Henüz bildirim yok.</p>}
 <ul className="space-y-2">{notices.map(n=><li key={n.id} className={`rounded-xl border p-3 ${n.read_at?'border-border':'border-primary/50 bg-primary/5'}`}><p className="flex items-center gap-2 text-sm font-semibold"><MessageCircle className="h-4 w-4 text-primary"/>{n.title}</p><p className="mt-1 whitespace-pre-line text-xs text-muted-foreground">{n.body}</p><div className="mt-2 flex items-center justify-between gap-2"><button type="button" onClick={()=>void markNotice(n)} disabled={Boolean(n.read_at)} className="text-xs text-primary">{n.read_at?'Okundu':'Okundu işaretle'}</button>{n.staff&&n.thread_id&&<Link to="/support" onClick={()=>void markNotice(n)} className="text-xs text-primary">Destek kutusunda aç</Link>}{!n.staff&&<span className="text-[11px] text-muted-foreground">ClyBot üzerinden sohbeti açın</span>}</div></li>)}</ul>
 <h3 className="mb-2 mt-4 text-xs font-semibold text-muted-foreground">Duyurular</h3>
 <ul className="space-y-2">{items.map(a=><li key={a.id} className="rounded-xl border border-border p-3"><p className="flex items-center gap-2 text-sm font-semibold"><Megaphone className="h-4 w-4 text-primary"/>{a.title}</p><p className="mt-1 whitespace-pre-line text-xs text-muted-foreground">{a.body}</p>{!seen.includes(a.id)&&<button type="button" onClick={()=>{const next=[...seen,a.id];setSeen(next);if(user)localStorage.setItem(`${SEEN_KEY}.${user.id}`,JSON.stringify(next));}} className="mt-2 text-xs text-primary">Duyuruyu okudum</button>}</li>)}</ul>
 </div>}
 </div>;
}
