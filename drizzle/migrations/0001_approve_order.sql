CREATE OR REPLACE FUNCTION public.approve_order(_merchant_oid text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'not authenticated'; END IF;
  IF NOT (public.has_role(auth.uid(),'moderator') OR public.has_role(auth.uid(),'admin')) THEN
    RAISE EXCEPTION 'insufficient privileges';
  END IF;
  PERFORM public.apply_paid_order(_merchant_oid);
END;
$$;
REVOKE ALL ON FUNCTION public.approve_order(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.approve_order(text) TO authenticated;