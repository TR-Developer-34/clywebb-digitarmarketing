DROP POLICY IF EXISTS "messages insert" ON public.support_messages;
CREATE POLICY "messages insert" ON public.support_messages FOR INSERT TO authenticated
WITH CHECK (
  (public.has_role(auth.uid(), 'moderator') OR public.has_role(auth.uid(), 'admin'))
  OR (
    role = 'user' AND author_id = auth.uid()
    AND EXISTS (SELECT 1 FROM public.support_threads t WHERE t.id = support_messages.thread_id AND t.user_id = auth.uid())
  )
);

DROP POLICY IF EXISTS "Everyone reads business overrides" ON public.business_overrides;
CREATE POLICY "Signed-in users read business overrides" ON public.business_overrides FOR SELECT TO authenticated USING (true);
REVOKE SELECT ON public.business_overrides FROM anon;