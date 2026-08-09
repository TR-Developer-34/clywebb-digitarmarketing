DROP POLICY IF EXISTS "Authenticated users may read AI cache" ON public.ai_cache;

CREATE POLICY "Authenticated read shared AI cache keys"
ON public.ai_cache
FOR SELECT
TO authenticated
USING (key IN ('realistic_costs', 'radar_templates'));