CREATE TABLE  IF NOT EXISTS regions(
    code TEXT NOT NULL PRIMARY KEY ,  --地域コード
    name TEXT NOT NULL, -- 地域名
    representative_city TEXT NOT NULL, --代表都市（天気の取得地点)
    lat NUMERIC NOT NULL, --緯度
    lon NUMERIC NOT NULL -- 経度
);
ALTER TABLE regions ENABLE ROW LEVEL SECURITY;

CREATE TABLE IF NOT EXISTS items(
    id TEXT PRIMARY KEY NOT NULL, --アイテムのid (onigiri, bread, chocolate など)
    name TEXT NOT NULL, -- 表示名(おにぎり、パン、チョコ)
    image_key TEXT NOT NULL, --画像の名前(item-onigiri)
    sort_order INT NOT NULL DEFAULT 0, --表示の順番
    is_active BOOLEAN NOT NULL DEFAULT TRUE --選べるかどうか
);

ALTER TABLE items ENABLE ROW LEVEL SECURITY;

CREATE TABLE IF NOT EXISTS characters (
    id TEXT PRIMARY KEY NOT NULL, --キャラクターのid
    name TEXT NOT NULL, --表示名(木こり、チェンソーなど)
    image_key TEXT NOT NULL,-- 画像の名前
    sort_order INT  NOT NULL DEFAULT 0, --表示の順番
    is_active BOOLEAN NOT NULL DEFAULT TRUE-- 選べるかどうか
);

ALTER TABLE characters ENABLE ROW LEVEL SECURITY;

CREATE TABLE IF NOT EXISTS users(
    id UUID NOT NULL PRIMARY KEY,--Supabase Authと同じID
    display_name TEXT, -- 表示名
    region_code TEXT, --応援している地域
    region_changed_at TIMESTAMPTZ, --地域を変えた時刻
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(), --作成日時
    selected_character_id TEXT NOT NULL DEFAULT 'lumberjack',--今使っているキャラクター種類だけ選べる

    CONSTRAINT users_character_fk FOREIGN KEY(selected_character_id) REFERENCES characters(id),
    CONSTRAINT users_region_fk FOREIGN KEY (region_code) REFERENCES regions(code),
    CONSTRAINT users_auth_fk FOREIGN KEY (id) REFERENCES auth.users(id) on delete cascade --自動作成されるAuthテーブルのid 退会処理をすると自動でuserテーブルのidも消える
);
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

CREATE TABLE IF NOT EXISTS user_items(
    user_id UUID NOT NULL PRIMARY KEY, --利用者ID
    has_item BOOLEAN NOT NULL DEFAULT TRUE , --使えるかどうか
    next_item_at TIMESTAMPTZ , --次に使える時刻
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),--更新日時
    selected_item_id TEXT NOT NULL DEFAULT 'onigiri', --今使おうとしているアイテム所持は一個。種類だけ選ぶ

		CONSTRAINT user_items_user_fk FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT user_items_character_fk FOREIGN KEY (selected_item_id) REFERENCES items(id)
);
ALTER TABLE user_items ENABLE ROW LEVEL SECURITY;

