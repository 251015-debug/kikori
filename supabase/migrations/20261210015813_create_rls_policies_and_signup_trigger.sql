-- 誰でも読める表
CREATE POLICY "誰でも読める地域表" ON regions FOR SELECT USING (true);
CREATE POLICY "誰でも読めるキャラクター表" ON characters FOR SELECT USING (true);
CREATE POLICY "誰でも読めるアイテム表" ON items FOR SELECT USING (true);
CREATE POLICY "誰でも読めるアプリの設定表" ON app_settings FOR SELECT USING (true);
CREATE POLICY "誰でも読める地域ごとの木の表" ON trees FOR SELECT USING (true);
CREATE POLICY "誰でも読める木の結果の表" ON tree_results FOR SELECT USING (true);
CREATE POLICY "誰でも読める木の削りの履歴表" ON ticks FOR SELECT USING (true);
CREATE POLICY "誰でも読める地域の天気表" ON weather_hourly FOR SELECT USING (true);
CREATE POLICY "誰でも読める為替の表" ON fx_daily FOR SELECT USING (true);
CREATE POLICY "誰でも読める効果の表" ON effects FOR SELECT USING (true);
CREATE POLICY "誰でも読める取得失敗の記録表" ON data_notices FOR SELECT USING (true);

-- 本人だけ読める表
CREATE POLICY "本人だけが読めるユーザー表" ON users FOR SELECT USING (auth.uid() = id);
CREATE POLICY "本人だけが読めるユーザーアイテム表" ON user_items FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "本人だけが読める木の支援者表" ON tree_supporters FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "本人だけが読める効果の参加者表" ON effect_participants FOR SELECT USING (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER 
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$ 
BEGIN
	INSERT INTO public.users(id,display_name)
	VALUES (new.id,new.raw_user_meta_data ->> 'displayName')
	ON CONFLICT (id) DO NOTHING;
	
	INSERT INTO public.user_items(user_id, has_item)
	VALUES (new.id,true)
	ON CONFLICT (user_id) DO NOTHING;
	
	RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
	AFTER INSERT ON auth.users
	FOR EACH ROW
	EXECUTE FUNCTION public.handle_new_user();
	
