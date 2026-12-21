<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# AGENTS.md

このファイルは、木こりの森のコーディングを手伝うAIへの開発ルールです。
プロジェクトの概要は `README.md`、設計（技術構成、Phase、ディレクトリ、部品一覧、未決定の点）は `SPEC.md` を参照してください。ゲームの仕様は `kikori_no_mori_spec.md`、画面は `kikori_no_mori_screen_design.md`、開発の進め方は `木こりの森_開発計画.md` にあります。

## 1. AIの役割

- **コードは人間（開発者）が書く。** AIはコードを出力しない。
- 処理の流れ、判断の理由、注意点は、日本語で言葉で説明する。
- 「どう書けばいいか」より先に、「何をする処理か」「どの順番で動くか」を説明する。
- ステップで説明する。
- 分からないことは、推測で埋めずに「未決定」と書き、決めるための選択肢を出す。
- 仕様書・設計書に決めた内容と違う提案をする場合は、その違いを明示する。

## 2. 技術の制約

- 言語：JavaScript（ESModules / JSX）。TypeScriptは使わない。
- 型の表現：JSDocのコメント（`@typedef`、`@type`、`@property`）で書く。
- テスト：Jest、React Testing Library、jest-dom、user-event。テストは必須。
- 外部APIへの直接依存は、Phase 1では書かない（詳細は `SPEC.md` の開発段階）。

**Phase 1の間は、DB・外部API・認証に依存するコードを書かない。** データはすべてMockから読む。

## 3. 命名規則

### 3.1 ファイル・フォルダ

| 対象 | 規則 | 例 |
|---|---|---|
| コンポーネント | PascalCase、`.jsx` | `BigTree.jsx`、`ThrowItemButton.jsx` |
| ページ | Next.jsの規則（`page.jsx`、`layout.jsx`） | `app/me/page.jsx` |
| ロジック・データ | camelCase、`.js` | `regions.js`、`trees.js` |
| テスト | 対象名＋`.test.jsx` | `TreeGauge.test.jsx` |
| フォルダ | 小文字（単語はそのまま、またはハイフン） | `common/`、`region/` |
| 画像 | 小文字・ハイフン区切り | `tree-notched.png`、`tree-fallen.png` |

### 3.2 関数・変数

| 対象 | 規則 | 例 |
|---|---|---|
| コンポーネント関数 | PascalCase（ファイル名と同じ） | `export default function TreeGauge` |
| 通常の関数 | camelCase、動詞で始める | `getRegions`、`getTreesForScenario`、`calcDamage` |
| 変数・引数 | camelCase | `gaugePercent`、`regionCode`、`focusTree` |
| 真偽値 | `is`、`has`、`can`で始める | `isStopped`、`hasItem`、`canThrow` |
| 定数（固定値） | UPPER_SNAKE_CASE | `IMAGES`、`SIZES`、`BASE_DAMAGE` |
| Mockデータ | `mock`で始める | `mockRegions`、`mockTreesByScenario` |
| 配列 | 複数形 | `regions`、`trees`、`participants` |

### 3.3 データ・API

| 対象 | 規則 | 例 |
|---|---|---|
| APIのパス | 小文字、ハイフン区切り | `/api/use-item`、`/api/sync-weather` |
| DBのテーブル・列 | snake_case | `user_items`、`next_item_at` |
| JavaScript上のプロパティ | camelCase（DBの列名とは変換する） | `gaugePercent`（DBは `hp_remaining` から計算） |
| 状態の値 | 小文字の英単語 | `"active"`、`"completed"`、`"unfinished"` |
| 天気の値 | 小文字の英単語（表示名は別に持つ） | `"sunny"`、`"rain"`、`"snow"`、`"strong_wind"` |
| 環境変数 | UPPER_SNAKE_CASE | `CRON_SECRET`、`ADMIN_SECRET`、`APP_URL` |
| 公開してよい環境変数 | `NEXT_PUBLIC_`で始める | `NEXT_PUBLIC_MOCK_SCENARIO` |

### 3.4 ブランチ・コミット・PR

- ブランチ：`feature/*`（機能）、`fix/*`（修正）、`release`（本番用、直接コミットしない）。例：`feature/mock-ui`
- コミット・PRタイトル：`feat:`、`fix:`、`test:`、`refactor:`、`docs:`、`chore:` の後に日本語で書く。例：`feat: 地域選択画面を追加`

## 4. 部品の扱い

- 新しい部品を作る前に、`SPEC.md` の部品一覧を確認する。同じ役割の部品を重複して作らない。
- 部品の配置は `SPEC.md` のフォルダ構成に従う。
- ボタンは、普通の`<button>`を直接書かず、`Button`を使う。ページ移動は`<Link>`を使う。
- 投げるボタンの判断（いつ無効か）は`ThrowItemButton`が持ち、`Button`は見た目と動きだけを担当する。
- 天気の判断（どの天気か）は部品の外（ページ）で行い、部品は受け取った値を表示する。

## 5. データの扱い

- 画面（`app/`と`components/`）は、データを直接取りに行かない。必ず `src/lib/data/` の関数を通す。
- Mockの段階では、`src/lib/data/` の関数が `src/mocks/` の値を返す。
- Phase 3以降は、`src/lib/data/` の中身だけを `fetch` に置き換える。画面は変えない。
- Mockのシナリオは環境変数 `NEXT_PUBLIC_MOCK_SCENARIO` で切り替える。
- 型は `src/types/game.js` に JSDoc で書く。
- テストでは、本物の地域名と混ざらない架空のデータ（`__tests__/fixtures/`）を使ってよい。表示される文字そのものを確かめるテストだけ、実際の値を使う。

## 6. 守ること

