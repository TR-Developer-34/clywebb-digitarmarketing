CREATE OR REPLACE FUNCTION public.get_business_overrides()
RETURNS TABLE(business_id text, name text, industry text, city text, phone text, email text, hidden boolean, deleted boolean)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  WITH access AS (
    SELECT (select auth.uid()) AS uid, (select public.is_staff()) AS staff,
      (select public.get_my_tier()) = 'proPlus' AS contacts
  )
  SELECT o.business_id,
    CASE WHEN a.staff OR NOT (o.hidden OR o.deleted) THEN o.name END,
    CASE WHEN a.staff OR NOT (o.hidden OR o.deleted) THEN o.industry END,
    CASE WHEN a.staff OR NOT (o.hidden OR o.deleted) THEN o.city END,
    CASE WHEN a.contacts AND (a.staff OR NOT (o.hidden OR o.deleted)) THEN o.phone END,
    CASE WHEN a.contacts AND (a.staff OR NOT (o.hidden OR o.deleted)) THEN o.email END,
    o.hidden, o.deleted
  FROM public.business_overrides o CROSS JOIN access a
  WHERE a.uid IS NOT NULL
$$;
REVOKE EXECUTE ON FUNCTION public.get_business_overrides() FROM public, anon;
GRANT EXECUTE ON FUNCTION public.get_business_overrides() TO authenticated, service_role;
COMMENT ON FUNCTION public.get_business_overrides() IS 'Hidden/deleted rows are visibility-only tombstones for nonstaff; details require current staff membership, contacts also require Pro Plus.';

ALTER POLICY "own notifications select" ON public.moderator_notifications TO authenticated
USING (moderator_id = (select auth.uid()) AND (select public.is_staff()));
ALTER POLICY "own notifications update" ON public.moderator_notifications TO authenticated
USING (moderator_id = (select auth.uid()) AND (select public.is_staff()))
WITH CHECK (moderator_id = (select auth.uid()) AND (select public.is_staff()));

CREATE OR REPLACE FUNCTION public.grant_role(_target uuid, _role public.app_role)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'not authenticated'; END IF;
  IF NOT (public.has_role(auth.uid(), 'moderator'::public.app_role) OR public.has_role(auth.uid(), 'admin'::public.app_role)) THEN
    RAISE EXCEPTION 'insufficient privileges';
  END IF;
  IF _target = auth.uid() THEN
    RAISE EXCEPTION 'cannot grant own role' USING ERRCODE = '42501';
  END IF;
  IF _role NOT IN ('beta'::public.app_role, 'moderator'::public.app_role) THEN
    RAISE EXCEPTION 'role not grantable via this function';
  END IF;
  IF _role = 'moderator'::public.app_role AND NOT public.has_role(auth.uid(), 'admin'::public.app_role) THEN
    RAISE EXCEPTION 'only admin can manage moderators';
  END IF;
  INSERT INTO public.user_roles(user_id,role) VALUES (_target,_role) ON CONFLICT DO NOTHING;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.grant_role(uuid, public.app_role) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.grant_role(uuid, public.app_role) TO authenticated, service_role;