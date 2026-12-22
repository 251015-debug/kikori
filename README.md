# 木こりの森

木こりの森は、地域ごとの木をみんなで応援して倒すゲームです。


## 技術構成

- Next.js App Router、JavaScript（ES Modules / JSX）
- Supabase Auth と PostgreSQL
- Tailwind CSS
- Jest、React Testing Library


## 認証とDBの役割

新規登録では、`app/signup/page.jsx` がSupabase Authの `signUp()` を呼び、メールアドレス・パスワード・表示名を渡します。入力形式や必須項目は `components/auth/AuthForm.jsx` の `validate()` で事前確認し、Auth側でしか分からない登録エラーは `signUp()` の結果で扱います。

Authユーザーの作成をきっかけにDBトリガーを動かす処理は、`supabase/migrations/` のSQLで定義します。このプロジェクトではトリガーが `auth.users` の追加を受けて、アプリ用の `public.users` と `public.user_items` を作成します。表示名はAuthのユーザーメタデータに `displayName` として渡し、トリガーで `public.users.display_name` にコピーする方針です。

このため、画面からDBを操作するJavaScriptと、DBの構造・トリガーを定義するSQLは役割が異なります。`signUp()` はJavaScriptから呼びます。トリガーはJavaScriptから直接呼ばず、Authがユーザー行を作成したときDBが自動実行します。テーブル変更やトリガー変更は新しいマイグレーションSQLに記録します。

パスワードはSupabase Authに管理させます。アプリの `public.users` にパスワードを保存せず、開発者も元のパスワードを読み出せません。

