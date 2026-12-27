CREATE OR REPLACE FUNCTION public.guard_support_thread_update()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
 IF NEW.category IS DISTINCT FROM OLD.category OR NEW.user_id IS DISTINCT FROM OLD.user_id THEN RAISE EXCEPTION 'thread identity is immutable'; END IF;
 IF OLD.status='closed' AND NEW IS DISTINCT FROM OLD THEN RAISE EXCEPTION 'closed support thread is immutable'; END IF;
 -- Queue order is never caller-chosen: it always equals the newest stored message time.
 NEW.created_at := OLD.created_at;
 NEW.last_message_at := COALESCE((SELECT max(m.created_at) FROM public.support_messages m WHERE m.thread_id=OLD.id), OLD.last_message_at);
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
 NEW.created_at := clock_timestamp();
 NEW.last_message_at := NEW.created_at;
 IF auth.role()='service_role' OR public.can_handle_support(NEW.category) THEN RETURN NEW; END IF;
 IF NEW.user_id IS DISTINCT FROM auth.uid() OR NEW.assigned_to IS NOT NULL OR NEW.status <> 'bot' THEN RAISE EXCEPTION 'invalid initial support state'; END IF;
 RETURN NEW;
END; $$;