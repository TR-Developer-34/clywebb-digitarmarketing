ALTER TABLE public.access_logs ADD COLUMN IF NOT EXISTS path text;
ALTER PUBLICATION supabase_realtime ADD TABLE public.announcements;