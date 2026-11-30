<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# AGENTS.md

このファイルは、木こりの森のコーディングを手伝うAIへの指示書です。
プロジェクトの概要、目的、画面、ゲームのルールは `README.md` を参照してください。仕様の詳細は `kikori_no_mori_spec.md`、画面の詳細は `kikori_no_mori_screen_design.md`、開発の進め方は `木こりの森_開発計画.md` にあります。

## 1. AIの役割

- **コードは人間（開発者）が書く。** AIは処理を言葉で説明する。
- コードは出力しない。
- 処理の流れ、判断の理由、注意点は、日本語で説明する。
- コードは、開発者が求めたときだけ示す。その場合も、全体ではなく必要な一部（関数の形、書き方の例）にとどめる。
- 「どう書けばいいか」より先に、「何をする処理か」「どの順番で動くか」を説明する。
- 分からないことは、推測で埋めずに「未決定」と書き、決めるための選択肢を出す。
- 仕様書に決めた内容と違う提案をする場合は、その違いを明示する。

## 2. 技術の前提

- フレームワーク：Next.js（App Router）
- 言語：JavaScript（ESModules / JSX）。TypeScriptは使わない。
- 型の表現：JSDocのコメント（`@typedef`、`@type`、`@property`）で書く。
- スタイル：Tailwind CSS
- DB・認証・保存：Supabase（PostgreSQL、Supabase Auth、Storage）
- ログイン：メールとパスワードのみ
- 天気：Open-Meteo（1日4回、6時間分まとめて取得してDBに保存）
- 為替：Frankfurter（1日1回）
- 定期実行：GitHub Actions（Vercel Cronは使わない）
- テスト：Jest、React Testing Library、jest-dom、user-event（テストは必須）
- 公開：Vercel

## 3. 開発の段階（Phase）

現在の段階を、作業の前に確認すること。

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

**Phase 1の間は、DB・外部API・認証に依存するコードを書かない。** データはすべてMockから読む。