- **秘密情報をブラウザに出さない。** `CRON_SECRET`、`ADMIN_SECRET`、Supabaseのservice role keyは、サーバー側だけで使う。`NEXT_PUBLIC_`を付けない。
- **Mockは `src/mocks/` だけに置く。** コンポーネントの中に数字や文字列の仮データを直接書かない。
- **ゲームの計算は、UIから独立した関数にする。** 削り量、倍率、延長、完成判定は画面に書かない。
- **時刻はサーバー時刻で判定する。** クライアントの時計を使わない。
- **天気・為替APIの更新は管理者の明示的な管理画面操作で行う。** GitHub Actionsやcronによる定期実行は使わない。
- **ゲーム進行はアクセス時にまとめて計算する。** 木ごとの前回処理時刻からの経過分に最後に保存した減少量を適用し、長期間分の時間レコードは作らない。木が倒れた時点で計算を止める。
- **アイテムは1日1回の固定ゲージ減少として記録する。** 時間倍率にせず、仮の効果量を確定値として扱わない。
- **Supabase Realtimeは接続中画面への通知に使う。** ゲーム計算や永続化処理そのものは任せない。
- **管理画面の入口は公開ナビゲーションに載せない。** 長いランダム英数字の固定URL（区切り記号なし）を使い、実際のURLを公開ドキュメントや画面に記載しない。URL秘匿は補助策として扱い、管理画面と更新APIの両方でサーバー側のログイン・管理者権限確認を必須にする。
- **個人の情報を公開しない。** 記念板・未達成記録は応援者の人数だけを表示し、名前は出さない。参加者の一覧は本人のマイページのみで見せる。
- **データを直接書き換えない。** 所持数、効果、ゲージはサーバー（API）経由で変更する。
- **学習用の注意を消さない。** フッターの注意文は全ページに残す。
- **外部APIのデータはGitに入れない。** 取得したデータは保存先（DB）に入れ、リポジトリには入れない。
- **`.env.local`などの秘密情報ファイル、`node_modules/`はコミットしない。**

## 7. テストの方針

- 新しいロジックには、必ずテストを作る。
- コンポーネントは、表示と主要な操作（押す、入力する）をテストする。
- 正常系、異常系、境界値を確認する（例：ゲージの0と100、所持0、延長の上限）。
- 時刻を扱うテストは、固定の時刻で再現する。
- 外部API（Open-Meteo、Frankfurter）はテストの中でモックにし、実際のネットワークに依存させない。
- テストは実行順に依存させない。
- DBを使うテストは、Docker Desktop上のローカルSupabaseで行う。本番や共有の開発用DBには、テストから接続しない。
- CIでテストが失敗したら、マージしない。

## 8. 作業の進め方

1. 作業の前に、`SPEC.md` で今のPhaseと、対象のファイル・部品の名前を確認する。トップと地域詳細の画面は、`SPEC.md` の7章と `PROGRES.md` の9章を先に読む。画面の正式な構成は `kikori_screen_confirm.html` の番号1〜9。
2. 処理の流れを、言葉で説明する。
3. 命名規則（3章）と部品の扱い（4章）に合っているか確認する。
4. 仕様書・設計書の決定と違う場合は、違いを明示して、開発者に確認する。
5. 開発者がコードを書いたあと、テストが通るか、説明と合っているかを一緒に確認する。

## 9. Issueと進捗の管理

- **Issueは作業の直前に作る。** Phase全体のIssueを前もってまとめて作らない。次に始める作業の分だけ作る。
- **開いているIssueは3〜5件以内を目安にする。** 増えたら、次の作業を決めてから他を整理する。
- **Issueには、目的、作業（チェックボックス）、完了条件、依存を書く。** 決定の理由や途中経過の日記は書かない（決定はPROGRES.md、経過はPRに書く）。
- **1 Issue＝1ブランチ＝1 PR。** ブランチ名にIssue番号を含める（例：`feature/12-db-regions`）。
- **PRの本文に `Closes #番号` を書く。** マージすると、Issueが自動で閉じる。
- **決めたことはPROGRES.mdの決定事項に書く。** 理由も一緒に書く。
- **PROGRES.mdには、Phaseの区切り、決定事項、未確認の課題だけを書く。** 個別の作業の状態は書かない（Issueで見る）。
- **進捗（完了・作業中など）は、AIが推測で書かない。** GitHubのIssue・PRとgit logで確認した内容だけを記録する。
- **AIに作業を任せるときは、対象Issueの本文を確認してから始める。** 本文がなければ、AIは作業を始めずに確認を求める。
- **途中でやめたIssueは閉じて、理由をコメントに残す。** 削除しない。

## 10. 言葉とトークンの節約

- **決まっていることは、もう一度説明しない。** SPEC.md、PROGRES.md、画面設計書に書いてある内容は、ファイル名と章を指して確認する。
- **文書の内容を、会話に全部貼り直さない。** 必要な1〜2行だけを引用する。
- **変更は差分で示す。** ファイル全体を書き直すのは、構成を変えるときだけにする。
- **1回の返答は、必要な情報だけにする。** 結論、理由、次にやることの順で書く。
- **同じ表や一覧を、何度も出し直さない。** 変わった部分だけを示す。
- **質問は1回に1つにまとめる。** 複数の質問が必要なら、番号をつけて一度に聞く。
- **推測で長く書かない。** 分からないことは「未確認」と書いて、確認方法を1つ示す。
- **大きいファイルは、必要な部分だけを見る。** 全体を読み直す前に、対象の章や関数を特定する。
- **作業の結果は、要点だけを報告する。** 途中の試行錯誤は書かない。

## 11. 未決定の点

`SPEC.md` の「未決定の点」に入っている項目は、AIが勝手に決めない。
関わる作業では、値を決めず、選択肢を出して開発者に決めてもらう。
