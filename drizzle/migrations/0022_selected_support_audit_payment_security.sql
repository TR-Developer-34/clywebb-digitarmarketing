CREATE OR REPLACE FUNCTION public.guard_support_thread_update()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
 IF NEW.category IS DISTINCT FROM OLD.category OR NEW.user_id IS DISTINCT FROM OLD.user_id THEN RAISE EXCEPTION 'thread identity is immutable'; END IF;
 IF OLD.status='closed' AND NEW IS DISTINCT FROM OLD THEN RAISE EXCEPTION 'closed support thread is immutable'; END IF;
 IF auth.role()='service_role' THEN RETURN NEW; END IF;
 IF public.can_handle_support(OLD.category) THEN RETURN NEW; END IF;
 IF OLD.user_id IS DISTINCT FROM auth.uid() THEN RAISE EXCEPTION 'support speciality required'; END IF;
 IF NEW.assigned_to IS DISTINCT FROM OLD.assigned_to THEN RAISE EXCEPTION 'not allowed to assign thread'; END IF;
 IF NEW.status IS DISTINCT FROM OLD.status AND NEW.status NOT IN ('escalated','closed') THEN RAISE EXCEPTION 'invalid status change'; END IF;
 RETURN NEW;
END; $$;

CREATE OR REPLACE FUNCTION public.guard_support_thread_insert()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
 IF auth.role()='service_role' OR public.can_handle_support(NEW.category) THEN RETURN NEW; END IF;
 IF NEW.user_id IS DISTINCT FROM auth.uid() OR NEW.assigned_to IS NOT NULL OR NEW.status <> 'bot' THEN RAISE EXCEPTION 'invalid initial support state'; END IF;
 RETURN NEW;
END; $$;
CREATE TRIGGER guard_support_thread_insert BEFORE INSERT ON public.support_threads FOR EACH ROW EXECUTE FUNCTION public.guard_support_thread_insert();

CREATE OR REPLACE FUNCTION public.guard_support_message_insert()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE _status text;
BEGIN
 SELECT status INTO _status FROM public.support_threads WHERE id=NEW.thread_id FOR UPDATE;
 IF NOT FOUND OR _status='closed' THEN RAISE EXCEPTION 'support thread is closed or unavailable'; END IF;
 NEW.created_at := clock_timestamp();
 RETURN NEW;
END; $$;
CREATE TRIGGER guard_support_message_insert BEFORE INSERT ON public.support_messages FOR EACH ROW EXECUTE FUNCTION public.guard_support_message_insert();

CREATE OR REPLACE FUNCTION public.support_transition(_thread_id uuid, _action text, _text text DEFAULT NULL)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE _thread public.support_threads%ROWTYPE; _staff boolean;
BEGIN
 IF auth.uid() IS NULL THEN RAISE EXCEPTION 'not authenticated'; END IF;
 SELECT * INTO _thread FROM public.support_threads WHERE id=_thread_id FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'support thread unavailable'; END IF;
 _staff := public.can_handle_support(_thread.category);
 IF _action IN ('close','reply') THEN
  IF NOT _staff THEN RAISE EXCEPTION 'support speciality required'; END IF;
 ELSIF _action='escalate' THEN
  IF _thread.user_id IS DISTINCT FROM auth.uid() THEN RAISE EXCEPTION 'support thread unavailable'; END IF;
 ELSE RAISE EXCEPTION 'invalid support action'; END IF;
 IF _thread.status='closed' THEN
  IF _action='close' THEN RETURN jsonb_build_object('ok',true,'changed',false); END IF;
  RAISE EXCEPTION 'support thread is closed';
 END IF;
 IF _action='reply' THEN
  IF _text IS NULL OR length(btrim(_text)) NOT BETWEEN 1 AND 4000 THEN RAISE EXCEPTION 'invalid support message'; END IF;
  INSERT INTO public.support_messages(thread_id,role,content,author_id) VALUES (_thread_id,'moderator',btrim(_text),auth.uid());
  UPDATE public.support_threads SET status='moderator',assigned_to=auth.uid(),last_message_at=clock_timestamp() WHERE id=_thread_id;
 ELSIF _action='close' THEN
  INSERT INTO public.support_messages(thread_id,role,content,author_id) VALUES (_thread_id,'system','Sohbet yetkili tarafından kapatıldı.',auth.uid());
  UPDATE public.support_threads SET status='closed',last_message_at=clock_timestamp() WHERE id=_thread_id;
 ELSE
  IF _thread.status IN ('escalated','moderator') THEN RETURN jsonb_build_object('ok',true,'changed',false); END IF;
  INSERT INTO public.support_messages(thread_id,role,content,author_id) VALUES (_thread_id,'system','Sohbet yetkili moderatöre aktarıldı.',auth.uid());
  UPDATE public.support_threads SET status='escalated',last_message_at=clock_timestamp() WHERE id=_thread_id;
 END IF;
 RETURN jsonb_build_object('ok',true,'changed',true);
END; $$;
REVOKE ALL ON FUNCTION public.support_transition(uuid,text,text) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.support_transition(uuid,text,text) TO authenticated,service_role;

DROP POLICY "Own speciality or admin reads" ON public.moderator_support_assignments;
CREATE POLICY "Current speciality owner or admin reads" ON public.moderator_support_assignments FOR SELECT TO authenticated USING (public.has_role(auth.uid(),'admin') OR (moderator_id=auth.uid() AND public.has_role(auth.uid(),'moderator')));

REVOKE SELECT ON public.payment_orders FROM authenticated,anon;
REVOKE SELECT (provider_order_id) ON public.payment_orders FROM authenticated,anon;
GRANT SELECT (id,user_id,merchant_oid,provider,tier,amount_try,status,failed_reason,created_at,updated_at,addon_pack) ON public.payment_orders TO authenticated;

DROP POLICY "Users insert own access logs" ON public.access_logs;
REVOKE INSERT ON public.access_logs FROM authenticated,anon;

CREATE OR REPLACE FUNCTION public.purge_old_access_logs()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
 DELETE FROM public.access_logs WHERE user_id=NEW.user_id AND created_at < now()-interval '3 months';
 RETURN NULL;
END; $$;
DROP TRIGGER trg_purge_old_access_logs ON public.access_logs;
CREATE TRIGGER trg_purge_old_access_logs AFTER INSERT ON public.access_logs FOR EACH ROW EXECUTE FUNCTION public.purge_old_access_logs();