import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(request) {
    const supabase = await createClient()

    const { selectedCharacterId,selectedItemId} = await request.json()

    if (!selectedCharacterId && !selectedItemId) {
        return NextResponse.json({ error: "更新内容がありません" }, { status: 400 });
    }

    const updates = {}

    if(selectedCharacterId){
        updates.selected_character_id = selectedCharacterId
    }

    if(selectedItemId){
        updates.selected_item_id = selectedItemId
    }

                                                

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

   
    console.log(updates)
    const { error: updateError} = await supabase
        .from("users")
        .update(updates)
        .eq("id",user.id);
    
    if(updateError){
        console.log(updateError)
        return NextResponse.json({error: "更新に失敗しました"}, { status : 500})
    }
    return NextResponse.json({ ok: true})

}