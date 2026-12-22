-- 認証済みユーザーがアイテムで木を倒した際などに tree_results を記録できるようにする
CREATE POLICY "認証済みユーザーは木の結果を登録できる"
  ON public.tree_results
  FOR INSERT
  TO authenticated
  WITH CHECK (TRUE);

CREATE POLICY "認証済みユーザーは木の結果を更新できる"
  ON public.tree_results
  FOR UPDATE
  TO authenticated
  USING (TRUE)
  WITH CHECK (TRUE);

-- ゲージが0になったときと週が終わるときに tree_results を記録する
CREATE OR REPLACE FUNCTION public.process_elapsed_game_time()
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
  processed_trees := 0;
  completed_trees := 0;

  -- 木の行をロックする。同じ木への同時処理はスキップされる。
  FOR tree_row IN
    SELECT
      t.id,
      t.region_code,
      t.hp_remaining,
      (t.week_start_at + interval '7 days') AS week_end_at,
      COALESCE(t.last_tick_at, t.created_at) AS checkpoint_at,
      gr.gauge_damage_per_hour
    FROM public.trees AS t
    JOIN public.game_rates AS gr
      ON gr.region_code = t.region_code
    WHERE t.status = 'active'
      AND COALESCE(t.last_tick_at, t.created_at) < v_nom
    FOR UPDATE OF t SKIP LOCKED
  LOOP
    checkpoint_at := tree_row.checkpoint_at;
    remaining_hp := tree_row.hp_remaining;
    completion_time := NULL;

    -- アイテム使用時刻までの自然減少を計算してから、固定ダメージを適用する。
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

      IF hourly_damage >= remaining_hp THEN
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

    -- 最後のアイテム使用から現在までの自然減少を計算する。
    IF completion_time IS NULL THEN
      elapsed_hours :=
        EXTRACT(EPOCH FROM (v_nom - checkpoint_at)) / 3600;

      hourly_damage :=
        elapsed_hours * tree_row.gauge_damage_per_hour;

      IF hourly_damage >= remaining_hp THEN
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
    ELSIF tree_row.week_end_at IS NOT NULL AND tree_row.week_end_at <= v_nom THEN
      UPDATE public.trees
      SET hp_remaining = remaining_hp,
          status = 'unfinished',
          last_tick_at = tree_row.week_end_at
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
