CREATE OR REPLACE FUNCTION public.approve_order(_merchant_oid text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  RAISE EXCEPTION 'Manual payment approval is disabled; provider verification is required' USING ERRCODE = '42501';
END;
$$;
REVOKE ALL ON FUNCTION public.approve_order(text) FROM PUBLIC, anon, authenticated, service_role;
COMMENT ON FUNCTION public.approve_order(text) IS 'DEPRECATED: manual payment approval disabled. Fulfilment must use a verified provider callback or capture through service_role.';
REVOKE ALL ON FUNCTION public.apply_paid_order(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.apply_paid_order(text) TO service_role;