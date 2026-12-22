import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getItemFixedDamage } from "@/lib/data/gameSettings";

const COOLDOWN_MS = 30 * 60 * 1000;

export async function POST(request) {
  try {
    const { regionCode } = await request.json();

    if (!regionCode || typeof regionCode !== "string") {
      return NextResponse.json({ error: "地域コードが不正です" }, { status: 400 });
    }

    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: "ログインが必要です" }, { status: 401 });
    }

    const { data: profile, error: profileError } = await supabase
      .from("users")
      .select("region_code, selected_item_id")
      .eq("id", user.id)
      .single();

    if (profileError || !profile) {
      return NextResponse.json({ error: "ユーザー情報の取得に失敗しました" }, { status: 500 });
    }

    if (profile.region_code !== regionCode) {
      return NextResponse.json({ error: "あなたの応援地域ではありません" }, { status: 403 });
    }

    let itemDamage;
    try {
      itemDamage = await getItemFixedDamage(supabase);
    } catch (error) {
      console.error("Item damage setting read failed:", error);
      return NextResponse.json(
        { error: "アイテム効果の取得に失敗しました" },
        { status: 500 }
      );
    }

    const { data: tree, error: treeError } = await supabase
      .from("trees")
      .select("id, hp_remaining, status")
      .eq("region_code", regionCode)
      .eq("status", "active")
      .maybeSingle();

    if (treeError) {
      return NextResponse.json({ error: "木情報の取得に失敗しました" }, { status: 500 });
    }

    if (!tree) {
      return NextResponse.json({ error: "現在伐採中の木がありません" }, { status: 404 });
    }

    const { data: lastUsage, error: usageError } = await supabase
      .from("item_usage")
      .select("used_at")
      .eq("user_id", user.id)
      .order("used_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (usageError) {
      return NextResponse.json({ error: "使用履歴の確認に失敗しました" }, { status: 500 });
    }

    if (lastUsage?.used_at) {
      const elapsed = Date.now() - Date.parse(lastUsage.used_at);
      if (elapsed < COOLDOWN_MS) {
        return NextResponse.json({ error: "まだアイテムを使えません" }, { status: 400 });
      }
    }

    const { error: insertError } = await supabase.from("item_usage").insert({
      user_id: user.id,
      tree_id: tree.id,
      item_id: profile.selected_item_id ?? "onigiri",
      damage: itemDamage,
    });

    if (insertError) {
      return NextResponse.json({ error: "アイテム使用の記録に失敗しました" }, { status: 500 });
    }

    const nextHp = Math.max(0, Number(tree.hp_remaining) - itemDamage);
    const treeUpdate =
      nextHp === 0
        ? { hp_remaining: 0, status: "completed", completed_at: new Date().toISOString() }
        : { hp_remaining: nextHp };

    const { error: updateTreeError } = await supabase
      .from("trees")
      .update(treeUpdate)
      .eq("id", tree.id);

    if (updateTreeError) {
      return NextResponse.json({ error: "木の更新に失敗しました" }, { status: 500 });
    }

    if (nextHp === 0) {
      const { data: usages } = await supabase
        .from("item_usage")
        .select("user_id")
        .eq("tree_id", tree.id);

      const cheerCount = new Set((usages ?? []).map((u) => u.user_id)).size;

      const { error: resultError } = await supabase
        .from("tree_results")
        .upsert(
          {
            tree_id: tree.id,
            cheer_count: cheerCount,
            is_completed: true,
          },
          { onConflict: "tree_id" }
        );

      if (resultError) {
        return NextResponse.json({ error: "木の記録の保存に失敗しました" }, { status: 500 });
      }
    }

    return NextResponse.json({ ok: true, hpRemaining: nextHp });
  } catch {
    console.error("Item use failed");
    return NextResponse.json({ error: "リクエストの処理に失敗しました" }, { status: 500 });
  }
}
