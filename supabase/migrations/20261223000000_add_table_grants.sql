-- Data API(supabase-js)用のテーブル権限。行の制限は既存のRLSポリシーが行う。

GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;

-- 誰でも読める表
GRANT SELECT ON
  public.regions, public.characters, public.items, public.app_settings,
  public.trees, public.tree_results, public.ticks, public.weather_hourly,
  public.fx_daily, public.effects, public.data_notices, public.game_rates,
  public.weather_overrides, public.fx_overrides
TO anon, authenticated;

-- ログインユーザーが読む表
GRANT SELECT ON
  public.users, public.admins, public.tree_supporters,
  public.effect_participants, public.item_usage
TO authenticated;

-- ログインユーザーの書き込み(対応するポリシーがあるものだけ)
GRANT UPDATE ON public.users, public.trees TO authenticated;
GRANT INSERT ON public.item_usage TO authenticated;
GRANT INSERT, UPDATE ON
  public.tree_results, public.weather_hourly, public.fx_daily,
  public.game_rates, public.app_settings
TO authenticated;
GRANT INSERT, UPDATE, DELETE ON
  public.weather_overrides, public.fx_overrides
TO authenticated;

-- サーバー側で secret(service_role)キーを使う処理向け
GRANT ALL ON ALL TABLES IN SCHEMA public TO service_role;
