ALTER TABLE public.payment_orders
  ADD COLUMN IF NOT EXISTS refunded_at timestamptz,
  ADD COLUMN IF NOT EXISTS refund_checked_at timestamptz;

ALTER TABLE public.payment_orders DROP CONSTRAINT IF EXISTS payment_orders_status_check;
ALTER TABLE public.payment_orders ADD CONSTRAINT payment_orders_status_check
  CHECK (status = ANY (ARRAY['pending'::text, 'paid'::text, 'failed'::text, 'refunded'::text]));

CREATE INDEX IF NOT EXISTS payment_orders_addon_refund_check_idx
  ON public.payment_orders (user_id, refund_checked_at)
  WHERE tier = 'addon' AND status = 'paid';

ALTER TABLE public.user_credits
  ADD COLUMN IF NOT EXISTS roam_debt integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS scan_debt integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS view_debt integer NOT NULL DEFAULT 0;

CREATE OR REPLACE FUNCTION public.addon_pack_amounts(_pack text, OUT _r int, OUT _s int, OUT _v int)
LANGUAGE plpgsql IMMUTABLE SET search_path TO 'public' AS $$
BEGIN
  _r := 0; _s := 0; _v := 0;
  CASE _pack
    WHEN 'roam1' THEN _r := 1; WHEN 'roam3' THEN _r := 3; WHEN 'roam5' THEN _r := 5;
    WHEN 'scan10' THEN _s := 10; WHEN 'scan30' THEN _s := 30; WHEN 'scan100' THEN _s := 100;
    WHEN 'view25' THEN _v := 25; WHEN 'view100' THEN _v := 100;
    ELSE RAISE EXCEPTION 'unknown pack';
  END CASE;
END; $$;
REVOKE ALL ON FUNCTION public.addon_pack_amounts(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.addon_pack_amounts(text) TO service_role;

CREATE OR REPLACE FUNCTION public.apply_paid_order(_merchant_oid text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $function$
DECLARE
  _o public.payment_orders%ROWTYPE;
  _r int; _s int; _v int;
BEGIN
  SELECT * INTO _o FROM public.payment_orders WHERE merchant_oid = _merchant_oid FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'order not found'; END IF;
  IF _o.status IN ('paid', 'refunded') THEN RETURN; END IF;
  UPDATE public.payment_orders SET status = 'paid', updated_at = now() WHERE id = _o.id;
  IF _o.tier = 'addon' THEN
    SELECT a._r, a._s, a._v INTO _r, _s, _v FROM public.addon_pack_amounts(_o.addon_pack) a;
    INSERT INTO public.user_credits (user_id) VALUES (_o.user_id) ON CONFLICT (user_id) DO NOTHING;
    -- Credits spent before an earlier refund are settled out of the new purchase first.
    UPDATE public.user_credits SET
      roam_credits = roam_credits + _r - LEAST(_r, roam_debt), roam_debt = roam_debt - LEAST(_r, roam_debt),
      scan_credits = scan_credits + _s - LEAST(_s, scan_debt), scan_debt = scan_debt - LEAST(_s, scan_debt),
      view_credits = view_credits + _v - LEAST(_v, view_debt), view_debt = view_debt - LEAST(_v, view_debt),
      updated_at = now()
    WHERE user_id = _o.user_id;
    RETURN;
  END IF;
  INSERT INTO public.subscriptions (user_id, tier, updated_at)
  VALUES (_o.user_id, _o.tier, now())
  ON CONFLICT (user_id) DO UPDATE SET tier = EXCLUDED.tier, updated_at = now();
END; $function$;
REVOKE ALL ON FUNCTION public.apply_paid_order(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.apply_paid_order(text) TO service_role;

CREATE OR REPLACE FUNCTION public.reverse_refunded_addon_order(_merchant_oid text, _reason text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $function$
DECLARE
  _o public.payment_orders%ROWTYPE;
  _c public.user_credits%ROWTYPE;
  _r int; _s int; _v int;
BEGIN
  SELECT * INTO _o FROM public.payment_orders WHERE merchant_oid = _merchant_oid FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'order not found'; END IF;
  IF _o.status = 'refunded' THEN RETURN jsonb_build_object('changed', false); END IF;
  IF _o.status <> 'paid' OR _o.tier <> 'addon' THEN RAISE EXCEPTION 'order is not a paid add-on'; END IF;
  SELECT a._r, a._s, a._v INTO _r, _s, _v FROM public.addon_pack_amounts(_o.addon_pack) a;
  INSERT INTO public.user_credits (user_id) VALUES (_o.user_id) ON CONFLICT (user_id) DO NOTHING;
  SELECT * INTO _c FROM public.user_credits WHERE user_id = _o.user_id FOR UPDATE;
  UPDATE public.user_credits SET
    roam_credits = roam_credits - LEAST(_r, GREATEST(roam_credits, 0)), roam_debt = roam_debt + _r - LEAST(_r, GREATEST(roam_credits, 0)),
    scan_credits = scan_credits - LEAST(_s, GREATEST(scan_credits, 0)), scan_debt = scan_debt + _s - LEAST(_s, GREATEST(scan_credits, 0)),
    view_credits = view_credits - LEAST(_v, GREATEST(view_credits, 0)), view_debt = view_debt + _v - LEAST(_v, GREATEST(view_credits, 0)),
    updated_at = now()
  WHERE user_id = _o.user_id;
  UPDATE public.payment_orders SET status = 'refunded', refunded_at = now(), refund_checked_at = now(),
    failed_reason = left(COALESCE(_reason, 'refund'), 300), updated_at = now()
  WHERE id = _o.id;
  RETURN jsonb_build_object('changed', true,
    'removed', jsonb_build_object('roam', LEAST(_r, GREATEST(_c.roam_credits, 0)), 'scan', LEAST(_s, GREATEST(_c.scan_credits, 0)), 'view', LEAST(_v, GREATEST(_c.view_credits, 0))),
    'owed', jsonb_build_object('roam', _r - LEAST(_r, GREATEST(_c.roam_credits, 0)), 'scan', _s - LEAST(_s, GREATEST(_c.scan_credits, 0)), 'view', _v - LEAST(_v, GREATEST(_c.view_credits, 0))));
END; $function$;
REVOKE ALL ON FUNCTION public.reverse_refunded_addon_order(text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.reverse_refunded_addon_order(text, text) TO service_role;