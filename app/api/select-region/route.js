 import { NextResponse } from "next/server";
    import { createClient } from "@/lib/supabase/server";

    export async function POST(request) {
      try {
        const { regionCode } = await request.json();

        if (!regionCode || typeof regionCode !== "string") {
          return NextResponse.json(
            { error: "地域コードが不正です" },
            { status: 400 }
          );
        }

        const supabase = await createClient();
        const {
          data: { user },
          error: authError,
        } = await supabase.auth.getUser();

        if (authError || !user) {
          return NextResponse.json(
            { error: "ログインが必要です" },
            { status: 401 }
          );
        }

        // 現在のプロフィールを取得して今週変更済みか確認
        const { data: profile, error: fetchError } = await supabase
          .from("users")
          .select("region_code, region_changed_at")
          .eq("id", user.id)
          .single();

        if (fetchError) {
          return NextResponse.json(
            { error: "プロフィール情報の取得に失敗しました" },
            { status: 500 }
          );
        }

        // TODO: 週の切り替え時刻（月曜0時など）と profile.region_changed_at を比較し、
        // 今週すでに変更済みの場合は 400 を返す判定を入れる
         function getWeekStartJst(now = new Date()) {
      const jstOffsetMs = 9 * 60 * 60 * 1000;
      const jst = new Date(now.getTime() + jstOffsetMs);
      const day = jst.getUTCDay(); // 0=日, 1=月, ... 6=土
      const diffToMonday = day === 0 ? -6 : 1 - day;

      const mondayJst = new Date(jst);
      mondayJst.setUTCDate(jst.getUTCDate() + diffToMonday);
      mondayJst.setUTCHours(0, 0, 0, 0);

      return new Date(mondayJst.getTime() - jstOffsetMs);
    }
    if (profile.region_changed_at) {
          const weekStart = getWeekStartJst();
          if (new Date(profile.region_changed_at) >= weekStart) {
            return NextResponse.json(
              { error: "今週はすでに応援地域を変更済みです" },
              { status: 400 }
            );
          }
        }

        // 地域と変更日時を更新
        const { error: updateError } = await supabase
          .from("users")
          .update({
            region_code: regionCode,
            region_changed_at: new Date().toISOString(),
          })
          .eq("id", user.id);

        if (updateError) {
            
          return NextResponse.json(
            { error: "地域の更新に失敗しました" },
            {detail: updateError},
            { status: 500 }
          );
        }

        return NextResponse.json({ ok: true, regionCode });
      } catch {
        return NextResponse.json(
          { error: "リクエストの処理に失敗しました" },
          { status: 500 }
        );
      }
    }