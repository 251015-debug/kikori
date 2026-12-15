# 木こりの森

木こりの森は、地域ごとの木をみんなで応援して倒すゲームです。画面・ゲーム仕様・開発段階はそれぞれ次の資料を参照してください。

- `SPEC.md`：技術構成、Phase、部品一覧、未決定の点
- `kikori_no_mori_spec.md`：ゲームのルール・DB・API仕様
- `kikori_no_mori_screen_design.md`：画面仕様
- `木こりの森_開発計画.md`：開発計画
- `PROGRES.md`：決定事項と進捗記録
- `AGENTS.md`：開発ルール

## 技術構成

- Next.js App Router、JavaScript（ES Modules / JSX）
- Supabase Auth と PostgreSQL
- Tailwind CSS
- Jest、React Testing Library

## ローカル開発

依存パッケージをインストールして開発サーバーを起動します。

```bash
npm install
npm run dev
```

ローカルSupabaseの起動・接続設定はSupabase CLIとローカル環境に合わせて行います。秘密情報を含む `.env.local` はリポジトリへ追加しないでください。

### ローカルDBの作り直し

```bash
npx supabase db reset
```

このコマンドはローカルDBをマイグレーションから作り直し、DB内の開発データを消します。マイグレーションの適用確認に使えます。データを残したいときは実行前に退避してください。本番や共有のDBに対しては実行しません。

## 認証とDBの役割

新規登録では、`app/signup/page.jsx` がSupabase Authの `signUp()` を呼び、メールアドレス・パスワード・表示名を渡します。入力形式や必須項目は `components/auth/AuthForm.jsx` の `validate()` で事前確認し、Auth側でしか分からない登録エラーは `signUp()` の結果で扱います。

Authユーザーの作成をきっかけにDBトリガーを動かす処理は、`supabase/migrations/` のSQLで定義します。このプロジェクトではトリガーが `auth.users` の追加を受けて、アプリ用の `public.users` と `public.user_items` を作成します。表示名はAuthのユーザーメタデータに `displayName` として渡し、トリガーで `public.users.display_name` にコピーする方針です。

このため、画面からDBを操作するJavaScriptと、DBの構造・トリガーを定義するSQLは役割が異なります。`signUp()` はJavaScriptから呼びます。トリガーはJavaScriptから直接呼ばず、Authがユーザー行を作成したときDBが自動実行します。テーブル変更やトリガー変更は新しいマイグレーションSQLに記録します。

パスワードはSupabase Authに管理させます。アプリの `public.users` にパスワードを保存せず、開発者も元のパスワードを読み出せません。

## コマンド

```bash
npm run dev
npm run lint
npm test
npm run build
```

テストやビルドの実行条件、作業上の制約は `AGENTS.md` を確認してください。
