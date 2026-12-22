# PROGRES.md

木こりの森の開発の進捗を記録するファイルです。
Phase の定義は `SPEC.md`、作業ルールは `AGENTS.md`、Issueの一覧は GitHub の Issues を参照してください。

更新のルール
- 作業を終えたとき（PRをマージしたとき、区切りがついたとき）に更新する
- 完了した項目は ✅、作業中は 🔄、未着手は ⬜ で示す
- 決めたこと・変えたことは「決定事項」に日付つきで残す

## 現在の段階

- 現在の Phase：Phase 1（Mock画面制作）
- 現在の作業：コンポーネント作成（GitHub Issue #2〜#10）
  - #2〜#6 完了（CLOSED）
  - #7（MemorialCard / ArchiveCard / TreeDetailModal）ローカル実装・テスト（26スイート57テストPASS）・ESLint成功（PR作成・マージ待ち）
  - 残り：#8〜#10

## Phase の進み具合

| Phase | 内容 | 状態 |
|---|---|---|
| 0 | プロジェクト初期構築（Next.js、Jest、CI、Vercel） | 🔄 |
| 1 | Mock画面制作 | 🔄 |
| 2 | DB設計・構築 | ⬜ |
| 3 | DB接続・認証 | ⬜ |
| 4 | ゲームロジック | ⬜ |
| 5 | 外部API・データ取得 | ⬜ |
| 6 | バックエンドAPI | ⬜ |
| 7 | ゲーム進行処理（アクセス時の経過分計算） | ⬜ |
| 8 | UIと実データの結合 | ⬜ |
| 9 | 総合テスト・リリース | ⬜ |

## Phase 0：プロジェクト初期構築

- ✅ 設計書の作成（仕様書、画面設計書、開発計画、SPEC.md、AGENTS.md）
- ✅ Next.js（App Router、JavaScript）のセットアップ
- 🔄 Jest、React Testing Library、jest-dom、user-event の導入
- 🔄 CI（GitHub Actions）の作成
- ⬜ README.md の作成
- ⬜ Vercel の Production Branch を `release` にする（現在は `main`）
- ⬜ `release` ブランチの作成と初回デプロイ

## Phase 1：Mock画面制作

### 共通の準備

- ✅ 型定義（`src/types/game.js`）
- ✅ 天気のMock（`src/mocks/weather.js`）と取得の入口（`src/lib/data/weather.js`）
- 🔄 地域・木のMock（`src/mocks/regions.js`、`src/mocks/trees.js`）

### 部品（Issue番号は GitHub 上の番号に合わせる）

| Issue | 内容 | 状態 |
|---|---|---|
| #2 | ミニ木・地域グリッド（MiniTree、RegionMiniGrid） | ✅ |
| #3 | 共通UI部品（Modal、AlertBanner、LoadingSkeleton、ErrorMessage、EmptyState） | ✅ |
| #4 | 待機・週終端バナー（NextTreePending、WeekEndBanner） | ✅ |
| #5 | 地域詳細の部品（EffectStatus、ItemStatus、ThrowItemButton、EventHistoryCard、RegionHistoryLink） | ✅ |
| #6 | 地域選択の部品（RegionRadioList、RegionChangeNotice） | ✅ |
| #7 | 記念板・未達成記録（MemorialCard、ArchiveCard、TreeDetailModal） | 🔄（実装・テスト・Lint完了、PR待ち） |
| #8 | ログイン・新規登録（TextField、AuthForm） | ⬜ |
| #9 | マイページ（ProfileSummary、JoinedTreeList、JoinedBadge） | ⬜ |
| #10 | 木こりのアニメーション（LumberjackSprite） | ⬜（画像待ち） |

### 完了している部品

- ✅ WeatherBadge、BigTree、TreeGauge、TreeImage
- ✅ Header、HowToPlayModal、Button
- ✅ MiniTree、RegionMiniGrid（#2）
- ✅ Modal、AlertBanner、LoadingSkeleton、ErrorMessage、EmptyState（#3）
- ✅ NextTreePending、WeekEndBanner（#4）
- ✅ EffectStatus、ItemStatus、ThrowItemButton、EventHistoryCard、RegionHistoryLink（#5）
- ✅ RegionRadioList、RegionChangeNotice（#6）
- ✅ MemorialCard、ArchiveCard、TreeDetailModal（#7・テスト・Lint成功）

