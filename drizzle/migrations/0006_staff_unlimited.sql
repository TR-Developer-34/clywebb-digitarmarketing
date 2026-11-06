CREATE OR REPLACE FUNCTION public.get_my_tier()
RETURNS text LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  SELECT CASE
    WHEN public.has_role(auth.uid(), 'moderator') OR public.has_role(auth.uid(), 'admin') THEN 'proPlus'
    ELSE COALESCE((SELECT tier FROM public.subscriptions WHERE user_id = auth.uid()), 'free')
  END
$$;
CREATE OR REPLACE FUNCTION public.is_staff()
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  SELECT public.has_role(auth.uid(), 'moderator') OR public.has_role(auth.uid(), 'admin')
$$;
GRANT EXECUTE ON FUNCTION public.is_staff() TO authenticated;