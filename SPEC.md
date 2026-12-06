# SPEC.md

木こりの森の設計をまとめたファイルです。
ゲームの仕様（計算式、ルール、DB、API）の詳細は `kikori_no_mori_spec.md`、画面の詳細は `kikori_no_mori_screen_design.md`、開発の進め方は `木こりの森_開発計画.md` を参照してください。
開発のルールは `AGENTS.md`、プロジェクトの概要は `README.md` にあります。

## 1. 技術構成

| 項目 | 採用 |
|---|---|
| フロント・API | Next.js（App Router） |
| 言語 | JavaScript（ESModules / JSX）、型はJSDoc |
| スタイル | Tailwind CSS |
| 公開 | Vercel（Hobbyプラン） |
| DB・認証・保存 | Supabase（PostgreSQL、Supabase Auth、Storage） |
| ログイン | メールとパスワード |
| 天気 | Open-Meteo（1日4回、6時間分をまとめて取得しDBに保存） |
| 為替 | Frankfurter（1日1回） |
| 定期実行 | GitHub Actions（Vercel Cronは使わない） |
| テスト | Jest、React Testing Library、jest-dom、user-event |
| 木こりの絵 | 自作のドット絵 |

## 2. 開発の段階（Phase）

- Phase 0：プロジェクト初期構築
- Phase 1：Mock画面制作（DB・外部APIには接続しない）
- Phase 2：DB設計・構築
- Phase 3：DB接続・認証
- Phase 4：ゲームロジック（UIから独立した関数として実装）
- Phase 5：外部API・データ取得・キャッシュ
- Phase 6：バックエンドAPI
- Phase 7：ゲーム定期処理（GitHub Actions）
- Phase 8：UIと実データの結合
- Phase 9：総合テスト・リリース

## 3. ディレクトリ構成

```text
src/
├── app/                     # ページ（URLに対応）
│   ├── layout.jsx           # 全画面の外枠
│   ├── page.jsx             # トップ（/）
│   ├── region/              # 地域選択（/region）
│   ├── regions/[code]/      # 地域詳細（/regions/[code]）
│   ├── login/               # ログイン（/login）
│   ├── signup/              # 新規登録（/signup）
│   ├── me/                  # マイページ（/me）
│   ├── memorial/            # 記念板（/memorial）
│   └── archive/             # 未達成記録（/archive）
├── components/              # 部品（画面から使う）
│   ├── common/
│   ├── tree/
│   ├── top/
│   ├── region/
│   ├── memorial/
│   ├── auth/
│   └── me/
├── lib/
│   └── data/                # データ取得の入口
├── mocks/                   # Phase 1のMockデータ
├── types/                   # JSDocの型定義
public/
└── images/                  # 木の画像、木こりのスプライト
__tests__/                   # テスト
```

## 4. 共通部品（components）

### common/（全画面で使う）

| 名前 | 役割 |
|---|---|
| Header | ナビゲーションとログイン状態。layoutに置く |
| Footer | 学習用の注意文。layoutに置く |
| Button | ボタンの見た目と動き（`variant`、`disabled`） |
| Modal | 背景を暗くして拡大表示する枠 |
| AlertBanner | 取得失敗・障害などの告知 |
| LoadingSkeleton | 読み込み中の灰色の枠 |
| ErrorMessage | 「読み込めませんでした」と再読み込み |
| EmptyState | 「まだデータがありません」 |

### tree/（木と天気）

| 名前 | 役割 |
|---|---|
| TreeImage | 木の絵を1枚表示（`variant`：`notched` / `fallen`、`size`：`small` / `large`）。文字は持たない |
| TreeGauge | 残りの%を表示する |
| BigTree | 応援中の木を大きく表示（TreeImage、TreeGauge、WeatherBadge） |
| MiniTree | 8地域のミニ表示用。ゲージ中心 |
| LumberjackSprite | 木こりのコマ送りアニメーション |
| WeatherBadge | 天気の名前とアイコン |

### top/（トップ画面）

| 名前 | 役割 |
|---|---|
| RegionMiniGrid | 8地域のMiniTreeを並べる |
| NextTreePending | 「次の木を準備中です」 |
| WeekEndBanner | 日曜深夜の待機期間の告知 |

### region/（地域詳細・地域選択）

| 名前 | 役割 |
|---|---|
| EffectStatus | 効果の残り時間、延長回数、上限まで |
| ItemStatus | 自分のアイテム（所持数、復活時刻） |
| ThrowItemButton | 投げるボタン。状態に応じて文言と有効・無効を切り替える |
| EventHistoryCard | その週のイベント履歴 |
| RegionHistoryLink | 地域の記録への入口 |
| RegionRadioList | 8地域を選ぶ一覧 |
| RegionChangeNotice | 「今週は変更済みです」の表示 |

### memorial/（記念板・未達成記録）

| 名前 | 役割 |
|---|---|
| MemorialCard | 看板1枚（倒れた木、名前、倒れた日、応援人数） |
| ArchiveCard | 刻まれた木1枚（切り込みの木の小さい画像、最終ゲージ、応援人数） |
| TreeDetailModal | 拡大表示の中身 |

