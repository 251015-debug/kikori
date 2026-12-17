import { createClient } from "../supabase/client";

function formatWeek(weekStartAt) {
  const date = new Date(weekStartAt);
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Tokyo",
    year: "numeric",
    month: "numeric",
    day: "numeric",
  }).formatToParts(date);
  const year = Number(parts.find((part) => part.type === "year").value);
  const month = Number(parts.find((part) => part.type === "month").value);
  const day = Number(parts.find((part) => part.type === "day").value);
  const firstDayOfWeek = new Date(Date.UTC(year, month - 1, 1)).getUTCDay();
  const weekOfMonth = Math.ceil((day + firstDayOfWeek) / 7);

  return `${month}月第${weekOfMonth}週`;
}

function formatJoinedAt(joinedAt) {
  return new Date(joinedAt).toLocaleDateString("ja-JP", {
    timeZone: "Asia/Tokyo",
    month: "numeric",
    day: "numeric",
  });
}

// return profile
export async function getProfile() {
  //今のセッションでsupabaseに接続する
  const supabase = createClient();

//ログインユーザー
  const {data :{user}, error: authError,} = await supabase.auth.getUser()
  //失敗したらDB取得中止
  if(authError) throw authError;
  if(!user) throw new Error("ログインしてください");
  //single:結果が一行  userを読む
  const [profileResult,itemResult] = await Promise.all([
    supabase.from("users")
            .select("display_name, region_code, selected_character_id")
            .eq("id", user.id)
            .single(),
    supabase.from("user_items")
            .select("has_item, next_item_at, selected_item_id")
            .eq("user_id", user.id)
            .single(),
  ]);
  if(profileResult.error) throw profileResult.error;
  if(itemResult.error) throw itemResult.error;

  // 地域コードを地域名に変換
  let regionName = null;
  if(profileResult.data.region_code){
    const {data, error} = await supabase.from("regions")
                                        .select("name")
                                        .eq("code", profileResult.data.region_code)
                                        .single();
    if(error) throw error;
    regionName = data.name;
  }
  //DBの値をprofileに渡す
  return {
    displayName : profileResult.data.display_name,
    regionName,
    selectedCharacterId: profileResult.data.selected_character_id,
    selectedItemId: itemResult.data.selected_item_id,
    itemCount : itemResult.data.has_item ? 1 :0,
    nextItemText : itemResult.data.next_item_at ? new Date(itemResult.data.next_item_at).toLocaleString("ja-JP") :null ,
    canChangeRegion : true,
  } ;
}

export async function getProfileChoices() {
  const supabase = createClient();
  const [charactersResult, itemsResult] = await Promise.all([
    supabase
      .from("characters")
      .select("id, name, image_key")
      .eq("is_active", true)
      .order("sort_order"),
    supabase
      .from("items")
      .select("id, name, image_key")
      .eq("is_active", true)
      .order("sort_order"),
  ]);

  if (charactersResult.error) throw charactersResult.error;
  if (itemsResult.error) throw itemsResult.error;

  return {
    characters: charactersResult.data.map((character) => ({
      id: character.id,
      name: character.name,
      imagePath: `/images/characters/${character.image_key}.png`,
    })),
    items: itemsResult.data.map((item) => ({
      id: item.id,
      name: item.name,
      imagePath: `/images/items/${item.image_key}.png`,
    })),
  };
}

// return JoinedTrees
export async function getJoinedTrees() {
  const supabase = createClient();
	//
	const {data :{user}, error: authError,} = await supabase.auth.getUser()
	if(authError) throw authError;
  if(!user) throw new Error("ログインしてください");
	const { data, error } = await supabase
		.from("tree_supporters")
		.select(`
			tree_id,
			first_cheered_at,
			throw_count,
			trees (
				id,
				region_code,
				week_start_at,
				regions (
					name
				)
			)
		`)
		.eq("user_id", user.id)
		.order("first_cheered_at", { ascending: false });
	if(error) throw error;

	return data
		.filter((row) => row.trees && row.trees.regions)
		.map((row) => ({
			id: row.trees.id,
			regionCode: row.trees.region_code,
			title: `${row.trees.regions.name}・${formatWeek(row.trees.week_start_at)}`,
			joinedAt: formatJoinedAt(row.first_cheered_at),
			throwCount: row.throw_count,
		}));
}
