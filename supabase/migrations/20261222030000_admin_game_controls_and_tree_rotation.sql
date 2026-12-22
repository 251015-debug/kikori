ALTER TABLE public.trees
  ADD COLUMN IF NOT EXISTS generation INT NOT NULL DEFAULT 0;

ALTER TABLE public.trees
  DROP CONSTRAINT IF EXISTS trees_region_week_uq;

ALTER TABLE public.trees
  DROP CONSTRAINT IF EXISTS trees_region_week_generation_uq;

ALTER TABLE public.trees
  ADD CONSTRAINT trees_region_week_generation_uq
  UNIQUE (region_code, week_start_at, generation);

INSERT INTO public.app_settings (key, value)
VALUES ('item_fixed_damage', '20')
ON CONFLICT (key) DO NOTHING;

DROP POLICY IF EXISTS "管理者はアイテム効果を登録できる"
  ON public.app_settings;
CREATE POLICY "管理者はアイテム効果を登録できる"
  ON public.app_settings
  FOR INSERT
  TO authenticated
  WITH CHECK (
    key = 'item_fixed_damage'
    AND EXISTS (
      SELECT 1
      FROM public.admins
      WHERE user_id = (SELECT auth.uid())
    )
  );

DROP POLICY IF EXISTS "管理者はアイテム効果を更新できる"
  ON public.app_settings;
CREATE POLICY "管理者はアイテム効果を更新できる"
  ON public.app_settings
  FOR UPDATE
  TO authenticated
  USING (
    key = 'item_fixed_damage'
    AND EXISTS (
      SELECT 1
      FROM public.admins
      WHERE user_id = (SELECT auth.uid())
    )
  )
  WITH CHECK (
    key = 'item_fixed_damage'
    AND EXISTS (
      SELECT 1
      FROM public.admins
      WHERE user_id = (SELECT auth.uid())
    )
  );

CREATE TABLE IF NOT EXISTS public.weather_overrides (
  region_code TEXT PRIMARY KEY REFERENCES public.regions(code) ON DELETE CASCADE,
  weather_type TEXT NOT NULL
    CHECK (weather_type IN ('sunny', 'cloudy', 'rain', 'snow', 'strong_wind')),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.weather_overrides ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "誰でも読める地域の天気設定"
  ON public.weather_overrides;
CREATE POLICY "誰でも読める地域の天気設定"
  ON public.weather_overrides
  FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "管理者は地域の天気設定を登録できる"
  ON public.weather_overrides;
CREATE POLICY "管理者は地域の天気設定を登録できる"
  ON public.weather_overrides
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1
      FROM public.admins
      WHERE user_id = (SELECT auth.uid())
    )
  );

DROP POLICY IF EXISTS "管理者は地域の天気設定を更新できる"
  ON public.weather_overrides;
CREATE POLICY "管理者は地域の天気設定を更新できる"
  ON public.weather_overrides
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.admins
      WHERE user_id = (SELECT auth.uid())
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1
      FROM public.admins
      WHERE user_id = (SELECT auth.uid())
    )
  );

DROP POLICY IF EXISTS "管理者は地域の天気設定を削除できる"
  ON public.weather_overrides;
CREATE POLICY "管理者は地域の天気設定を削除できる"
  ON public.weather_overrides
  FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.admins
      WHERE user_id = (SELECT auth.uid())
    )
  );

CREATE TABLE IF NOT EXISTS public.fx_overrides (
  id INT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  usd_jpy NUMERIC NOT NULL CHECK (usd_jpy > 0),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.fx_overrides ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "誰でも読める手動為替レート"
  ON public.fx_overrides;
CREATE POLICY "誰でも読める手動為替レート"
  ON public.fx_overrides
  FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "管理者は手動為替レートを登録できる"
  ON public.fx_overrides;
CREATE POLICY "管理者は手動為替レートを登録できる"
  ON public.fx_overrides
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1
      FROM public.admins
      WHERE user_id = (SELECT auth.uid())
    )
  );

DROP POLICY IF EXISTS "管理者は手動為替レートを更新できる"
  ON public.fx_overrides;
CREATE POLICY "管理者は手動為替レートを更新できる"
  ON public.fx_overrides
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.admins
      WHERE user_id = (SELECT auth.uid())
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1
      FROM public.admins
      WHERE user_id = (SELECT auth.uid())
    )
  );

DROP POLICY IF EXISTS "管理者は手動為替レートを削除できる"
  ON public.fx_overrides;
CREATE POLICY "管理者は手動為替レートを削除できる"
  ON public.fx_overrides
  FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.admins
      WHERE user_id = (SELECT auth.uid())
    )
  );

DROP FUNCTION IF EXISTS public.process_elapsed_game_time();

