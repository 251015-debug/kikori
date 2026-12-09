CREATE TABLE regions IF NOT EXISTS {
    code TEXT NOT NULL PRIMARY KEY ,  --地域コード
    name TEXT NOT NULL, -- 地域名
    representative_city TEXT NOT NULL, --代表都市（天気の取得地点)
    lat NUMERIC NOT NULL, --緯度
    lon NUMERIC NOT NULL -- 経度
};
ALERT TABLE regions ENABLE ROW LEVEL SECURITY;

CREATE TABLE items IF NOT EXISTS{
    id TEXT PRIMARY KEY NOT NULL, --アイテムのid (onigiri, bread, chocolate など)
    name TEXT NOT NULL, -- 表示名(おにぎり、パン、チョコ)
    image_key TEXT NOT NULL, --画像の名前(item-onigiri)
    sort_order INT NOT NULL DEFAULT 0, --表示の順番
    is_active BOOLEAN NOT NULL DEFAULT TRUE, --選べるかどうか
};

ALERT TABLE items ENABLE ROW LEVEL SECURITY;

CREATE TABLE characters IF NOT EXISTS {
    id TEXT PRIMARY KEY NOT NULL, --キャラクターのid
    name TEXT NOT NULL, --表示名(木こり、チェンソーなど)
    image_key TEXT NOT NULL,-- 画像の名前
    sort_order INT  NOT NULL DEFAULT 0, --表示の順番
    is_active BOOLEAN NOT NULL DEFAULT TRUE,-- 選べるかどうか
};

ALERT TABLE characters ENABLE ROW LEVEL SECURITY;

CREATE TABLE users IF NOT EXISTS {
    id UUID NOT NULL PRIMARY KEY,--Supabase Authと同じID
    display_name TEXT, -- 表示名
    region_code TEXT, --応援している地域
    region_changed_at TIMESTAMPTZ ON UPDATE CURRENT_TIMESTAMP, --地域を変えた時刻
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP, --作成日時
    selected_character_id TEXT NOT NULL DEFAULT "lumberjack"--今使っているキャラクター種類だけ選べる

    FOREIGN KEY(selected_character_id) REFERENCES characters(id)
    FOREIGN KEY (region_code) REFERENCES regions(code),
    FOREIGN KEY (id) REFERENCES auth.users(id) on delete cascade, --自動作成されるAuthテーブルのid 退会処理をすると自動でuserテーブルのidも消える
};
ALERT TABLE users ENABLE ROW LEVEL SECURITY;

CREATE TABLE user_items IF NOT EXISTS {
    user_id UUID NOT NULL PRIMARY KEY, --利用者ID
    has_item BOOLEAN NOT NULL DEFAULT TRUE , --使えるかどうか
    next_item_at TIMESTAMPTZ DEFAULT NULL, --次に使える時刻
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,--更新日時
    selected_item_id TEXT NOT NULL DEFAULT "onigiri", --今使おうとしているアイテム所持は一個。種類だけ選ぶ

    FOREIGN KEY (selected_item_id) REFERENCES items(id),
};
ALERT TABLE user_items ENABLE ROW LEVEL SECURITY;


CREATE TABLE trees IF NOT EXISTS {
    id UUID NOT NULL PRIMARY KEY DEFAULT gen_random_uuid(), --木のid
    region_code TEXT NOT NULL , -- 地域
    week_start_at TIMESTAMPTZ NOT NULL , --記録上の開始(日曜23:50)
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP, --作成日時
    hp_remainning NUMERIC NOT NULL DEFAULT 1000, --残りのHP(ゲージは残りHP÷1000)
    status TEXT NOT NULL DEFAULT "active",-- active / completed / unfinished
    completed_at TIMESTAMPTZ DEFAULT NULL, -- 倒れた日時
    last_tick_at TIMESTAMPTZ  DEFAULT NULL, --この木の処理済みの位置

    FOREIGN KEY region_code REFERENCES regions(code),
};
ALERT TABLE trees ENABLE ROW LEVEL SECURITY;

CREATE TABLE tree_result IF NOT EXISTS {
    tree_id UUID NOT NULL PRIMARY KEY, --木のid
    cheer_count INT NOT NULL DEFAULT 0, --応援者の人数
    failed_fetch_count INT NOT NULL DEFAULT 0, --取得失敗の区間数
    event_summary JSONB DEFAULT NULL, --イベントの集計
    is_completed BOOLEAN NOT NULL FALSE, --倒れたかどうか

    FOREIGN KEY trees_id REFERENCES trees(id),
};

ALERT TABLE tree_result ENABLE ROW LEVEL SECURITY;

CREATE TABLE IF NOT EXISTS {
};
ALERT TABLE regions ENABLE ROW LEVEL SECURITY;

CREATE TABLE IF NOT EXISTS {
};
ALERT TABLE regions ENABLE ROW LEVEL SECURITY;

CREATE TABLE IF NOT EXISTS {
};
ALERT TABLE regions ENABLE ROW LEVEL SECURITY;

CREATE TABLE IF NOT EXISTS {
};
ALERT TABLE regions ENABLE ROW LEVEL SECURITY;

