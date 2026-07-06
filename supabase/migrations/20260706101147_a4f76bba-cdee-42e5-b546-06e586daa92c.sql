
-- Only moderators/admins can grant or revoke beta and moderator roles.
CREATE OR REPLACE FUNCTION public.grant_role(_target uuid, _role app_role)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'not authenticated';
  END IF;
  IF NOT (public.has_role(auth.uid(), 'moderator'::app_role) OR public.has_role(auth.uid(), 'admin'::app_role)) THEN
    RAISE EXCEPTION 'insufficient privileges';
  END IF;
  IF _role NOT IN ('beta'::app_role, 'moderator'::app_role) THEN
    RAISE EXCEPTION 'role not grantable via this function';
  END IF;
  INSERT INTO public.user_roles (user_id, role)
  VALUES (_target, _role)
  ON CONFLICT DO NOTHING;
END;
$$;

CREATE OR REPLACE FUNCTION public.revoke_role(_target uuid, _role app_role)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'not authenticated';
  END IF;
  IF NOT (public.has_role(auth.uid(), 'moderator'::app_role) OR public.has_role(auth.uid(), 'admin'::app_role)) THEN
    RAISE EXCEPTION 'insufficient privileges';
  END IF;
  IF _role NOT IN ('beta'::app_role, 'moderator'::app_role) THEN
    RAISE EXCEPTION 'role not revocable via this function';
  END IF;
  DELETE FROM public.user_roles
  WHERE user_id = _target AND role = _role;
END;
$$;

REVOKE ALL ON FUNCTION public.grant_role(uuid, app_role) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.revoke_role(uuid, app_role) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.grant_role(uuid, app_role) TO authenticated;
GRANT EXECUTE ON FUNCTION public.revoke_role(uuid, app_role) TO authenticated;

-- Restrict the older self-service beta functions to moderators as well
CREATE OR REPLACE FUNCTION public.request_beta_role()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RAISE EXCEPTION 'beta role can only be granted by a moderator';
END;
$$;

CREATE OR REPLACE FUNCTION public.revoke_beta_role()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'not authenticated';
  END IF;
  -- Users may still self-revoke their own beta membership
  DELETE FROM public.user_roles
  WHERE user_id = auth.uid() AND role = 'beta'::app_role;
END;
$$;

-- Allow moderators/admins to read all user_roles so the moderator panel
-- can list everyone's roles (previous policy only allowed self + admin).
DROP POLICY IF EXISTS "Users read own roles or admins read all" ON public.user_roles;
CREATE POLICY "Users read own roles or staff read all"
  ON public.user_roles FOR SELECT TO authenticated
  USING (
    auth.uid() = user_id
    OR public.has_role(auth.uid(), 'admin'::app_role)
    OR public.has_role(auth.uid(), 'moderator'::app_role)
  );
