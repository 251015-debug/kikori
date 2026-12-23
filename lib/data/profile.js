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
  const {data: profile, error: profileError} = await supabase
    .from("users")
    .select("display_name, region_code, selected_character_id, selected_item_id")
    .eq("id", user.id)
    .single();
  if(profileError) throw profileError;

  // 地域コードを地域名に変換
  let regionName = null;
  if(profile.region_code){
    const {data, error} = await supabase.from("regions")
                                        .select("name")
                                        .eq("code", profile.region_code)
                                        .single();
    if(error) throw error;
    regionName = data.name;
  }
  //DBの値をprofileに渡す
  return {
    displayName : profile.display_name,
    regionName,
    selectedCharacterId: profile.selected_character_id,
    selectedItemId: profile.selected_item_id,
    itemCount : 1,
    nextItemText : null,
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
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();
  if (authError) throw authError;
  if (!user) throw new Error("ログインしてください");

  const [supportersResult, itemUsageResult] = await Promise.all([
    supabase
      .from("tree_supporters")
      .select(`
			tree_id,
			first_cheered_at,
			throw_count,
			trees (
				id,
				region_code,
				week_start_at,
				generation,
				regions (
					name
				)
			)
		`)
      .eq("user_id", user.id),
    supabase
      .from("item_usage")
      .select(`
        tree_id,
        used_at,
        trees (
          id,
          region_code,
          week_start_at,
          generation,
          regions (
            name
          )
        )
      `)
      .eq("user_id", user.id),
  ]);
  if (supportersResult.error) throw supportersResult.error;
  if (itemUsageResult.error) throw itemUsageResult.error;

  const joinedTreesById = new Map();
  const addJoinedTree = (tree, joinedAt, throwCount) => {
    if (!tree || !tree.regions) return null;

    let joinedTree = joinedTreesById.get(tree.id);
    if (!joinedTree) {
      joinedTree = {
        id: tree.id,
        regionCode: tree.region_code,
        title: `${tree.regions.name}・${formatWeek(tree.week_start_at)}${
          tree.generation > 0 ? `（${tree.generation + 1}本目）` : ""
        }`,
        firstCheeredAt: joinedAt,
        throwCount,
      };
      joinedTreesById.set(tree.id, joinedTree);
      return joinedTree;
    }

    if (Date.parse(joinedAt) < Date.parse(joinedTree.firstCheeredAt)) {
      joinedTree.firstCheeredAt = joinedAt;
    }
    joinedTree.throwCount += throwCount;
    return joinedTree;
  };

  for (const row of supportersResult.data ?? []) {
    addJoinedTree(row.trees, row.first_cheered_at, Number(row.throw_count));
  }

  const itemUsesByTree = new Map();
  for (const row of itemUsageResult.data ?? []) {
    if (!row.trees || !row.trees.regions) continue;

    const itemUse = itemUsesByTree.get(row.tree_id) ?? {
      tree: row.trees,
      firstUsedAt: row.used_at,
      count: 0,
    };
    if (Date.parse(row.used_at) < Date.parse(itemUse.firstUsedAt)) {
      itemUse.firstUsedAt = row.used_at;
    }
    itemUse.count += 1;
    itemUsesByTree.set(row.tree_id, itemUse);
  }

  for (const itemUse of itemUsesByTree.values()) {
    addJoinedTree(itemUse.tree, itemUse.firstUsedAt, itemUse.count);
  }

  return [...joinedTreesById.values()]
    .sort(
      (first, second) =>
        Date.parse(second.firstCheeredAt) - Date.parse(first.firstCheeredAt)
    )
    .map(({ id, regionCode, title, firstCheeredAt, throwCount }) => ({
      id,
      regionCode,
      title,
      joinedAt: formatJoinedAt(firstCheeredAt),
      throwCount,
    }));
}
