-- 最新の天気・為替から算出した、地域ごとの1時間あたりゲージ減少量。
-- 履歴を時間ごとに増やさず、アクセス間の経過時間には最新値を適用する。
CREATE TABLE IF NOT EXISTS public.game_rates (
  region_code TEXT PRIMARY KEY REFERENCES public.regions(code) ON DELETE CASCADE,
  gauge_damage_per_hour NUMERIC NOT NULL CHECK (gauge_damage_per_hour >= 0),
  weather_type TEXT NOT NULL,
  usd_jpy NUMERIC,
  calculated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.game_rates ENABLE ROW LEVEL SECURITY;

CREATE POLICY "誰でも読める地域ごとのゲーム減少量"
  ON public.game_rates FOR SELECT
  USING (true);

-- アイテムを使った事実と固定ダメージを記録する。
-- 同じユーザーが24時間以内に複数回使えないよう、行ロックとAPI/RPC側で制御する。
CREATE TABLE IF NOT EXISTS public.item_usage (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  tree_id UUID NOT NULL REFERENCES public.trees(id) ON DELETE CASCADE,
  item_id TEXT NOT NULL REFERENCES public.items(id),
  damage NUMERIC NOT NULL CHECK (damage > 0),
  used_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS item_usage_user_used_at_idx
  ON public.item_usage (user_id, used_at DESC);

CREATE INDEX IF NOT EXISTS item_usage_tree_used_at_idx
  ON public.item_usage (tree_id, used_at);

ALTER TABLE public.item_usage ENABLE ROW LEVEL SECURITY;

CREATE POLICY "本人は自分のアイテム使用履歴を読める"
  ON public.item_usage FOR SELECT
  USING (auth.uid() = user_id);

-- item_usageへのINSERT/UPDATE/DELETEはポリシーを作らず、後続のサーバー側処理で行う。

CREATE POLICY "管理者はゲームレートを登録できる"
  ON public.game_rates
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1
      FROM public.admins
      WHERE user_id = (SELECT auth.uid())
    )
  );

CREATE POLICY "管理者はゲームレートを更新できる"
  ON public.game_rates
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