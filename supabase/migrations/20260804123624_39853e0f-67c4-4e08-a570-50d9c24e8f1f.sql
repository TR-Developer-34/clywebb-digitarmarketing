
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
  _limit := CASE _tier WHEN 'proPlus' THEN 12 WHEN 'pro' THEN 6 ELSE 0 END;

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

REVOKE EXECUTE ON FUNCTION public.consume_discover_view() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.consume_discover_view() TO authenticated, service_role;