## 決定事項

| 日付 | 決定 | 理由 |
|---|---|---|
| 2026-12-04 | BigTree には tree と weather を別々に渡す | 天気は地域の値で、木の持ち物ではないため |
| 2026-12-04 | 応援者の名前は記念板に出さない（人数のみ） | 参加者の特定を避けるため |
| 2026-12-04 | 天気の取得は1日4回（6時間分まとめて）、DBに保存 | Vercel Cron を使わず、無料で運用するため |
| 2026-12-04 | テストでは架空の地域データを使う（表示される文字を確かめる場合だけ実際の値） | テストの意味をはっきりさせるため |
| 2026-12-04 | Production Branch を `release` に切り替える方針 | 未完成の変更が `main` のマージで本番に出ないようにするため |
| 2026-12-07 | 木こりは木より小さく表示する（木の半分〜3分の1程度） | 大きな木を小さな木こりが切る対比を出すため |
| 2026-12-07 | 背景の表示サイズは 1マス16px（1024×640px）にする | 舞台を画面上で大きく見せるため |
| 2026-12-07 | 木こりの雨の動きは、新規に描かず CSS（傾き・速度調整）で表現する | 制作コストを抑えつつ雨の表現を出すため |
| 2026-12-07 | アイテムの見た目は「おにぎり」の絵文字（🍙）にする | 画像制作を省き、親しみやすい見た目にするため |
| 2026-12-07 | 天気の絵は `public/images/` に追加済みのものを採用し、後からサイズ合わせ・ファイル名整理を行う | すでに用意したドット絵を活かすため |
| 2026-12-08 | アイテムは個数ではなく、使えるかどうかで持つ | 所持は最大1とし、使用後30分で戻る仕様を分かりやすくするため |
| 2026-12-11 | 新規登録時の表示名はSupabase Authのユーザーメタデータに渡し、DBトリガーで `users.display_name` に保存する方針 | Authユーザー作成とプロフィール・初期アイテム作成をDB側で一緒に扱うため |
| 2026-12-11 | ローカルDBは開発者1人で利用し、データを消してよい場合は `npx supabase db reset` でマイグレーションを再適用する | ローカルでスキーマ変更を最初から確認しやすくするため。本番・共有DBには実行しない |
| 2026-12-11 | パスワードはSupabase Authに管理させ、アプリの `users` テーブルには保存しない | プロフィール情報と認証情報を分け、アプリから平文パスワードを扱わないため |
| 2026-12-21 | 天気・為替APIは管理画面から手動更新し、GitHub Actionsやcronで定期実行しない | API取得を管理者の操作に限定するため |
| 2026-12-21 | ゲージはアクセス時に木ごとの前回処理時刻からまとめて計算し、空白期間は最後の減少量を使う | 長期間分の時間レコード生成を避けるため |
| 2026-12-21 | アイテムは1日1回の固定ゲージ減少として記録し、木が倒れた後は計算しない | 時間倍率ではなく使用記録に基づく効果にするため。数値は仮 |
| 2026-12-21 | Supabase Realtimeを接続中画面への更新通知に使う | 通知とゲーム計算を分けるため |
| 2026-12-21 | 管理画面は公開ナビゲーションに載せず、区切り記号なしの長いランダム英数字による固定URLを使う | 一般ユーザーから入口を見つけにくくするため。認証・管理者権限確認は別途必須 |
| 2026-12-22 | 管理画面で全アイテム共通の固定ダメージ、地域ごとの天気、為替を手動設定できるようにし、手動天気・為替は各API同期で解除する | ゲーム調整を管理者操作に限定し、過去の天気・為替履歴を上書きしないため |
| 2026-12-22 | 管理者の木切替は確認後に全地域を現在時刻まで処理し、未達成木の記録後に同じ週次期限の新しい世代を作る | 通常の週次終了と同じ達成判定・記録を再利用し、履歴を保持するため |
| 2026-12-23 | 全ページ共通のフッターを廃止し、注意文は遊び方モーダルに表示する | 注意文を残しながら常時表示のフッターをなくすため |



## 課題・気づいたこと

