CREATE TABLE public.radar_business_unlocks (
 user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
 place_id text NOT NULL,
 source text NOT NULL,
 month text NOT NULL,
 created_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY(user_id,place_id)
);
CREATE INDEX radar_business_unlocks_user_created_idx ON public.radar_business_unlocks(user_id,created_at DESC);
GRANT SELECT ON public.radar_business_unlocks TO authenticated;
GRANT ALL ON public.radar_business_unlocks TO service_role;
ALTER TABLE public.radar_business_unlocks ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users read own radar unlocks" ON public.radar_business_unlocks FOR SELECT TO authenticated USING (user_id=(select auth.uid()));

CREATE OR REPLACE FUNCTION public.consume_radar_businesses(_place_ids text[])
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public
AS $$
DECLARE
 _uid uuid := auth.uid(); _month text := to_char(now() AT TIME ZONE 'UTC','YYYY-MM');
 _tier text; _limit int; _count int; _extra int; _id text;
 _allowed text[] := ARRAY[]::text[]; _pkg int := 0; _addon int := 0; _blocked int := 0;
BEGIN
 IF _uid IS NULL THEN RAISE EXCEPTION 'not authenticated'; END IF;
 IF _place_ids IS NULL OR cardinality(_place_ids) > 1000 THEN RAISE EXCEPTION 'invalid business list'; END IF;
 IF public.is_staff() THEN
   RETURN jsonb_build_object('allowed',to_jsonb(_place_ids),'packageCharged',0,'addonCharged',0,'blocked',0,'unlimited',true);
 END IF;
 _tier := public.get_my_tier();
 _limit := CASE _tier WHEN 'proPlus' THEN 200 WHEN 'pro' THEN 50 ELSE 10 END;
 INSERT INTO public.radar_monthly_usage(user_id,month,count) VALUES (_uid,_month,0) ON CONFLICT DO NOTHING;
 SELECT count INTO _count FROM public.radar_monthly_usage WHERE user_id=_uid AND month=_month FOR UPDATE;
 INSERT INTO public.user_credits(user_id) VALUES (_uid) ON CONFLICT DO NOTHING;
 SELECT scan_credits INTO _extra FROM public.user_credits WHERE user_id=_uid FOR UPDATE;
 FOR _id IN SELECT DISTINCT ON (x.id) x.id FROM unnest(_place_ids) WITH ORDINALITY AS x(id,ord) WHERE x.id IS NOT NULL AND length(x.id) BETWEEN 1 AND 300 ORDER BY x.id, x.ord LOOP
   NULL;
 END LOOP;
 FOR _id IN SELECT y.id FROM (SELECT DISTINCT ON (x.id) x.id, x.ord FROM unnest(_place_ids) WITH ORDINALITY AS x(id,ord) WHERE x.id IS NOT NULL AND length(x.id) BETWEEN 1 AND 300 ORDER BY x.id, x.ord) y ORDER BY y.ord LOOP
   IF EXISTS(SELECT 1 FROM public.radar_business_unlocks WHERE user_id=_uid AND place_id=_id) THEN
     _allowed := _allowed || _id;
   ELSIF _count < _limit THEN
     INSERT INTO public.radar_business_unlocks(user_id,place_id,source,month) VALUES (_uid,_id,'package',_month);
     _count := _count + 1; _pkg := _pkg + 1; _allowed := _allowed || _id;
   ELSIF _extra > 0 THEN
     INSERT INTO public.radar_business_unlocks(user_id,place_id,source,month) VALUES (_uid,_id,'addon',_month);
     _extra := _extra - 1; _addon := _addon + 1; _allowed := _allowed || _id;
   ELSE
     _blocked := _blocked + 1;
   END IF;
 END LOOP;
 UPDATE public.radar_monthly_usage SET count=_count WHERE user_id=_uid AND month=_month;
 IF _addon > 0 THEN UPDATE public.user_credits SET scan_credits=_extra, updated_at=now() WHERE user_id=_uid; END IF;
 RETURN jsonb_build_object('allowed',to_jsonb(_allowed),'packageCharged',_pkg,'addonCharged',_addon,'blocked',_blocked,'unlimited',false);
END;
$$;
REVOKE EXECUTE ON FUNCTION public.consume_radar_businesses(text[]) FROM public,anon;
GRANT EXECUTE ON FUNCTION public.consume_radar_businesses(text[]) TO authenticated,service_role;

DROP FUNCTION IF EXISTS public.consume_radar_credit(uuid);
REVOKE ALL ON public.radar_credit_transactions FROM authenticated;
COMMENT ON TABLE public.radar_credit_transactions IS 'DEPRECATED: replaced by radar_business_unlocks (one credit per newly unlocked business).';