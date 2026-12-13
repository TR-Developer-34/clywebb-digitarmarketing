CREATE TABLE public.radar_monthly_usage (
 user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
 month text NOT NULL,
 count integer NOT NULL DEFAULT 0,
 PRIMARY KEY(user_id,month)
);
GRANT SELECT ON public.radar_monthly_usage TO authenticated;
GRANT ALL ON public.radar_monthly_usage TO service_role;
ALTER TABLE public.radar_monthly_usage ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users read own radar usage" ON public.radar_monthly_usage FOR SELECT TO authenticated USING (user_id=(select auth.uid()));

CREATE TABLE public.radar_credit_transactions (
 id uuid PRIMARY KEY,
 user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
 month text NOT NULL,
 source text NOT NULL,
 amount integer NOT NULL DEFAULT 1,
 created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX radar_credit_transactions_user_created_idx ON public.radar_credit_transactions(user_id,created_at DESC);
GRANT SELECT ON public.radar_credit_transactions TO authenticated;
GRANT ALL ON public.radar_credit_transactions TO service_role;
ALTER TABLE public.radar_credit_transactions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users read own radar transactions" ON public.radar_credit_transactions FOR SELECT TO authenticated USING (user_id=(select auth.uid()));

CREATE OR REPLACE FUNCTION public.get_my_radar_credits()
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public
AS $$
DECLARE _uid uuid := auth.uid(); _tier text; _limit int; _used int; _extra int; _staff boolean;
BEGIN
 IF _uid IS NULL THEN RAISE EXCEPTION 'not authenticated'; END IF;
 _tier := public.get_my_tier(); _staff := public.is_staff();
 _limit := CASE _tier WHEN 'proPlus' THEN 200 WHEN 'pro' THEN 50 ELSE 10 END;
 SELECT coalesce((SELECT count FROM public.radar_monthly_usage WHERE user_id=_uid AND month=to_char(now() AT TIME ZONE 'UTC','YYYY-MM')),0) INTO _used;
 SELECT coalesce((SELECT scan_credits FROM public.user_credits WHERE user_id=_uid),0) INTO _extra;
 RETURN jsonb_build_object('tier',_tier,'limit',_limit,'used',_used,'packageRemaining',greatest(0,_limit-_used),'addonRemaining',_extra,'remaining',greatest(0,_limit-_used)+_extra,'unlimited',_staff,'month',to_char(now() AT TIME ZONE 'UTC','YYYY-MM'));
END;
$$;
REVOKE EXECUTE ON FUNCTION public.get_my_radar_credits() FROM public,anon;
GRANT EXECUTE ON FUNCTION public.get_my_radar_credits() TO authenticated,service_role;

CREATE OR REPLACE FUNCTION public.consume_radar_credit(_scan_id uuid)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public
AS $$
DECLARE _uid uuid := auth.uid(); _tier text; _limit int; _count int; _extra int; _source text; _month text := to_char(now() AT TIME ZONE 'UTC','YYYY-MM');
BEGIN
 IF _uid IS NULL THEN RAISE EXCEPTION 'not authenticated'; END IF;
 IF _scan_id IS NULL THEN RAISE EXCEPTION 'scan identifier required'; END IF;
 IF public.is_staff() THEN RETURN jsonb_build_object('allowed',true,'source','unlimited'); END IF;
 INSERT INTO public.radar_monthly_usage(user_id,month,count) VALUES (_uid,_month,0) ON CONFLICT DO NOTHING;
 SELECT count INTO _count FROM public.radar_monthly_usage WHERE user_id=_uid AND month=_month FOR UPDATE;
 IF EXISTS(SELECT 1 FROM public.radar_credit_transactions WHERE id=_scan_id AND user_id=_uid) THEN
   RETURN jsonb_build_object('allowed',true,'repeated',true);
 END IF;
 _tier := public.get_my_tier();
 _limit := CASE _tier WHEN 'proPlus' THEN 200 WHEN 'pro' THEN 50 ELSE 10 END;
 IF _count < _limit THEN
   UPDATE public.radar_monthly_usage SET count=count+1 WHERE user_id=_uid AND month=_month;
   _source := 'package';
 ELSE
   UPDATE public.user_credits SET scan_credits=scan_credits-1,updated_at=now() WHERE user_id=_uid AND scan_credits>0 RETURNING scan_credits INTO _extra;
   IF NOT FOUND THEN RETURN jsonb_build_object('allowed',false); END IF;
   _source := 'addon';
 END IF;
 INSERT INTO public.radar_credit_transactions(id,user_id,month,source,amount) VALUES (_scan_id,_uid,_month,_source,1);
 RETURN jsonb_build_object('allowed',true,'source',_source);
END;
$$;
REVOKE EXECUTE ON FUNCTION public.consume_radar_credit(uuid) FROM public,anon;
GRANT EXECUTE ON FUNCTION public.consume_radar_credit(uuid) TO authenticated,service_role;