-- =====================================================
-- seed.sql（ローカル確認用のテストデータ）
-- 注意：npx supabase db reset のときだけ流れる。本番には流れない
-- 地域・キャラクター・アイテム・設定の初期データは Migration に入っているので、ここには書かない
-- ユーザー（auth.users）は、Studio の Authentication で作る（ここでは作らない）
-- =====================================================

-- 今週の木（8地域ぶん）。IDは固定して、見返しやすくする
-- 週の開始は、日曜23:50（記録上の開始）
INSERT INTO trees (id, region_code, week_start_at, hp_remaining, status) VALUES
  ('00000000-0000-0000-0000-000000000001', 'hokkaido', '2026-12-06 23:50:00+09', 800, 'active'),   -- 北海道：ゲージ80%
  ('00000000-0000-0000-0000-000000000002', 'tohoku',   '2026-12-06 23:50:00+09', 550, 'active'),   -- 東北：ゲージ55%
  ('00000000-0000-0000-0000-000000000003', 'kanto',    '2026-12-06 23:50:00+09', 420, 'active'),   -- 関東：ゲージ42%（画面確認の基準）
  ('00000000-0000-0000-0000-000000000004', 'chubu',    '2026-12-06 23:50:00+09', 700, 'active'),   -- 中部：ゲージ70%
  ('00000000-0000-0000-0000-000000000005', 'kinki',    '2026-12-06 23:50:00+09', 300, 'active'),   -- 近畿：ゲージ30%
  ('00000000-0000-0000-0000-000000000006', 'chugoku',  '2026-12-06 23:50:00+09', 900, 'active'),   -- 中国：ゲージ90%
  ('00000000-0000-0000-0000-000000000007', 'shikoku',  '2026-12-06 23:50:00+09', 150, 'active'),   -- 四国：ゲージ15%
  ('00000000-0000-0000-0000-000000000008', 'kyushu',   '2026-12-06 23:50:00+09', 1000, 'active')  -- 九州・沖縄：ゲージ100%（未完成のまま）
ON CONFLICT (id) DO NOTHING;

-- 記念板・未達成の木の画面確認用
INSERT INTO trees (id, region_code, week_start_at, hp_remaining, status, completed_at) VALUES
  ('00000000-0000-0000-0000-000000000009', 'kanto', '2026-11-29 23:50:00+09', 0, 'completed', '2026-12-02 18:30:00+09'),
  ('00000000-0000-0000-0000-000000000010', 'tohoku', '2026-11-22 23:50:00+09', 380, 'unfinished', NULL)
ON CONFLICT (id) DO NOTHING;

-- 木の結果（1本に1行）
INSERT INTO tree_results (tree_id, cheer_count, failed_fetch_count, is_completed) VALUES
  ('00000000-0000-0000-0000-000000000001', 0, 0, FALSE),
  ('00000000-0000-0000-0000-000000000002', 0, 0, FALSE),
  ('00000000-0000-0000-0000-000000000003', 0, 0, FALSE),
  ('00000000-0000-0000-0000-000000000004', 0, 0, FALSE),
  ('00000000-0000-0000-0000-000000000005', 0, 0, FALSE),
  ('00000000-0000-0000-0000-000000000006', 0, 0, FALSE),
  ('00000000-0000-0000-0000-000000000007', 0, 0, FALSE),
  ('00000000-0000-0000-0000-000000000008', 0, 0, FALSE),
  ('00000000-0000-0000-0000-000000000009', 28, 1, TRUE),
  ('00000000-0000-0000-0000-000000000010', 9, 2, FALSE)
ON CONFLICT (tree_id) DO NOTHING;

-- 指定ユーザーのプロフィール・アイテム・参加履歴（Authユーザー作成後に反映）
DO $$
DECLARE
  test_user_id UUID := 'ae7f5c6a-d7e8-48d4-ac89-216e21ca170f';