- Production に未完成の画面が公開されていた → `release` の運用に切り替えて対応する
- `release` ブランチがまだ無く、Vercel の Production Branch 設定を変えられない
- WeatherBadge に「曇り」がない（仕様の5種類のうち）→ 追加を検討中
- `public/images/` に追加したドット絵画像のサイズ合わせ（木・木こり・背景の基準統一）は後から行う
- `public/images/` のファイル名をルール（小文字・ハイフン区切り）に合わせて整理する
- 未決定の点は `SPEC.md` の「未決定の点」を参照

## 次にやること

1. Issue #7 の PR を作成・マージして Issue をクローズする（`Closes #7`）
2. Issue #8（ログイン・新規登録フォーム）に着手する
3. `release` ブランチを作り、Vercel の Production Branch を切り替える

画面の決定（2026-12-06）
課題：地域詳細のprerenderingエラーと、generateStaticParamsによる解決の方針
次の作業：Issue Aの部品の新規と変更から始める

## 2026-12-06 更新

- GitHub Issue #16「記念板・未達成記録画面を作成」：PR #20をマージ済み
- GitHub Issue #17「ログイン・新規登録・マイページ画面を作成」：PR #21をマージ済み
- GitHub Issue #18「トップと地域詳細の部品を作成・変更」：トップ・地域詳細の組み立てまで実装済み
- Issue #16・#17の実装では、Phase 1のMockデータを使用し、DB・外部API・認証には接続していない
- `release`ブランチ：作成済み（開発者確認）
- VercelのProduction Branch：`release`へ変更済み（開発者確認）

## 必要な画像

- 木：2枚（切り込みの木、倒れた木）— 既存の`public/images/Tree.png`と`public/images/fallenTree.png`を使用中
- 天気背景：5枚（晴れ、曇り、雨、雪、強風）— 未作成
- アイテム：1枚 — 未作成
- 木こり：画像は不要（現在はCSSの仮枠）。スプライト画像へ変更する場合はIssue #10で決める
- 地面：画像不要。CSSで表示する
- ヘッダー、天気帯：画像不要

天気背景とアイテム画像の具体的なファイル名・絵柄・サイズは未決定。`SPEC.md` 7.4の決定後に作成する。

## 11. 終了時の決定（2026-12-07）

### 決定事項
- **閉じる判定**：データベース接続に1回失敗したら閉じた扱いにする（アクセスのたびに接続を試して決め、回数や状態は保存しない。Vercel Edge Config・Redis・その他の保存先は使わない）。
- **閉じている間の動き**：天気・為替取得や削り計算は行わず、`src/mocks/` の値（天気は北海道＝晴れ、関東＝雨で固定）を表示する。`/` はサーバー側で `/ready`（準備中）へ転送し、`/kikori`（Mockの画面）では地域一覧と木の詳細（木こりの削る動きのみ）を表示する。記念板・未達成記録・地域の記録・ログイン・新規登録・マイページ・地域の変更は使えなくする。
- **閉じている間に週が変わったとき**：再開時またはアクセス時に新しい木を作成する。終了時刻は途中開始でもいつも日曜23:50。
- **再開**：管理者画面（`/admin`）の「再開」ボタンによる手動のみ（確認画面あり、記録は残さない）。データベースの最後の値を読み直して通常どおり動く。
- **GitHub Actions**：ワークフローは無効化せず、閉じている間は `/api/process` を即終了させる。
- **管理者画面（`/admin`）**：一般画面からリンクせず、Supabaseログインは使わない。32文字以上の環境変数（`NEXT_PUBLIC_` なし）でサーバー側照合し、成功時は短期Cookie（HttpOnly、Secure）を発行、連続失敗時は一定時間ロックする。操作は「再開」「閉じる」の2つのみ（確認画面あり、秘密を除いた操作記録を残す）。
- **Mockの扱い**：本番でMockを表示するのはデータベースが閉じている間のみとし、サーバー側の閉じた判定で切り替える。

### 確認中
- 途中から始まる木の目標HP（そのまま1000にするか、残り時間に応じて減らすか）

## 2026-12-15 更新

- GitHub Issue #23「Supabase接続と認証を実装する」：CLOSED（2026-12-15）
- 認証実装はコミット `3988d66`（ローカルDB構築、ログイン、新規登録、ログアウト）に記録
- 新規登録・ログイン・ログアウト・認証状態による `/me` 遷移のテストを追加
- 確認結果：Jest 39スイート・91テスト成功、ESLint成功
- GitHub上でIssue #23に紐づくPRは確認されていない
