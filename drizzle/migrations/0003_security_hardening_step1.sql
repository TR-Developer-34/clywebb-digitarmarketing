-- 1) Admin role (keep moderator)
INSERT INTO public.user_roles (user_id, role)
SELECT id, 'admin'::app_role FROM auth.users WHERE lower(email) = 'mustafaeenesozkaya@gmail.com'
ON CONFLICT DO NOTHING;

-- 2) payment_orders: no client writes
DROP POLICY IF EXISTS "own orders insert" ON public.payment_orders;
REVOKE INSERT, UPDATE, DELETE ON public.payment_orders FROM authenticated, anon;

-- 3) grant_role / revoke_role
CREATE OR REPLACE FUNCTION public.grant_role(_target uuid, _role app_role)
 RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $$
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'not authenticated'; END IF;
  IF NOT (public.has_role(auth.uid(), 'moderator'::app_role) OR public.has_role(auth.uid(), 'admin'::app_role)) THEN
    RAISE EXCEPTION 'insufficient privileges';
  END IF;
  IF _role NOT IN ('beta'::app_role, 'moderator'::app_role) THEN
    RAISE EXCEPTION 'role not grantable via this function';
  END IF;
  IF _role = 'moderator'::app_role AND NOT public.has_role(auth.uid(), 'admin'::app_role) THEN
    RAISE EXCEPTION 'only admin can manage moderators';
  END IF;
  INSERT INTO public.user_roles (user_id, role) VALUES (_target, _role) ON CONFLICT DO NOTHING;
END;
$$;

CREATE OR REPLACE FUNCTION public.revoke_role(_target uuid, _role app_role)
 RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $$
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'not authenticated'; END IF;
  IF NOT (public.has_role(auth.uid(), 'moderator'::app_role) OR public.has_role(auth.uid(), 'admin'::app_role)) THEN
    RAISE EXCEPTION 'insufficient privileges';
  END IF;
  IF _role NOT IN ('beta'::app_role, 'moderator'::app_role) THEN
    RAISE EXCEPTION 'role not revocable via this function';
  END IF;
  IF _role = 'moderator'::app_role AND NOT public.has_role(auth.uid(), 'admin'::app_role) THEN
    RAISE EXCEPTION 'only admin can manage moderators';
  END IF;
  DELETE FROM public.user_roles WHERE user_id = _target AND role = _role;
END;
$$;

-- 4) set_user_tier
CREATE OR REPLACE FUNCTION public.set_user_tier(_target uuid, _tier text)
 RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $$
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'not authenticated'; END IF;
  IF NOT (public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'moderator')) THEN
    RAISE EXCEPTION 'insufficient privileges';
  END IF;
  IF _target = auth.uid() AND NOT public.has_role(auth.uid(),'admin') THEN
    RAISE EXCEPTION 'cannot change own tier';
  END IF;
  IF _tier NOT IN ('free','pro','proPlus') THEN RAISE EXCEPTION 'invalid tier'; END IF;
  INSERT INTO public.subscriptions (user_id, tier, updated_at)
  VALUES (_target, _tier, now())
  ON CONFLICT (user_id) DO UPDATE SET tier = EXCLUDED.tier, updated_at = now();
END;
$$;

-- 5) handle_new_user
CREATE OR REPLACE FUNCTION public.handle_new_user()
 RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)))
  on conflict (id) do nothing;
  insert into public.user_roles (user_id, role) values (new.id, 'user')
  on conflict do nothing;
  return new;
end;
$$;

-- 6) support_threads guard
CREATE OR REPLACE FUNCTION public.guard_support_thread_update()
 RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $$
BEGIN
  IF auth.uid() IS NULL
     OR public.has_role(auth.uid(),'moderator'::app_role)
     OR public.has_role(auth.uid(),'admin'::app_role) THEN
    RETURN NEW;
  END IF;
  IF NEW.user_id IS DISTINCT FROM OLD.user_id OR NEW.assigned_to IS DISTINCT FROM OLD.assigned_to THEN
    RAISE EXCEPTION 'not allowed to change thread ownership';
  END IF;
  IF NEW.status IS DISTINCT FROM OLD.status AND NEW.status NOT IN ('escalated','closed') THEN
    RAISE EXCEPTION 'invalid status change';
  END IF;
  RETURN NEW;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.guard_support_thread_update() FROM PUBLIC, anon, authenticated;
DROP TRIGGER IF EXISTS guard_support_thread_update ON public.support_threads;
CREATE TRIGGER guard_support_thread_update BEFORE UPDATE ON public.support_threads
  FOR EACH ROW EXECUTE FUNCTION public.guard_support_thread_update();

-- 7) rate limits
CREATE TABLE IF NOT EXISTS public.rate_limits (
  user_id uuid NOT NULL,
  bucket text NOT NULL,
  window_start timestamptz NOT NULL,
  count integer NOT NULL DEFAULT 0,
  PRIMARY KEY (user_id, bucket, window_start)
);
REVOKE ALL ON public.rate_limits FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.rate_limits TO service_role;
ALTER TABLE public.rate_limits ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.check_rate_limit(_user uuid, _bucket text, _max int, _window_seconds int)
 RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $$
DECLARE
  _ws timestamptz := to_timestamp(floor(extract(epoch FROM now()) / _window_seconds) * _window_seconds);
  _c int;
BEGIN
  INSERT INTO public.rate_limits (user_id, bucket, window_start, count)
  VALUES (_user, _bucket, _ws, 1)
  ON CONFLICT (user_id, bucket, window_start) DO UPDATE SET count = public.rate_limits.count + 1
  RETURNING count INTO _c;
  IF random() < 0.01 THEN
    DELETE FROM public.rate_limits WHERE window_start < now() - interval '1 day';
  END IF;
  RETURN _c <= _max;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.check_rate_limit(uuid, text, int, int) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.check_rate_limit(uuid, text, int, int) TO service_role;