CREATE FUNCTION public.process_elapsed_game_time(
  p_force_end BOOLEAN DEFAULT FALSE
)
RETURNS TABLE (
  processed_trees INT,
  completed_trees INT
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_nom TIMESTAMPTZ := pg_catalog.now();
  tree_row RECORD;
  item_row RECORD;
  checkpoint_at TIMESTAMPTZ;
  elapsed_hours NUMERIC;
  hourly_damage NUMERIC;
  remaining_hp NUMERIC;
  completion_time TIMESTAMPTZ;
  v_cheer_count INT;
BEGIN
  IF p_force_end
    AND (
      auth.uid() IS NULL
      OR NOT EXISTS (
        SELECT 1
        FROM public.admins
        WHERE user_id = auth.uid()
      )
    )
  THEN
    RAISE EXCEPTION 'Admin access required'
      USING ERRCODE = '42501';
  END IF;

  processed_trees := 0;
  completed_trees := 0;

  FOR tree_row IN
    SELECT
      t.id,
      t.region_code,
      t.hp_remaining,
      (t.week_start_at + interval '7 days') AS week_end_at,
      COALESCE(t.last_tick_at, t.created_at) AS checkpoint_at,
      COALESCE(gr.gauge_damage_per_hour, 0) AS gauge_damage_per_hour
    FROM public.trees AS t
    LEFT JOIN public.game_rates AS gr
      ON gr.region_code = t.region_code
    WHERE t.status = 'active'
      AND COALESCE(t.last_tick_at, t.created_at) < v_nom
      AND (gr.region_code IS NOT NULL OR p_force_end)
    FOR UPDATE OF t SKIP LOCKED
  LOOP
    checkpoint_at := tree_row.checkpoint_at;
    remaining_hp := tree_row.hp_remaining;
    completion_time := NULL;

    FOR item_row IN
      SELECT iu.used_at, iu.damage
      FROM public.item_usage AS iu
      WHERE iu.tree_id = tree_row.id
        AND iu.used_at > checkpoint_at
        AND iu.used_at <= v_nom
      ORDER BY iu.used_at
    LOOP
      elapsed_hours :=
        EXTRACT(EPOCH FROM (item_row.used_at - checkpoint_at)) / 3600;

      hourly_damage :=
        elapsed_hours * tree_row.gauge_damage_per_hour;

      IF tree_row.gauge_damage_per_hour > 0
        AND hourly_damage >= remaining_hp
      THEN
        completion_time :=
          checkpoint_at
          + pg_catalog.make_interval(
              secs => (
                remaining_hp / tree_row.gauge_damage_per_hour * 3600
              )::DOUBLE PRECISION
            );
        EXIT;
      END IF;

      remaining_hp := remaining_hp - hourly_damage;
      checkpoint_at := item_row.used_at;

      IF item_row.damage >= remaining_hp THEN
        remaining_hp := 0;
        completion_time := item_row.used_at;
        EXIT;
      END IF;

      remaining_hp := remaining_hp - item_row.damage;
    END LOOP;

    IF completion_time IS NULL THEN
      elapsed_hours :=
        EXTRACT(EPOCH FROM (v_nom - checkpoint_at)) / 3600;

      hourly_damage :=
        elapsed_hours * tree_row.gauge_damage_per_hour;

      IF tree_row.gauge_damage_per_hour > 0
        AND hourly_damage >= remaining_hp
      THEN
        completion_time :=
          checkpoint_at
          + pg_catalog.make_interval(
              secs => (
                remaining_hp / tree_row.gauge_damage_per_hour * 3600
              )::DOUBLE PRECISION
            );
        remaining_hp := 0;
      ELSE
        remaining_hp := remaining_hp - hourly_damage;
      END IF;
    END IF;

    IF completion_time IS NOT NULL THEN
      UPDATE public.trees
      SET hp_remaining = 0,
          status = 'completed',
          completed_at = completion_time,
          last_tick_at = completion_time
      WHERE id = tree_row.id;

      SELECT COUNT(DISTINCT iu.user_id)::INT
      INTO v_cheer_count
      FROM public.item_usage AS iu
      WHERE iu.tree_id = tree_row.id;

      INSERT INTO public.tree_results (tree_id, cheer_count, is_completed)
      VALUES (tree_row.id, COALESCE(v_cheer_count, 0), TRUE)
      ON CONFLICT (tree_id) DO UPDATE
      SET cheer_count = EXCLUDED.cheer_count,
          is_completed = EXCLUDED.is_completed;

      completed_trees := completed_trees + 1;
    ELSIF p_force_end
      OR (tree_row.week_end_at IS NOT NULL AND tree_row.week_end_at <= v_nom)
    THEN
      UPDATE public.trees
      SET hp_remaining = remaining_hp,
          status = 'unfinished',
          last_tick_at = CASE
            WHEN p_force_end THEN v_nom
            ELSE tree_row.week_end_at
          END
      WHERE id = tree_row.id;

      SELECT COUNT(DISTINCT iu.user_id)::INT
      INTO v_cheer_count
      FROM public.item_usage AS iu
      WHERE iu.tree_id = tree_row.id;

      INSERT INTO public.tree_results (tree_id, cheer_count, is_completed)
      VALUES (tree_row.id, COALESCE(v_cheer_count, 0), FALSE)
      ON CONFLICT (tree_id) DO UPDATE
      SET cheer_count = EXCLUDED.cheer_count,
          is_completed = EXCLUDED.is_completed;
    ELSE
      UPDATE public.trees
      SET hp_remaining = remaining_hp,
          last_tick_at = v_nom
      WHERE id = tree_row.id;
    END IF;

    processed_trees := processed_trees + 1;
  END LOOP;

  RETURN NEXT;
END;
$$;

REVOKE ALL
  ON FUNCTION public.process_elapsed_game_time(BOOLEAN)
  FROM PUBLIC;
GRANT EXECUTE
  ON FUNCTION public.process_elapsed_game_time(BOOLEAN)
  TO anon, authenticated;

DROP FUNCTION IF EXISTS public.ensure_weekly_trees();

CREATE FUNCTION public.ensure_weekly_trees(
  p_force BOOLEAN DEFAULT FALSE
)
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
  IF p_force
    AND (
      auth.uid() IS NULL
      OR NOT EXISTS (
        SELECT 1
        FROM public.admins
        WHERE user_id = auth.uid()
      )
    )
  THEN
    RAISE EXCEPTION 'Admin access required'
      USING ERRCODE = '42501';
  END IF;

  v_sunday_jst := date_trunc('day', v_now_jst)
    - make_interval(days => EXTRACT(DOW FROM v_now_jst)::INT)
    + interval '23 hours 50 minutes';

  IF v_now_jst < v_sunday_jst THEN
    v_sunday_jst := v_sunday_jst - interval '7 days';
  END IF;

  v_week_start_at := v_sunday_jst AT TIME ZONE 'Asia/Tokyo';

  IF p_force THEN
    IF EXISTS (
      SELECT 1
      FROM public.trees
      WHERE status = 'active'
        AND week_start_at = v_week_start_at
    ) THEN
      RAISE EXCEPTION 'Active trees must be ended before force rotation';
    END IF;

    INSERT INTO public.trees (
      region_code,
      week_start_at,
      generation,
      hp_remaining,
      status
    )
    SELECT
      r.code,
      v_week_start_at,
      COALESCE(MAX(t.generation), -1) + 1,
      1000,
      'active'
    FROM public.regions AS r
    LEFT JOIN public.trees AS t
      ON t.region_code = r.code
      AND t.week_start_at = v_week_start_at
    GROUP BY r.code
    ON CONFLICT (region_code, week_start_at, generation) DO NOTHING;
  ELSE
    INSERT INTO public.trees (
      region_code,
      week_start_at,
      generation,
      hp_remaining,
      status
    )
    SELECT r.code, v_week_start_at, 0, 1000, 'active'
    FROM public.regions AS r
    ON CONFLICT (region_code, week_start_at, generation) DO NOTHING;
  END IF;

  GET DIAGNOSTICS v_inserted_count = ROW_COUNT;
  RETURN v_inserted_count;
END;
$$;

REVOKE ALL
  ON FUNCTION public.ensure_weekly_trees(BOOLEAN)
  FROM PUBLIC;
GRANT EXECUTE
  ON FUNCTION public.ensure_weekly_trees(BOOLEAN)
  TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.admin_force_rotate_weekly_trees()
RETURNS TABLE (
  processed_trees INT,
  completed_trees INT,
  unfinished_trees INT,
  inserted_trees INT
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_processed_trees INT;
  v_completed_trees INT;
  v_inserted_trees INT;
BEGIN
  IF auth.uid() IS NULL
    OR NOT EXISTS (
      SELECT 1
      FROM public.admins
      WHERE user_id = auth.uid()
    )
  THEN
    RAISE EXCEPTION 'Admin access required'
      USING ERRCODE = '42501';
  END IF;

  PERFORM pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtext('admin_force_weekly_tree_rotation')
  );

  SELECT result.processed_trees, result.completed_trees
  INTO v_processed_trees, v_completed_trees
  FROM public.process_elapsed_game_time(TRUE) AS result;

  v_inserted_trees := public.ensure_weekly_trees(TRUE);

  RETURN QUERY
  SELECT
    COALESCE(v_processed_trees, 0),
    COALESCE(v_completed_trees, 0),
    GREATEST(COALESCE(v_processed_trees, 0) - COALESCE(v_completed_trees, 0), 0),
    COALESCE(v_inserted_trees, 0);
END;
$$;

REVOKE ALL
  ON FUNCTION public.admin_force_rotate_weekly_trees()
  FROM PUBLIC, anon;
GRANT EXECUTE
  ON FUNCTION public.admin_force_rotate_weekly_trees()
  TO authenticated;
