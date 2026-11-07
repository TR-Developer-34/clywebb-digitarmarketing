DROP POLICY IF EXISTS "Signed-in users read business overrides" ON public.business_overrides;
CREATE POLICY "Staff read business overrides" ON public.business_overrides FOR SELECT TO authenticated
USING (public.has_role(auth.uid(), 'moderator') OR public.has_role(auth.uid(), 'admin'));

CREATE OR REPLACE FUNCTION public.get_business_overrides()
RETURNS TABLE(business_id text, name text, industry text, city text, phone text, email text, hidden boolean, deleted boolean)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  SELECT o.business_id, o.name, o.industry, o.city,
    CASE WHEN public.get_my_tier() = 'proPlus' THEN o.phone END,
    CASE WHEN public.get_my_tier() = 'proPlus' THEN o.email END,
    o.hidden, o.deleted
  FROM public.business_overrides o
  WHERE auth.uid() IS NOT NULL
$$;
REVOKE EXECUTE ON FUNCTION public.get_business_overrides() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_business_overrides() TO authenticated;