CREATE TABLE admins (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE admins ENABLE ROW LEVEL SECURITY;


CREATE TABLE IF NOT EXISTS trees(
    id UUID NOT NULL PRIMARY KEY DEFAULT gen_random_uuid(), --木のid
    region_code TEXT NOT NULL , -- 地域
    week_start_at TIMESTAMPTZ NOT NULL , --記録上の開始(日曜23:50)
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(), --作成日時
    hp_remaining NUMERIC NOT NULL DEFAULT 1000, --残りのHP(ゲージは残りHP÷1000)
    status TEXT NOT NULL DEFAULT 'active',-- active / completed / unfinished
    completed_at TIMESTAMPTZ , -- 倒れた日時
    last_tick_at TIMESTAMPTZ  , --この木の処理済みの位置

    CONSTRAINT trees_region_fk FOREIGN KEY (region_code) REFERENCES regions(code),
		CONSTRAINT trees_status_check CHECK(status IN ('active','completed','unfinished')),
		CONSTRAINT trees_region_week_uq UNIQUE (region_code, week_start_at)
);

ALTER TABLE trees ENABLE ROW LEVEL SECURITY;

CREATE TABLE IF NOT EXISTS tree_results(
    tree_id UUID NOT NULL PRIMARY KEY, --木のid
    cheer_count INT NOT NULL DEFAULT 0, --応援者の人数
    failed_fetch_count INT NOT NULL DEFAULT 0, --取得失敗の区間数
    event_summary JSONB , --イベントの集計
    is_completed BOOLEAN NOT NULL DEFAULT FALSE, --倒れたかどうか

    CONSTRAINT tree_result_tree_fk FOREIGN KEY (tree_id) REFERENCES trees(id) ON DELETE CASCADE
);

ALTER TABLE tree_results ENABLE ROW LEVEL SECURITY;

CREATE TABLE  IF NOT EXISTS tree_supporters(
	tree_id UUID NOT NULL , --木のid
	user_id UUID NOT NULL , -- 利用者ID
	first_cheered_at TIMESTAMPTZ NOT NULL DEFAULT now(), --最初に応援した時刻
	throw_count INT NOT NULL DEFAULT 0,
	
	PRIMARY KEY(tree_id,user_id),
	
	CONSTRAINT tree_supporters_user_fk FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
	CONSTRAINT tree_supporters_tree_fk FOREIGN KEY (tree_id) REFERENCES trees(id)
);
ALTER TABLE tree_supporters ENABLE ROW LEVEL SECURITY;

CREATE TABLE  IF NOT EXISTS ticks(
	id UUID NOT NULL PRIMARY KEY DEFAULT gen_random_uuid(), 
	tree_id UUID NOT NULL,
	tick_start TIMESTAMPTZ NOT NULL ,
	weather_type TEXT NOT NULL ,
	fx_factor NUMERIC NOT NULL DEFAULT 1.0,
	effect_seconds NUMERIC NOT NULL DEFAULT 0,
	damage NUMERIC NOT NULL,
	is_fallback BOOLEAN NOT NULL DEFAULT FALSE,
	
	CONSTRAINT ticks_tree_fk FOREIGN KEY (tree_id) REFERENCES trees(id),
	CONSTRAINT ticks_tree_tick_uq UNIQUE(tree_id,tick_start)
);
ALTER TABLE ticks ENABLE ROW LEVEL SECURITY;

CREATE TABLE  IF NOT EXISTS weather_hourly(
	region_code TEXT NOT NULL ,
	observed_at TIMESTAMPTZ NOT NULL ,
	weather_type TEXT ,
	wind_speed NUMERIC ,
	status TEXT NOT NULL DEFAULT 'ok',
	fetched_at TIMESTAMPTZ NOT NULL DEFAULT now(),
	
	PRIMARY KEY (region_code,observed_at),
	CONSTRAINT weather_hourly_region_fk FOREIGN KEY (region_code) REFERENCES regions(code)
);
ALTER TABLE weather_hourly ENABLE ROW LEVEL SECURITY;

CREATE TABLE  IF NOT EXISTS fx_daily(
	rate_date DATE NOT NULL PRIMARY KEY,
	usd_jpy NUMERIC,
	status TEXT NOT NULL DEFAULT 'ok',
	is_fallback BOOLEAN  NOT NULL DEFAULT FALSE,
	fetched_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE fx_daily ENABLE ROW LEVEL SECURITY;

CREATE TABLE  IF NOT EXISTS effects(
	id UUID PRIMARY KEY NOT NULL DEFAULT gen_random_uuid(),
	tree_id UUID NOT NULL,
	starter_user_id UUID NOT NULL,
	started_at TIMESTAMPTZ NOT NULL,
	cap_at TIMESTAMPTZ NOT NULL,
	expires_at TIMESTAMPTZ NOT NULL,
	extend_count INT NOT NULL DEFAULT 0,
	is_active BOOLEAN NOT NULL DEFAULT TRUE,
	
	CONSTRAINT effects_starter_fk FOREIGN KEY (starter_user_id) REFERENCES users(id) ON DELETE SET NULL,
	CONSTRAINT effects_tree_fk FOREIGN KEY (tree_id) REFERENCES trees(id)
);
ALTER TABLE effects ENABLE ROW LEVEL SECURITY;

CREATE TABLE  IF NOT EXISTS effect_participants(
	effect_id UUID NOT NULL ,
	user_id UUID NOT NULL ,
	used_at TIMESTAMPTZ NOT NULL DEFAULT now(),
	PRIMARY KEY(effect_id,user_id),
	
	CONSTRAINT effect_participants_user_fk FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
	CONSTRAINT effect_participants_effect_fk FOREIGN KEY (effect_id) REFERENCES effects(id) ON DELETE CASCADE
);
ALTER TABLE effect_participants ENABLE ROW LEVEL SECURITY;

CREATE TABLE  IF NOT EXISTS process_state(
	id INT NOT NULL PRIMARY KEY DEFAULT 1 CHECK( id = 1 ),
	last_processed_at TIMESTAMPTZ ,
	locked_until TIMESTAMPTZ  ,
	locked_by TEXT 
);
ALTER TABLE process_state ENABLE ROW LEVEL SECURITY;

CREATE TABLE  IF NOT EXISTS app_settings(
	key TEXT NOT NULL PRIMARY KEY,
	value TEXT ,
	updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE app_settings ENABLE ROW LEVEL SECURITY;

CREATE TABLE  IF NOT EXISTS data_notices(
	id UUID NOT NULL PRIMARY KEY DEFAULT gen_random_uuid(),
	region_code TEXT ,
	kind TEXT NOT NULL,
	period_start TIMESTAMPTZ NOT NULL,
	period_end TIMESTAMPTZ NOT NULL,
	reason TEXT NOT NULL,
	fallback_used TEXT ,
	created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
	
	CONSTRAINT data_notices_region_fk FOREIGN KEY (region_code) REFERENCES regions(code)
);
ALTER TABLE data_notices ENABLE ROW LEVEL SECURITY;


INSERT INTO regions (code, name, representative_city, lat, lon) VALUES
  ('hokkaido', '北海道',   '札幌', 43.06, 141.35),   -- 札幌
  ('tohoku',   '東北',     '仙台', 38.27, 140.87),   -- 仙台
  ('kanto',    '関東',     '東京', 35.68, 139.69),   -- 東京
  ('chubu',    '中部',     '名古屋', 35.18, 136.91), -- 名古屋
  ('kinki',    '近畿',     '大阪', 34.69, 135.50),   -- 大阪
  ('chugoku',  '中国',     '広島', 34.40, 132.46),   -- 広島
  ('shikoku',  '四国',     '高松', 34.34, 134.04),   -- 高松
  ('kyushu',   '九州・沖縄', '福岡', 33.59, 130.40)  -- 福岡
ON CONFLICT (code) DO NOTHING;

-- キャラクター（3種類）
INSERT INTO characters (id, name, image_key, sort_order, is_active) VALUES
  ('lumberjack', '木こり',   'lumberjack', 1, TRUE),  -- 初期値
  ('chainsaw',   'チェ-ンソー', 'chainsaw',   2, TRUE),
  ('puncher',    'パンチ',   'punch',    3, TRUE)
ON CONFLICT (id) DO NOTHING;

-- アイテム（3種類。4つ目は未決定）
INSERT INTO items (id, name, image_key, sort_order, is_active) VALUES
  ('onigiri',   'おにぎり', 'onigiri',   1, TRUE),  -- 初期値
  ('bread',     'パン',     'bread',     2, TRUE),
  ('choco', 'チョコ',   'choco', 3, TRUE)
ON CONFLICT (id) DO NOTHING;

-- 設定（停止フラグは最初は false）
INSERT INTO app_settings (key, value) VALUES
  ('game_stopped', 'false')                        -- 停止フラグ（false = 動いている）
ON CONFLICT (key) DO NOTHING;

-- 処理の位置（1行だけ）
INSERT INTO process_state (id) VALUES (1)           -- 常に1行だけ
ON CONFLICT (id) DO NOTHING;