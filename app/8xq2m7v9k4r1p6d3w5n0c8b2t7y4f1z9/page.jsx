import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import AdminActions from "@/components/admin/AdminActions";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/login");
  }

  const { data: admin, error: adminError } = await supabase
    .from("admins")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (adminError || !admin) {
    notFound();
  }

  return (
    <main className="mx-auto w-full max-w-4xl space-y-8 px-4 py-8 sm:px-6">
      <header className="space-y-2">
        <p className="text-sm font-semibold text-emerald-700">管理者向け</p>
        <h1 className="text-3xl font-bold">管理画面</h1>
        <p className="text-sm text-gray-600">
          ログイン中: {user.email ?? "メールアドレス未設定"}
        </p>
      </header>

      <AdminActions />

      <section aria-labelledby="game-heading" className="space-y-3">
        <h2 id="game-heading" className="text-xl font-bold">ゲーム状態</h2>
        <p className="rounded-lg bg-amber-50 p-4 text-sm text-amber-900">
          ゲーム進行の手動実行は未実装です。
        </p>
      </section>
    </main>
  );
}