### auth/（ログイン・新規登録）

| 名前 | 役割 |
|---|---|
| TextField | ラベル、入力欄、エラー文 |
| AuthForm | ログイン・新規登録のフォームと入力チェック |

### me/（マイページ・地域の記録）

| 名前 | 役割 |
|---|---|
| ProfileSummary | 表示名、応援地域、アイテムの要約 |
| JoinedTreeList | 参加した木の一覧 |
| JoinedBadge | 「参加済み」の印 |

## 5. 未決定の点

- 停止フラグの名前（`game_stopped`か`is_stopped`か）
- 天気の取得失敗時の扱い（直前のキャッシュを使うか、保留して基本値にするか）
- 強風の閾値、天気の分類表の細部
- 為替の閾値（Frankfurterの1年分のデータで決める）
- 基本ダメージの最終値（2.25は仮）
- `/api/state`で閲覧時に補完を行うか（計画では行わない）
- 画面のURL（`/regions/[code]`）の最終確認
- **追加する外部APIの範囲（後で決める）**
  - 日本の祝日（Nager.Date）、日の出・日の入り（Open-Meteo）を入れるかどうか
  - 為替（Frankfurter）を「道具の値段」として使う形を続けるかどうか
  - 取得に失敗したときの扱い（天気と同じにするか）
- **木の削り値の計算（後で決める）**
  - 削り量の式（現在の仮の式：基本ダメージ × 天気 × 為替 × 効果倍率）
  - 夜の係数、祝日や道具の値段による木こりの数の増減、その上限と下限
  - 基本ダメージの最終値（2.25は仮）
  - 上の式は仮置きであり、これらが決まるまで実装の数値は確定しない

## 6. 開発環境

- 開発は、自分のPC（Local）で行う。
- DBを使うテストは、Docker Desktop上のローカルSupabaseで行う。
- 本番のDB、および共有の開発用DBには、テストから接続しない。
- 外部API（Open-Meteo、Frankfurter、Nager.Date）の返り値は、テスト用のファイル（fixture）に保存して使う。

## 7. トップと地域詳細の画面構成（確認済み）

- 確認図：`kikori_screen_confirm.html`（番号1〜9が正式な構成）
- 動きの参考：`kikori_prototype.html`（コードは写さず、考え方だけ参考にする）

### 7.1 番号と要素

1. **ヘッダー**：テキストのボタンを並べる（地域、記念板、未達成記録、マイページ、ログイン）。画像は使わない
2. **天気の背景**：画面全体の背景を天気で切り替える。静止画1枚ずつで動かさない。鳥・雲・雨粒は画像の中に描く。未知の天気は晴れの背景
3. **天気の帯**：天気の名前と効果の文字を右から左へ流す。天気で流れる速さを変える。視差効果を減らす設定では止める
4. **ゲージ**：葉の上に重ねる。バーと「残り○%」の両方を出す
5. **木**：葉と幹を1枚の画像にまとめる。切り込みの木と倒れた木の2種類
6. **木こり**：幹の前に並べる。人数は文字で出さない。斧の動きはIssue #10で決める（それまで仮の枠）
7. **右の円**：意味が未確定。今回は作らない
8. **アイテム**：右下の丸いボタン。効果の残り時間と所持数を、アイテムの近くに出す
9. **地面**：CSSの線。晴れは乾いた色、雨は湿った色で表す

### 7.2 コンポーネントの扱い

| 扱い | 部品 |
|---|---|
| 新規 | WeatherBackground、WeatherTicker、TreeStage（舞台）、LumberjackSprite（仮の枠） |
| 変更 | Header、TreeGauge、TreeImage、ThrowItemButton |
| 配置（中身は既存のまま、位置を決める） | EffectStatus、ItemStatus |
| 地域詳細では使わない（削除は保留） | BigTree、WeatherBadge |
| 地域詳細では使わない | EventHistoryCard（記念板の拡大表示で使う） |
| トップに残す | MiniTree、RegionMiniGrid（8地域のミニ表示） |
| 未決定（トップ） | NextTreePending、WeekEndBanner の出し方 |

### 7.3 決定した配置

- EffectStatusはアイテムの近くに出す。効果がないときは何も出さない。延長回数は残り時間の下に小さく出してよい
- ItemStatusはアイテムの近くに出す。所持0のときは次の復活時刻を出す
- トップの8地域ミニ表示は残す

### 7.4 未決定

- 右の円（7番）の意味
- 天気の背景の範囲（全体を基本とし、左右の枠は仮）
- 天気の帯の具体的な速さ
- 木こりのアニメーション（CSS図形か、スプライト画像か）：Issue #10
- 所持数の位置（アイテムの横か下か）
- トップの応援中の木の表示（BigTreeを縮小して使うか）

### 7.5 画像の一覧

- 木：2枚（切り込み、倒れた）
- 天気の背景：5枚（晴れ、曇り、雨、雪、強風）
- アイテム：1枚
- 木こり：画像にする場合のみ（CSS図形なら0枚）
- 地面：CSSで作る（0枚）
- 天気の帯：文字と絵文字で流す（0枚）