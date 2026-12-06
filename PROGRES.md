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
| 7 | ゲーム定期処理（GitHub Actions） | ⬜ |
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
- ✅ Header、Footer、Button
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



## 課題・気づいたこと

- Production に未完成の画面が公開されていた → `release` の運用に切り替えて対応する
- `release` ブランチがまだ無く、Vercel の Production Branch 設定を変えられない
- WeatherBadge に「曇り」がない（仕様の5種類のうち）→ 追加を検討中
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
