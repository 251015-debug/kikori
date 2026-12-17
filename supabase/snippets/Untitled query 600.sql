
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
