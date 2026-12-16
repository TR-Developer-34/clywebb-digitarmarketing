CREATE OR REPLACE FUNCTION public.purge_old_access_logs()
RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  -- An ordinary logging action must never delete another account's audit history.
  DELETE FROM public.access_logs
  WHERE user_id = (SELECT auth.uid())
    AND created_at < now() - interval '3 months';
  RETURN NULL;
END;
$$;