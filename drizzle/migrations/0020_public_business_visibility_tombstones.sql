CREATE OR REPLACE FUNCTION public.get_business_visibility()
RETURNS TABLE(business_id text, hidden boolean, deleted boolean)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$ SELECT o.business_id, o.hidden, o.deleted FROM public.business_overrides o WHERE o.hidden OR o.deleted $$;
REVOKE ALL ON FUNCTION public.get_business_visibility() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_business_visibility() TO anon, authenticated, service_role;