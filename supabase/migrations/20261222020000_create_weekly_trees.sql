-- 週が始まったとき（日曜23:50 JST以降）に、全地域の新しい木（HP1000 / active）を自動作成する
CREATE OR REPLACE FUNCTION public.ensure_weekly_trees()
RETURNS INT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_now_jst TIMESTAMP := (pg_catalog.now() AT TIME ZONE 'Asia/Tokyo');
  v_sunday_jst TIMESTAMP;
  v_week_start_at TIMESTAMPTZ;
  v_inserted_count INT := 0;
BEGIN
  -- 直近の日曜23:50（JST）を算出する
  v_sunday_jst := date_trunc('day', v_now_jst)
    - make_interval(days => EXTRACT(DOW FROM v_now_jst)::INT)
    + interval '23 hours 50 minutes';

  IF v_now_jst < v_sunday_jst THEN
    v_sunday_jst := v_sunday_jst - interval '7 days';
  END IF;

  v_week_start_at := v_sunday_jst AT TIME ZONE 'Asia/Tokyo';

  INSERT INTO public.trees (region_code, week_start_at, hp_remaining, status)
  SELECT r.code, v_week_start_at, 1000, 'active'
  FROM public.regions AS r
  ON CONFLICT (region_code, week_start_at) DO NOTHING;

  GET DIAGNOSTICS v_inserted_count = ROW_COUNT;
  RETURN v_inserted_count;
END;
$$;

REVOKE ALL
  ON FUNCTION public.ensure_weekly_trees()
  FROM PUBLIC;

GRANT EXECUTE
  ON FUNCTION public.ensure_weekly_trees()
  TO anon, authenticated;
