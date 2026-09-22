-- ============ Ödeme siparişleri ============
CREATE TABLE public.payment_orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  merchant_oid text NOT NULL UNIQUE,
  provider text NOT NULL DEFAULT 'paytr',
  tier text NOT NULL CHECK (tier IN ('pro','proPlus')),
  amount_try numeric(10,2) NOT NULL,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','paid','failed')),
  failed_reason text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT ON public.payment_orders TO authenticated;
GRANT ALL ON public.payment_orders TO service_role;
ALTER TABLE public.payment_orders ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own orders select" ON public.payment_orders FOR SELECT TO authenticated USING (user_id = auth.uid() OR public.has_role(auth.uid(),'moderator'));
CREATE POLICY "own orders insert" ON public.payment_orders FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE TRIGGER payment_orders_touch BEFORE UPDATE ON public.payment_orders FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

-- ============ Destek sohbetleri (ClyBot) ============
CREATE TABLE public.support_threads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  guest_key text,
  subject text NOT NULL DEFAULT 'Destek',
  status text NOT NULL DEFAULT 'bot' CHECK (status IN ('bot','escalated','moderator','closed')),
  assigned_to uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  last_message_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.support_threads TO authenticated;
GRANT ALL ON public.support_threads TO service_role;
ALTER TABLE public.support_threads ENABLE ROW LEVEL SECURITY;
CREATE POLICY "threads select" ON public.support_threads FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.has_role(auth.uid(),'moderator') OR public.has_role(auth.uid(),'admin'));
CREATE POLICY "threads insert" ON public.support_threads FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "threads update" ON public.support_threads FOR UPDATE TO authenticated
  USING (user_id = auth.uid() OR public.has_role(auth.uid(),'moderator') OR public.has_role(auth.uid(),'admin'));
CREATE TRIGGER support_threads_touch BEFORE UPDATE ON public.support_threads FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

CREATE TABLE public.support_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  thread_id uuid NOT NULL REFERENCES public.support_threads(id) ON DELETE CASCADE,
  role text NOT NULL CHECK (role IN ('user','bot','moderator','system')),
  content text NOT NULL,
  author_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX support_messages_thread_idx ON public.support_messages (thread_id, created_at);
GRANT SELECT, INSERT ON public.support_messages TO authenticated;
GRANT ALL ON public.support_messages TO service_role;
ALTER TABLE public.support_messages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "messages select" ON public.support_messages FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.support_threads t WHERE t.id = thread_id AND (t.user_id = auth.uid() OR public.has_role(auth.uid(),'moderator') OR public.has_role(auth.uid(),'admin'))));
CREATE POLICY "messages insert" ON public.support_messages FOR INSERT TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM public.support_threads t WHERE t.id = thread_id AND (t.user_id = auth.uid() OR public.has_role(auth.uid(),'moderator') OR public.has_role(auth.uid(),'admin'))));

-- ============ Moderatör bildirimleri ============
CREATE TABLE public.moderator_notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  moderator_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  thread_id uuid REFERENCES public.support_threads(id) ON DELETE CASCADE,
  title text NOT NULL,
  body text NOT NULL,
  channels text[] NOT NULL DEFAULT ARRAY['app']::text[],
  read_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX moderator_notifications_idx ON public.moderator_notifications (moderator_id, created_at DESC);
GRANT SELECT, UPDATE ON public.moderator_notifications TO authenticated;
GRANT ALL ON public.moderator_notifications TO service_role;
ALTER TABLE public.moderator_notifications ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own notifications select" ON public.moderator_notifications FOR SELECT TO authenticated USING (moderator_id = auth.uid());
CREATE POLICY "own notifications update" ON public.moderator_notifications FOR UPDATE TO authenticated USING (moderator_id = auth.uid());

-- ============ Moderatör listesi (bildirim hedefleri) ============
CREATE OR REPLACE FUNCTION public.list_moderator_targets()
RETURNS TABLE (user_id uuid, email text, phone text, last_seen timestamptz)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT u.id, u.email::text, p.phone, u.last_sign_in_at
  FROM public.user_roles r
  JOIN auth.users u ON u.id = r.user_id
  LEFT JOIN public.profiles p ON p.id = r.user_id
  WHERE r.role IN ('moderator','admin')
$$;
REVOKE ALL ON FUNCTION public.list_moderator_targets() FROM public, anon, authenticated;

-- ============ Ödeme sonrası paket yükseltme (service role) ============
CREATE OR REPLACE FUNCTION public.apply_paid_order(_merchant_oid text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _o public.payment_orders%ROWTYPE;
BEGIN
  SELECT * INTO _o FROM public.payment_orders WHERE merchant_oid = _merchant_oid FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'order not found'; END IF;
  IF _o.status = 'paid' THEN RETURN; END IF;
  UPDATE public.payment_orders SET status = 'paid', updated_at = now() WHERE id = _o.id;
  INSERT INTO public.subscriptions (user_id, tier, updated_at)
  VALUES (_o.user_id, _o.tier, now())
  ON CONFLICT (user_id) DO UPDATE SET tier = EXCLUDED.tier, updated_at = now();
END;
$$;
REVOKE ALL ON FUNCTION public.apply_paid_order(text) FROM public, anon, authenticated;