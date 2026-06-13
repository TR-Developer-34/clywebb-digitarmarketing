
CREATE TABLE public.access_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  action text NOT NULL,
  ip_address text,
  country text,
  region text,
  city text,
  latitude double precision,
  longitude double precision,
  user_agent text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX access_logs_user_created_idx ON public.access_logs(user_id, created_at DESC);
CREATE INDEX access_logs_created_idx ON public.access_logs(created_at);

GRANT SELECT, INSERT ON public.access_logs TO authenticated;
GRANT ALL ON public.access_logs TO service_role;

ALTER TABLE public.access_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users insert own access logs"
  ON public.access_logs FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users read own or staff reads all"
  ON public.access_logs FOR SELECT TO authenticated
  USING (
    auth.uid() = user_id
    OR public.has_role(auth.uid(), 'admin'::app_role)
    OR public.has_role(auth.uid(), 'moderator'::app_role)
  );

-- Retention: drop rows older than 3 months on every insert
CREATE OR REPLACE FUNCTION public.purge_old_access_logs()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  DELETE FROM public.access_logs WHERE created_at < now() - interval '3 months';
  RETURN NULL;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.purge_old_access_logs() FROM PUBLIC, authenticated, anon;

CREATE TRIGGER trg_purge_old_access_logs
AFTER INSERT ON public.access_logs
FOR EACH STATEMENT EXECUTE FUNCTION public.purge_old_access_logs();
