REVOKE INSERT, UPDATE ON public.profiles FROM authenticated, anon;
GRANT INSERT (id, full_name, avatar_url, company, phone, city, website, bio) ON public.profiles TO authenticated;
GRANT UPDATE (full_name, avatar_url, company, phone, city, website, bio) ON public.profiles TO authenticated;
CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
 SELECT EXISTS (SELECT 1 FROM public.user_roles r WHERE r.user_id = _user_id AND r.role = _role)
 AND (auth.role() = 'service_role' OR _user_id = auth.uid() OR EXISTS (
 SELECT 1 FROM public.user_roles caller WHERE caller.user_id = auth.uid() AND caller.role IN ('admin'::public.app_role, 'moderator'::public.app_role)));
$$;
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated, service_role;
CREATE OR REPLACE FUNCTION public.approve_order(_merchant_oid text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE _owner uuid;
BEGIN
 IF auth.uid() IS NULL THEN RAISE EXCEPTION 'not authenticated'; END IF;
 IF NOT (public.has_role(auth.uid(),'moderator') OR public.has_role(auth.uid(),'admin')) THEN
 RAISE EXCEPTION 'insufficient privileges'; END IF;
 SELECT user_id INTO _owner FROM public.payment_orders WHERE merchant_oid = _merchant_oid FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'order not found'; END IF;
 IF _owner = auth.uid() THEN RAISE EXCEPTION 'cannot approve own purchase'; END IF;
 PERFORM public.apply_paid_order(_merchant_oid);
END; $$;
REVOKE EXECUTE ON FUNCTION public.approve_order(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.approve_order(text) TO authenticated;
REVOKE EXECUTE ON FUNCTION public.apply_paid_order(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.apply_paid_order(text) TO service_role;
ALTER TABLE public.payment_orders ADD COLUMN IF NOT EXISTS provider_order_id text;
CREATE UNIQUE INDEX IF NOT EXISTS payment_orders_provider_reference ON public.payment_orders(provider, provider_order_id) WHERE provider_order_id IS NOT NULL;