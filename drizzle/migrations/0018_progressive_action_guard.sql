CREATE TABLE public.guard_action_state (user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE, action text NOT NULL CHECK (action IN ('radar','support','checkout')), window_started timestamptz NOT NULL DEFAULT clock_timestamp(), attempts integer NOT NULL DEFAULT 0, last_allowed_at timestamptz, blocked_until timestamptz, strikes integer NOT NULL DEFAULT 0, last_violation_at timestamptz, PRIMARY KEY(user_id,action));
GRANT ALL ON public.guard_action_state TO service_role;
ALTER TABLE public.guard_action_state ENABLE ROW LEVEL SECURITY;
CREATE TABLE public.guard_incidents (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE, action text NOT NULL, level integer NOT NULL, retry_seconds integer NOT NULL, created_at timestamptz NOT NULL DEFAULT clock_timestamp());
CREATE INDEX guard_incidents_created_idx ON public.guard_incidents(created_at DESC);
CREATE INDEX guard_incidents_user_idx ON public.guard_incidents(user_id);
GRANT SELECT ON public.guard_incidents TO authenticated;
GRANT ALL ON public.guard_incidents TO service_role;
ALTER TABLE public.guard_incidents ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Current admins read Guard incidents" ON public.guard_incidents FOR SELECT TO authenticated USING (public.has_role(auth.uid(),'admin'::public.app_role));
CREATE OR REPLACE FUNCTION public.check_action_guard(_action text) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE uid uuid := auth.uid(); s public.guard_action_state%ROWTYPE; t timestamptz; gap_seconds integer; max_actions integer; penalty integer; lvl integer;
BEGIN
 IF uid IS NULL THEN RAISE EXCEPTION 'authentication required' USING ERRCODE='42501'; END IF;
 IF _action NOT IN ('radar','support','checkout') OR _action IS NULL THEN RAISE EXCEPTION 'invalid action'; END IF;
 gap_seconds := CASE _action WHEN 'radar' THEN 10 WHEN 'support' THEN 1 ELSE 5 END;
 max_actions := CASE _action WHEN 'radar' THEN 6 WHEN 'support' THEN 30 ELSE 5 END;
 INSERT INTO public.guard_action_state(user_id,action) VALUES(uid,_action) ON CONFLICT DO NOTHING;
 SELECT * INTO s FROM public.guard_action_state WHERE user_id=uid AND action=_action FOR UPDATE;
 t := clock_timestamp();
 IF s.blocked_until IS NOT NULL AND s.blocked_until > t THEN
  RETURN jsonb_build_object('allowed',false,'retrySeconds',GREATEST(1,ceil(extract(epoch FROM (s.blocked_until-t)))::integer),'level',s.strikes);
 END IF;
 IF s.last_violation_at IS NULL OR s.last_violation_at < t - interval '10 minutes' THEN s.strikes:=0; END IF;
 IF s.window_started < t - interval '1 minute' THEN s.window_started:=t; s.attempts:=0; END IF;
 IF (s.last_allowed_at IS NOT NULL AND s.last_allowed_at > t - make_interval(secs=>gap_seconds)) OR s.attempts >= max_actions THEN
  lvl:=LEAST(s.strikes+1,4);
  penalty:=CASE lvl WHEN 1 THEN 10 WHEN 2 THEN 30 WHEN 3 THEN 120 ELSE 300 END;
  UPDATE public.guard_action_state SET blocked_until=t+make_interval(secs=>penalty),strikes=lvl,last_violation_at=t,window_started=s.window_started,attempts=s.attempts WHERE user_id=uid AND action=_action;
  INSERT INTO public.guard_incidents(user_id,action,level,retry_seconds) VALUES(uid,_action,lvl,penalty);
  RETURN jsonb_build_object('allowed',false,'retrySeconds',penalty,'level',lvl);
 END IF;
 UPDATE public.guard_action_state SET last_allowed_at=t,blocked_until=NULL,strikes=s.strikes,window_started=s.window_started,attempts=s.attempts+1 WHERE user_id=uid AND action=_action;
 RETURN jsonb_build_object('allowed',true,'retrySeconds',0,'level',s.strikes);
END $$;
REVOKE ALL ON FUNCTION public.check_action_guard(text) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.check_action_guard(text) TO authenticated,service_role;