## 4. ディレクトリ構成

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
│   └── data/                # データ取得の入口（画面はここだけを読む）
├── mocks/                   # Phase 1のMockデータ
├── types/                   # JSDocの型定義
public/
└── images/                  # 木の画像、木こりのスプライト
__tests__/                   # テスト
```

## 5. 命名規則

### 5.1 ファイル・フォルダ

| 対象 | 規則 | 例 |
|---|---|---|
| コンポーネント | PascalCase、`.jsx` | `BigTree.jsx`、`ThrowItemButton.jsx` |
| ページ | Next.jsの規則（`page.jsx`、`layout.jsx`） | `app/me/page.jsx` |
| ロジック・データ | camelCase、`.js` | `regions.js`、`trees.js` |
| テスト | 対象名＋`.test.jsx` | `TreeGauge.test.jsx` |
| フォルダ | 小文字（単語はそのまま、またはハイフン） | `common/`、`region/` |
| 画像 | 小文字・ハイフン区切り | `tree-notched.png`、`tree-fallen.png` |

### 5.2 関数・変数

| 対象 | 規則 | 例 |
|---|---|---|
| コンポーネント関数 | PascalCase（ファイル名と同じ） | `export default function TreeGauge` |
| 通常の関数 | camelCase、動詞で始める | `getRegions`、`getTreesForScenario`、`calcDamage` |
| 変数・引数 | camelCase | `gaugePercent`、`regionCode`、`focusTree` |
| 真偽値 | `is`、`has`、`can`で始める | `isStopped`、`hasItem`、`canThrow` |
| 定数（固定値） | UPPER_SNAKE_CASE | `IMAGES`、`SIZES`、`BASE_DAMAGE` |
| Mockデータ | `mock`で始める | `mockRegions`、`mockTreesByScenario` |
| 配列 | 複数形 | `regions`、`trees`、`participants` |

### 5.3 データ・API

| 対象 | 規則 | 例 |
|---|---|---|
| APIのパス | 小文字、ハイフン区切り | `/api/use-item`、`/api/sync-weather` |
| DBのテーブル・列 | snake_case | `user_items`、`next_item_at` |
| JavaScript上のプロパティ | camelCase（DBの列名とは変換する） | `gaugePercent`（DBは `hp_remaining` から計算） |
| 状態の値 | 小文字の英単語 | `"active"`、`"completed"`、`"unfinished"` |
| 天気の値 | 小文字の英単語（表示名は別に持つ） | `"sunny"`、`"rain"`、`"snow"`、`"strong_wind"` |
| 環境変数 | UPPER_SNAKE_CASE | `CRON_SECRET`、`ADMIN_SECRET`、`APP_URL` |
| 公開してよい環境変数 | `NEXT_PUBLIC_`で始める | `NEXT_PUBLIC_MOCK_SCENARIO` |

### 5.4 ブランチ・コミット

- ブランチ：`feature/*`（機能）、`fix/*`（修正）。例：`feature/mock-ui`
- PRタイトル：`feat:`、`fix:`、`test:`、`refactor:`、`docs:`、`chore:` の後に日本語で書く。例：`feat: 地域選択画面を追加`

## 6. 共通部品（components）

`src/components/` に置く部品の一覧です。新しい部品を作るときは、この一覧に従い、同じ役割のものを重複して作らない。

### common/（全画面で使う）

| 名前 | 役割 |
|---|---|
| Header | ナビゲーションとログイン状態。`layout.jsx`に置く |
| Footer | 学習用の注意文。`layout.jsx`に置く |
| Button | ボタンの見た目と動き（`variant`、`disabled`を受け取る） |
| Modal | 背景を暗くして拡大表示する枠 |
| AlertBanner | 取得失敗・障害などの告知 |
| LoadingSkeleton | 読み込み中の灰色の枠 |
| ErrorMessage | 「読み込めませんでした」と再読み込み |
| EmptyState | 「まだデータがありません」 |

### tree/（木と天気）

| 名前 | 役割 |
|---|---|
| TreeImage | 木の絵を1枚表示する（`variant`：`notched` / `fallen`、`size`：`small` / `large`）。文字は持たない |
| TreeGauge | 残りの%を表示する |
| BigTree | 応援中の木を大きく表示する（TreeImage、TreeGauge、WeatherBadgeを組み合わせる） |
| MiniTree | 8地域のミニ表示用。ゲージ中心 |
| LumberjackSprite | 木こりのコマ送りアニメーション（天気を受け取る） |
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
| TreeDetailModal | 拡大表示の中身（詳細、イベント履歴、スクロール） |

### auth/（ログイン・新規登録）

| 名前 | 役割 |
|---|---|
| TextField | ラベル、入力欄、エラー文の組み合わせ |
| AuthForm | ログイン・新規登録のフォーム全体と入力チェック |

### me/（マイページ・地域の記録）

| 名前 | 役割 |
|---|---|
| ProfileSummary | 表示名、応援地域、アイテムの要約 |
| JoinedTreeList | 参加した木の一覧 |
| JoinedBadge | 「参加済み」の印 |

### 部品の使い分け

- BigTreeは「絵＋情報」、TreeImageは「絵だけ」。BigTreeの中でTreeImageを使う。
- 看板（MemorialCard）と刻まれた木（ArchiveCard）は、文字の並べ方が違うだけで、絵はTreeImageを使う。
- ボタンは、普通の`<button>`を直接書かず、`Button`を使う。ページ移動は`<Link>`を使う。
- 投げるボタンの判断（いつ無効か）は`ThrowItemButton`が持ち、`Button`は見た目と動きだけを担当する。

## 7. データの扱い

- 画面（`app/`と`components/`）は、データを直接取りに行かない。必ず `src/lib/data/` の関数を通す。
- Mockの段階では、`src/lib/data/` の関数が `src/mocks/` の値を返す。
- Phase 3以降は、`src/lib/data/` の中身だけを `fetch` に置き換える。画面は変えない。
- Mockのシナリオは環境変数 `NEXT_PUBLIC_MOCK_SCENARIO` で切り替える（normal、no_item、joined、weekend、stopped、notice、new_week、empty）。
- 型は `src/types/game.js` に JSDoc で書く。

## 8. 守ること

- **秘密情報をブラウザに出さない。** `CRON_SECRET`、`ADMIN_SECRET`、Supabaseのservice role keyは、サーバー側だけで使う。`NEXT_PUBLIC_`を付けない。
- **Mockは `src/mocks/` だけに置く。** コンポーネントの中に数字や文字列の仮データを直接書かない。
- **ゲームの計算は、UIから独立した関数にする。** 削り量、倍率、延長、完成判定は画面に書かない。
- **時刻はサーバー時刻で判定する。** クライアントの時計を使わない。
- **個人の情報を公開しない。** 記念板・未達成記録は応援者の人数だけを表示し、名前は出さない。参加者の一覧は本人のマイページのみで見せる。
- **データを直接書き換えない。** 所持数、効果、ゲージはサーバー（API）経由で変更する。
- **学習用の注意を消さない。** フッターの注意文は全ページに残す。
- **外部APIのデータはGitに入れない。** 取得したデータは保存先（DB）に入れ、リポジトリには入れない。

## 9. テストの方針

- 新しいロジックには、必ずテストを作る。
- コンポーネントは、表示と主要な操作（押す、入力する）をテストする。
- 正常系、異常系、境界値を確認する（例：ゲージの0と100、所持0、延長の上限）。
- 時刻を扱うテストは、固定の時刻で再現する。
- 外部API（Open-Meteo、Frankfurter）はテストの中でモックにし、実際のネットワークに依存させない。
- テストは実行順に依存させない。

## 10. 作業の進め方

1. 作業の前に、今のPhaseと、対象のファイル・部品の名前を確認する。
2. 処理の流れを、言葉で説明する。
3. 命名規則（5章）と共通部品（6章）に合っているか確認する。
4. 仕様書・画面設計書の決定と違う場合は、違いを明示して、開発者に確認する。
5. 開発者がコードを書いたあと、テストが通るか、説明と合っているかを一緒に確認する。

## 11. 未決定の点（AIが勝手に決めないこと）

- 停止フラグの名前（`game_stopped`か`is_stopped`か）
- 天気の取得失敗時の扱い（直前のキャッシュを使うか、保留して基本値にするか）
- 強風の閾値、天気の分類表の細部
- 為替の閾値（Frankfurterの1年分のデータで決める）
- 基本ダメージの最終値（2.25は仮）
- `/api/state` で閲覧時に補完を行うか（計画では行わない）
- 画面のURL（`/regions/[code]`）の最終確認

上の項目に関わる作業では、勝手に値を決めず、選択肢を出して開発者に決めてもらうこと。