ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS kvkk_accepted_at timestamptz;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS kvkk_version text;

CREATE TABLE IF NOT EXISTS public.kvkk_actions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  target_user uuid NOT NULL,
  actor uuid NOT NULL,
  action text NOT NULL,
  note text,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.kvkk_actions TO authenticated;
GRANT ALL ON public.kvkk_actions TO service_role;
ALTER TABLE public.kvkk_actions ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "staff read kvkk actions" ON public.kvkk_actions;
CREATE POLICY "staff read kvkk actions" ON public.kvkk_actions FOR SELECT TO authenticated
USING (public.has_role(auth.uid(),'moderator') OR public.has_role(auth.uid(),'admin'));

CREATE OR REPLACE FUNCTION public.accept_kvkk(_version text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'not authenticated'; END IF;
  UPDATE public.profiles SET kvkk_accepted_at = now(), kvkk_version = _version
  WHERE id = auth.uid() AND kvkk_accepted_at IS NULL;
END; $$;
REVOKE ALL ON FUNCTION public.accept_kvkk(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.accept_kvkk(text) TO authenticated;

CREATE OR REPLACE FUNCTION public.kvkk_correct_profile(_target uuid, _full_name text, _phone text, _city text, _company text, _website text, _note text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF auth.uid() IS NULL OR NOT (public.has_role(auth.uid(),'moderator') OR public.has_role(auth.uid(),'admin')) THEN
    RAISE EXCEPTION 'insufficient privileges'; END IF;
  UPDATE public.profiles SET full_name=_full_name, phone=_phone, city=_city, company=_company, website=_website WHERE id=_target;
  INSERT INTO public.kvkk_actions(target_user, actor, action, note) VALUES (_target, auth.uid(), 'correct', _note);
END; $$;
REVOKE ALL ON FUNCTION public.kvkk_correct_profile(uuid,text,text,text,text,text,text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.kvkk_correct_profile(uuid,text,text,text,text,text,text) TO authenticated;

CREATE OR REPLACE FUNCTION public.kvkk_erase_user(_target uuid, _note text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF auth.uid() IS NULL OR NOT (public.has_role(auth.uid(),'moderator') OR public.has_role(auth.uid(),'admin')) THEN
    RAISE EXCEPTION 'insufficient privileges'; END IF;
  IF _target = auth.uid() THEN RAISE EXCEPTION 'cannot erase own data'; END IF;
  UPDATE public.profiles SET full_name='Silinmiş kullanıcı', phone=NULL, city=NULL, company=NULL, website=NULL, bio=NULL, avatar_url=NULL WHERE id=_target;
  DELETE FROM public.access_logs WHERE user_id=_target;
  DELETE FROM public.crm_leads WHERE user_id=_target;
  INSERT INTO public.kvkk_actions(target_user, actor, action, note) VALUES (_target, auth.uid(), 'erase', _note);
END; $$;
REVOKE ALL ON FUNCTION public.kvkk_erase_user(uuid,text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.kvkk_erase_user(uuid,text) TO authenticated;

CREATE OR REPLACE FUNCTION public.kvkk_log_action(_target uuid, _action text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF auth.uid() IS NULL OR NOT (public.has_role(auth.uid(),'moderator') OR public.has_role(auth.uid(),'admin')) THEN
    RAISE EXCEPTION 'insufficient privileges'; END IF;
  IF _action NOT IN ('view','export') THEN RAISE EXCEPTION 'invalid action'; END IF;
  INSERT INTO public.kvkk_actions(target_user, actor, action) VALUES (_target, auth.uid(), _action);
END; $$;
REVOKE ALL ON FUNCTION public.kvkk_log_action(uuid,text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.kvkk_log_action(uuid,text) TO authenticated;