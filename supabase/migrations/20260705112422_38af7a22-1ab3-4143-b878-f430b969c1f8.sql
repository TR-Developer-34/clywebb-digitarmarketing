
CREATE OR REPLACE FUNCTION public.request_beta_role()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'not authenticated';
  END IF;
  INSERT INTO public.user_roles (user_id, role)
  VALUES (auth.uid(), 'beta'::app_role)
  ON CONFLICT DO NOTHING;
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
  DELETE FROM public.user_roles
  WHERE user_id = auth.uid() AND role = 'beta'::app_role;
END;
$$;

REVOKE ALL ON FUNCTION public.request_beta_role() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.revoke_beta_role() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.request_beta_role() TO authenticated;
GRANT EXECUTE ON FUNCTION public.revoke_beta_role() TO authenticated;
