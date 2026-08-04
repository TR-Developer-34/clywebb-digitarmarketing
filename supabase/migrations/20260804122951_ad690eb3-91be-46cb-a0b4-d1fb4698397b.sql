
-- 1) private config for internal job auth
CREATE TABLE IF NOT EXISTS public.private_config (
  key text PRIMARY KEY,
  value text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
REVOKE ALL ON public.private_config FROM anon, authenticated;
GRANT ALL ON public.private_config TO service_role;
ALTER TABLE public.private_config ENABLE ROW LEVEL SECURITY;

INSERT INTO public.private_config (key, value)
VALUES ('refresh_cache_secret', encode(gen_random_bytes(32), 'hex'))
ON CONFLICT (key) DO NOTHING;

-- 2) subscriptions
CREATE TABLE IF NOT EXISTS public.subscriptions (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  tier text NOT NULL DEFAULT 'free' CHECK (tier IN ('free','pro','proPlus')),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.subscriptions TO authenticated;
GRANT ALL ON public.subscriptions TO service_role;
ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users read own subscription or staff read all" ON public.subscriptions;
CREATE POLICY "Users read own subscription or staff read all"
ON public.subscriptions FOR SELECT TO authenticated
USING (auth.uid() = user_id OR public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'moderator'));

-- 3) discover usage
CREATE TABLE IF NOT EXISTS public.discover_usage (
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  month text NOT NULL,
  count integer NOT NULL DEFAULT 0,
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, month)
);
GRANT SELECT ON public.discover_usage TO authenticated;
GRANT ALL ON public.discover_usage TO service_role;
ALTER TABLE public.discover_usage ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users read own discover usage" ON public.discover_usage;
CREATE POLICY "Users read own discover usage"
ON public.discover_usage FOR SELECT TO authenticated
USING (auth.uid() = user_id OR public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'moderator'));

-- 4) tier helpers
CREATE OR REPLACE FUNCTION public.get_my_tier()
RETURNS text LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  SELECT COALESCE((SELECT tier FROM public.subscriptions WHERE user_id = auth.uid()), 'free')
$$;

CREATE OR REPLACE FUNCTION public.set_user_tier(_target uuid, _tier text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'not authenticated'; END IF;
  IF NOT (public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'moderator')) THEN
    RAISE EXCEPTION 'insufficient privileges';
  END IF;
  IF _tier NOT IN ('free','pro','proPlus') THEN RAISE EXCEPTION 'invalid tier'; END IF;
  INSERT INTO public.subscriptions (user_id, tier, updated_at)
  VALUES (_target, _tier, now())
  ON CONFLICT (user_id) DO UPDATE SET tier = EXCLUDED.tier, updated_at = now();
END;
$$;

-- 5) atomic discover quota consumption
CREATE OR REPLACE FUNCTION public.consume_discover_view()
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE
  _uid uuid := auth.uid();
  _tier text;
  _limit int;
  _month text := to_char(now(), 'YYYY-MM');
  _count int;
BEGIN
  IF _uid IS NULL THEN RAISE EXCEPTION 'not authenticated'; END IF;
  SELECT COALESCE((SELECT tier FROM public.subscriptions WHERE user_id = _uid), 'free') INTO _tier;
  _limit := CASE _tier WHEN 'proPlus' THEN 12 WHEN 'pro' THEN 8 ELSE 0 END;

  INSERT INTO public.discover_usage (user_id, month, count)
  VALUES (_uid, _month, 0)
  ON CONFLICT (user_id, month) DO NOTHING;

  SELECT count INTO _count FROM public.discover_usage
  WHERE user_id = _uid AND month = _month FOR UPDATE;

  IF _count >= _limit THEN
    RETURN jsonb_build_object('allowed', false, 'tier', _tier, 'used', _count, 'limit', _limit, 'remaining', 0);
  END IF;

  UPDATE public.discover_usage SET count = count + 1, updated_at = now()
  WHERE user_id = _uid AND month = _month
  RETURNING count INTO _count;

  RETURN jsonb_build_object('allowed', true, 'tier', _tier, 'used', _count, 'limit', _limit, 'remaining', _limit - _count);
END;
$$;

-- 6) lock down execution of SECURITY DEFINER functions to signed-in users only
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, app_role) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, app_role) TO authenticated, service_role;
REVOKE EXECUTE ON FUNCTION public.grant_role(uuid, app_role) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.grant_role(uuid, app_role) TO authenticated, service_role;
REVOKE EXECUTE ON FUNCTION public.revoke_role(uuid, app_role) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.revoke_role(uuid, app_role) TO authenticated, service_role;
REVOKE EXECUTE ON FUNCTION public.request_beta_role() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.request_beta_role() TO authenticated, service_role;
REVOKE EXECUTE ON FUNCTION public.revoke_beta_role() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.revoke_beta_role() TO authenticated, service_role;
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.purge_old_access_logs() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.get_my_tier() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_my_tier() TO authenticated, service_role;
REVOKE EXECUTE ON FUNCTION public.set_user_tier(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.set_user_tier(uuid, text) TO authenticated, service_role;
REVOKE EXECUTE ON FUNCTION public.consume_discover_view() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.consume_discover_view() TO authenticated, service_role;

-- 7) reschedule the AI cache refresh job with the private secret
DO $do$
DECLARE r record;
BEGIN
  FOR r IN SELECT jobname FROM cron.job WHERE command ILIKE '%refresh-ai-cache%' LOOP
    PERFORM cron.unschedule(r.jobname);
  END LOOP;
EXCEPTION WHEN OTHERS THEN NULL;
END
$do$;

SELECT cron.schedule(
  'refresh-ai-cache-6h',
  '0 */6 * * *',
  $cron$
  SELECT net.http_post(
    url := 'https://project--a0687034-b440-4ac5-a8d9-798f03766c6c.lovable.app/api/public/hooks/refresh-ai-cache',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'x-refresh-secret', (SELECT value FROM public.private_config WHERE key = 'refresh_cache_secret')
    ),
    body := '{"source":"pg_cron"}'::jsonb
  );
  $cron$
);
