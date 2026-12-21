import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    redirect("/login");
  }

  // TODO: 管理者の識別方法が決まったら、ここで管理者権限を検証する。
  // ログイン確認だけでは一般ユーザーと管理者を区別できない。

  return (
    <main className="mx-auto w-full max-w-4xl space-y-8 px-4 py-8 sm:px-6">
      <header className="space-y-2">
        <p className="text-sm font-semibold text-emerald-700">管理者向け</p>
        <h1 className="text-3xl font-bold">管理画面</h1>
        <p className="text-sm text-gray-600">
          ログイン中: {user.email ?? "メールアドレス未設定"}
        </p>
      </header>

      <section aria-labelledby="external-data-heading" className="space-y-4">
        <div>
          <h2 id="external-data-heading" className="text-xl font-bold">
            外部データ
          </h2>
          <p className="text-sm text-gray-600">
            更新APIがまだ実装されていないため、現在は取得・保存できません。
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <article className="space-y-3 rounded-xl border border-gray-200 p-5">
            <h3 className="font-bold">天気データ</h3>
            <p className="text-sm text-gray-600">
              Open-Meteoから取得し、地域ごとのデータを保存します。
            </p>
            <button
              type="button"
              disabled
              className="cursor-not-allowed rounded-lg bg-gray-300 px-4 py-2 font-semibold text-gray-600"
            >
              天気を更新（未実装）
            </button>
          </article>

          <article className="space-y-3 rounded-xl border border-gray-200 p-5">
            <h3 className="font-bold">為替データ</h3>
            <p className="text-sm text-gray-600">
              Frankfurterから取得し、日次レートを保存します。
            </p>
            <button
              type="button"
              disabled
              className="cursor-not-allowed rounded-lg bg-gray-300 px-4 py-2 font-semibold text-gray-600"
            >
              為替を更新（未実装）
            </button>
          </article>
        </div>
      </section>

      <section aria-labelledby="game-heading" className="space-y-3">
        <h2 id="game-heading" className="text-xl font-bold">ゲーム状態</h2>
        <p className="rounded-lg bg-amber-50 p-4 text-sm text-amber-900">
          ゲーム進行の手動実行は未実装です。アクセス時の経過時間計算を追加する段階で、
          必要な管理操作を決めます。
        </p>
      </section>
    </main>
  );
}
