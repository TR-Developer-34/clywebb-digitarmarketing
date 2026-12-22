CREATE OR REPLACE FUNCTION public.consume_discover_businesses(_place_ids text[])
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
 _view jsonb; _credits jsonb; _ids text[]; _cap integer;
BEGIN
 IF auth.uid() IS NULL THEN RAISE EXCEPTION 'not authenticated'; END IF;
 IF _place_ids IS NULL OR cardinality(_place_ids) = 0 OR cardinality(_place_ids) > 1000
 OR EXISTS (SELECT 1 FROM unnest(_place_ids) AS p(id) WHERE id IS NULL OR length(id) NOT BETWEEN 1 AND 300)
 THEN RAISE EXCEPTION 'invalid business list'; END IF;
 _view := public.consume_discover_view();
 IF NOT COALESCE((_view->>'allowed')::boolean, false) THEN
  RAISE EXCEPTION 'discover quota exhausted';
 END IF;
 _cap := GREATEST(1, (_view->>'remaining')::integer + 1);
 SELECT array_agg(id ORDER BY ord) INTO _ids FROM (
  SELECT id, min(ord) AS ord FROM unnest(_place_ids) WITH ORDINALITY AS p(id,ord)
  GROUP BY id ORDER BY min(ord) LIMIT _cap
 ) AS visible;
 _credits := public.consume_radar_businesses(_ids);
 IF jsonb_array_length(_credits->'allowed') = 0 THEN
  RAISE EXCEPTION 'radar credits exhausted';
 END IF;
 RETURN jsonb_build_object('credits', _credits, 'discover', _view);
END;
$$;
REVOKE ALL ON FUNCTION public.consume_discover_businesses(text[]) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.consume_discover_businesses(text[]) TO authenticated, service_role;