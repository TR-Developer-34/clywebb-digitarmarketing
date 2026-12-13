CREATE TABLE public.user_notification_preferences (
  user_id uuid PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  announcements_enabled boolean NOT NULL DEFAULT true,
  support_replies_enabled boolean NOT NULL DEFAULT true,
  staff_alerts_enabled boolean NOT NULL DEFAULT true,
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE ON public.user_notification_preferences TO authenticated;
GRANT ALL ON public.user_notification_preferences TO service_role;

ALTER TABLE public.user_notification_preferences ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users read own notification preferences"
ON public.user_notification_preferences FOR SELECT TO authenticated
USING ((select auth.uid()) = user_id);

CREATE POLICY "Users create own notification preferences"
ON public.user_notification_preferences FOR INSERT TO authenticated
WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "Users update own notification preferences"
ON public.user_notification_preferences FOR UPDATE TO authenticated
USING ((select auth.uid()) = user_id)
WITH CHECK ((select auth.uid()) = user_id);

CREATE OR REPLACE FUNCTION public.support_account_verification(_user_ids uuid[])
RETURNS TABLE(user_id uuid, verified boolean)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public, auth, pg_temp
AS $$
BEGIN
  IF public.is_staff() IS NOT TRUE THEN
    RAISE EXCEPTION 'Yetkisiz' USING ERRCODE = '42501';
  END IF;

  RETURN QUERY
  SELECT u.id, u.email_confirmed_at IS NOT NULL
  FROM auth.users u
  WHERE u.id = ANY(COALESCE(_user_ids, ARRAY[]::uuid[]))
    AND EXISTS (
      SELECT 1 FROM public.support_threads st
      WHERE st.user_id = u.id
        AND public.can_handle_support(st.category)
    );
END;
$$;

REVOKE ALL ON FUNCTION public.support_account_verification(uuid[]) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.support_account_verification(uuid[]) TO authenticated, service_role;