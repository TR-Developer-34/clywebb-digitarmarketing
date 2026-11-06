CREATE TABLE public.user_credits (
  user_id uuid PRIMARY KEY,
  roam_credits int NOT NULL DEFAULT 0,
  scan_credits int NOT NULL DEFAULT 0,
  view_credits int NOT NULL DEFAULT 0,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.user_credits TO authenticated;
GRANT ALL ON public.user_credits TO service_role;
ALTER TABLE public.user_credits ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users read own credits" ON public.user_credits FOR SELECT TO authenticated USING (auth.uid() = user_id);

ALTER TABLE public.payment_orders ADD COLUMN addon_pack text;
ALTER TABLE public.payment_orders DROP CONSTRAINT payment_orders_tier_check;
ALTER TABLE public.payment_orders ADD CONSTRAINT payment_orders_tier_check CHECK (tier = ANY (ARRAY['pro','proPlus','addon']));

CREATE OR REPLACE FUNCTION public.apply_paid_order(_merchant_oid text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE
  _o public.payment_orders%ROWTYPE;
  _r int := 0; _s int := 0; _v int := 0;
BEGIN
  SELECT * INTO _o FROM public.payment_orders WHERE merchant_oid = _merchant_oid FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'order not found'; END IF;
  IF _o.status = 'paid' THEN RETURN; END IF;
  UPDATE public.payment_orders SET status = 'paid', updated_at = now() WHERE id = _o.id;
  IF _o.tier = 'addon' THEN
    CASE _o.addon_pack
      WHEN 'roam1' THEN _r := 1; WHEN 'roam3' THEN _r := 3; WHEN 'roam5' THEN _r := 5;
      WHEN 'scan10' THEN _s := 10; WHEN 'scan30' THEN _s := 30; WHEN 'scan100' THEN _s := 100;
      WHEN 'view25' THEN _v := 25; WHEN 'view100' THEN _v := 100;
      ELSE RAISE EXCEPTION 'unknown pack';
    END CASE;
    INSERT INTO public.user_credits (user_id, roam_credits, scan_credits, view_credits)
    VALUES (_o.user_id, _r, _s, _v)
    ON CONFLICT (user_id) DO UPDATE SET
      roam_credits = user_credits.roam_credits + _r,
      scan_credits = user_credits.scan_credits + _s,
      view_credits = user_credits.view_credits + _v,
      updated_at = now();
    RETURN;
  END IF;
  INSERT INTO public.subscriptions (user_id, tier, updated_at)
  VALUES (_o.user_id, _o.tier, now())
  ON CONFLICT (user_id) DO UPDATE SET tier = EXCLUDED.tier, updated_at = now();
END; $$;
REVOKE EXECUTE ON FUNCTION public.apply_paid_order(text) FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.consume_discover_view()
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE
  _uid uuid := auth.uid();
  _tier text; _limit int; _month text := to_char(now(), 'YYYY-MM'); _count int; _cred int;
BEGIN
  IF _uid IS NULL THEN RAISE EXCEPTION 'not authenticated'; END IF;
  SELECT COALESCE((SELECT tier FROM public.subscriptions WHERE user_id = _uid), 'free') INTO _tier;
  _limit := CASE _tier WHEN 'proPlus' THEN 12 WHEN 'pro' THEN 8 ELSE 0 END;
  IF public.has_role(_uid, 'moderator') OR public.has_role(_uid, 'admin') THEN
    RETURN jsonb_build_object('allowed', true, 'tier', _tier, 'used', 0, 'limit', 9999, 'remaining', 9999);
  END IF;
  INSERT INTO public.discover_usage (user_id, month, count) VALUES (_uid, _month, 0) ON CONFLICT (user_id, month) DO NOTHING;
  SELECT count INTO _count FROM public.discover_usage WHERE user_id = _uid AND month = _month FOR UPDATE;
  IF _count >= _limit THEN
    UPDATE public.user_credits SET roam_credits = roam_credits - 1, updated_at = now()
    WHERE user_id = _uid AND roam_credits > 0 RETURNING roam_credits INTO _cred;
    IF NOT FOUND THEN
      RETURN jsonb_build_object('allowed', false, 'tier', _tier, 'used', _count, 'limit', _limit, 'remaining', 0);
    END IF;
    RETURN jsonb_build_object('allowed', true, 'tier', _tier, 'used', _count, 'limit', _limit, 'remaining', _cred, 'fromCredit', true);
  END IF;
  UPDATE public.discover_usage SET count = count + 1, updated_at = now() WHERE user_id = _uid AND month = _month RETURNING count INTO _count;
  RETURN jsonb_build_object('allowed', true, 'tier', _tier, 'used', _count, 'limit', _limit, 'remaining', _limit - _count + COALESCE((SELECT roam_credits FROM public.user_credits WHERE user_id = _uid), 0));
END; $$;