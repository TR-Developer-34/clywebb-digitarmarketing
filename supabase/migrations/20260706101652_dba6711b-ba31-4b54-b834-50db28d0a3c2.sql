
CREATE TABLE IF NOT EXISTS public.ai_cache (
  key TEXT PRIMARY KEY,
  payload JSONB NOT NULL,
  generated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT SELECT ON public.ai_cache TO authenticated;
GRANT ALL ON public.ai_cache TO service_role;

ALTER TABLE public.ai_cache ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users may read AI cache"
  ON public.ai_cache FOR SELECT TO authenticated
  USING (true);

CREATE TRIGGER ai_cache_touch
BEFORE UPDATE ON public.ai_cache
FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
