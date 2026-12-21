-- ログインユーザーは自分の管理者登録だけ確認できる
CREATE POLICY "本人の管理者登録を確認できる"
  ON public.admins
  FOR SELECT
  TO authenticated
  USING (user_id = (SELECT auth.uid()));

-- 管理者は天気データを登録できる
CREATE POLICY "管理者は天気データを登録できる"
  ON public.weather_hourly
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1
      FROM public.admins
      WHERE user_id = (SELECT auth.uid())
    )
  );

-- 管理者は天気データを更新できる
CREATE POLICY "管理者は天気データを更新できる"
  ON public.weather_hourly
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

-- 管理者は為替データを登録できる
CREATE POLICY "管理者は為替データを登録できる"
  ON public.fx_daily
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1
      FROM public.admins
      WHERE user_id = (SELECT auth.uid())
    )
  );

-- 管理者は為替データを更新できる
CREATE POLICY "管理者は為替データを更新できる"
  ON public.fx_daily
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

CREATE POLICY "本人だけが更新できるユーザー表" ON users
  FOR UPDATE USING (auth.uid() = id) WITH CHECK (auth.uid() = id);