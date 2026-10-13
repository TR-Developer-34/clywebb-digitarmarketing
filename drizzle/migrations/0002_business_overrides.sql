CREATE TABLE public.business_overrides (
  business_id text PRIMARY KEY,
  name text,
  industry text,
  city text,
  phone text,
  email text,
  hidden boolean NOT NULL DEFAULT false,
  deleted boolean NOT NULL DEFAULT false,
  updated_by uuid,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.business_overrides TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.business_overrides TO authenticated;
GRANT ALL ON public.business_overrides TO service_role;
ALTER TABLE public.business_overrides ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Everyone reads business overrides" ON public.business_overrides FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Moderators insert overrides" ON public.business_overrides FOR INSERT TO authenticated
  WITH CHECK (public.has_role(auth.uid(),'moderator') OR public.has_role(auth.uid(),'admin'));
CREATE POLICY "Moderators update overrides" ON public.business_overrides FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(),'moderator') OR public.has_role(auth.uid(),'admin'))
  WITH CHECK (public.has_role(auth.uid(),'moderator') OR public.has_role(auth.uid(),'admin'));
CREATE POLICY "Moderators delete overrides" ON public.business_overrides FOR DELETE TO authenticated
  USING (public.has_role(auth.uid(),'moderator') OR public.has_role(auth.uid(),'admin'));
CREATE TRIGGER business_overrides_touch BEFORE UPDATE ON public.business_overrides
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();