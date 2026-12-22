CREATE POLICY "本人は自分のアイテム使用履歴を登録できる"
  ON public.item_usage
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "認証済みユーザーは伐採中の木を更新できる"
  ON public.trees
  FOR UPDATE
  TO authenticated
  USING (status = 'active')
  WITH CHECK (status IN ('active', 'completed'));