BEGIN
  IF EXISTS (SELECT 1 FROM users WHERE id = test_user_id) THEN
    UPDATE users
    SET region_code = 'kanto',
        region_changed_at = NULL,
        selected_character_id = 'chainsaw'
    WHERE id = test_user_id;

    UPDATE user_items
    SET has_item = TRUE,
        next_item_at = NULL,
        selected_item_id = 'onigiri'
    WHERE user_id = test_user_id;

    INSERT INTO tree_supporters (tree_id, user_id, first_cheered_at, throw_count) VALUES
      ('00000000-0000-0000-0000-000000000003', test_user_id, '2026-12-08 10:15:00+09', 4),
      ('00000000-0000-0000-0000-000000000009', test_user_id, '2026-11-30 09:20:00+09', 7)
    ON CONFLICT (tree_id, user_id) DO UPDATE
    SET first_cheered_at = EXCLUDED.first_cheered_at,
        throw_count = EXCLUDED.throw_count;
  END IF;
END $$;

-- 天気（地域ごと・1時間）。北海道は晴れ、関東は雨（画面確認の基準。Mockと同じ）
INSERT INTO weather_hourly (region_code, observed_at, weather_type, wind_speed, status) VALUES
  ('hokkaido', '2026-12-09 12:00:00+09', 'sunny',      3.2, 'ok'),
  ('tohoku',   '2026-12-09 12:00:00+09', 'cloudy',     2.8, 'ok'),
  ('kanto',    '2026-12-09 12:00:00+09', 'rain',       4.5, 'ok'),
  ('chubu',    '2026-12-09 12:00:00+09', 'sunny',      2.1, 'ok'),
  ('kinki',    '2026-12-09 12:00:00+09', 'cloudy',     3.0, 'ok'),
  ('chugoku',  '2026-12-09 12:00:00+09', 'strong_wind',9.6, 'ok'),
  ('shikoku',  '2026-12-09 12:00:00+09', 'sunny',      1.8, 'ok'),
  ('kyushu',   '2026-12-09 12:00:00+09', 'snow',       5.0, 'ok')
ON CONFLICT (region_code, observed_at) DO NOTHING;

-- 為替（1日1回）。前日比の確認用に、数日ぶん
INSERT INTO fx_daily (rate_date, usd_jpy, status, is_fallback) VALUES
  ('2026-12-04', 149.80, 'ok', FALSE),
  ('2026-12-07', 150.10, 'ok', FALSE),
  ('2026-12-08', 150.12, 'ok', FALSE)
ON CONFLICT (rate_date) DO NOTHING;

-- 削りの履歴（関東の木に、2区間ぶん）
INSERT INTO ticks (tree_id, tick_start, weather_type, fx_factor, effect_seconds, damage, is_fallback) VALUES
  ('00000000-0000-0000-0000-000000000003', '2026-12-09 11:30:00+09', 'rain', 1.0, 0, 1.35, FALSE),
  ('00000000-0000-0000-0000-000000000003', '2026-12-09 12:00:00+09', 'rain', 1.0, 0, 1.35, FALSE)
ON CONFLICT (tree_id, tick_start) DO NOTHING;

-- 取得失敗の記録（告知の表示確認用：北海道の天気が一時的に取れなかった）
INSERT INTO data_notices (region_code, kind, period_start, period_end, reason, fallback_used) VALUES
  ('hokkaido', 'weather', '2026-12-09 10:00:00+09', '2026-12-09 11:00:00+09', 'Open-Meteoへの接続に失敗', '晴れとして計算')
ON CONFLICT DO NOTHING;

-- ゲージ計算のテスト用レート（HP単位／時間）
INSERT INTO public.game_rates (
  region_code,
  gauge_damage_per_hour,
  weather_type,
  usd_jpy
)
VALUES
  ('hokkaido', 10, 'snow', 150),
  ('tohoku', 10, 'cloudy', 150),
  ('kanto', 10, 'rain', 150),
  ('chubu', 10, 'snow', 150),
  ('kinki', 10, 'strong_wind', 150),
  ('chugoku', 10, 'sunny', 150),
  ('shikoku', 10, 'cloudy', 150),
  ('kyushu', 10, 'rain', 150)
ON CONFLICT (region_code)
DO UPDATE SET
  gauge_damage_per_hour = EXCLUDED.gauge_damage_per_hour,
  weather_type = EXCLUDED.weather_type,
  usd_jpy = EXCLUDED.usd_jpy,
  updated_at = now();