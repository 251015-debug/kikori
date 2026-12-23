import { createClient } from "../supabase/server";
import { getLumberjackCount } from "../game/calculateGaugeRate";

function formatWeek(weekStartAt) {
	const dateParts = new Intl.DateTimeFormat("en-US", {
		timeZone: "Asia/Tokyo",
		year: "numeric",
		month: "numeric",
		day: "numeric",
	}).formatToParts(new Date(weekStartAt));
	const year = Number(dateParts.find((part) => part.type === "year").value);
	const month = Number(dateParts.find((part) => part.type === "month").value);
	const day = Number(dateParts.find((part) => part.type === "day").value);
	const firstDayOfWeek = new Date(Date.UTC(year, month - 1, 1)).getUTCDay();
	const weekOfMonth = Math.ceil((day + firstDayOfWeek) / 7);

	return `${month}月第${weekOfMonth}週`;
}

function formatJstTimestamp(value) {
	if (!value) return null;
	const parts = new Intl.DateTimeFormat("en-CA", {
		timeZone: "Asia/Tokyo",
		year: "numeric",
		month: "2-digit",
		day: "2-digit",
		hour: "2-digit",
		minute: "2-digit",
		hourCycle: "h23",
	}).formatToParts(new Date(value));
	const getPart = (type) => parts.find((part) => part.type === type).value;

	return `${getPart("year")}-${getPart("month")}-${getPart("day")}T${getPart("hour")}:${getPart("minute")}:00+09:00`;
}

function toTree(row) {
	const gaugePercent = Math.floor(Number(row.hp_remaining)) / 10;
	const regionName = row.regions?.name ?? row.region_code;

	return {
		id: row.id,
		regionCode: row.region_code,
		title: `${regionName}の木 ${formatWeek(row.week_start_at)}${
			Number(row.generation ?? 0) > 0
				? `（${Number(row.generation) + 1}本目）`
				: ""
		}`,
		gaugePercent,
		status: row.status,
		variant: gaugePercent <= 0 ? "fallen" : gaugePercent >= 100 ? "complete" : "notched",
		completedAt: formatJstTimestamp(row.completed_at),
		cheerCount: row.tree_results?.cheer_count ?? 0,
		failedFetchCount: row.tree_results?.failed_fetch_count ?? 0,
	};
}

const TREE_SELECT = `
	id,
	region_code,
	week_start_at,
	generation,
	hp_remaining,
	status,
	completed_at,
	regions!trees_region_fk (name),
	tree_results!tree_result_tree_fk (cheer_count, failed_fetch_count)
`;

export async function getRegionByCode(code) {
	const supabase = await createClient();
	const { data, error } = await supabase
		.from("regions")
		.select("code, name, representative_city")
		.eq("code", code)
		.maybeSingle();

	if (error) throw error;
	if (!data) return null;

	return {
		code: data.code,
		name: data.name,
		city: data.representative_city,
	};
}

function getCurrentWeekStart() {
	const now = new Date();
	const parts = new Intl.DateTimeFormat("en-US", {
		timeZone: "Asia/Tokyo",
		year: "numeric",
		month: "numeric",
		day: "numeric",
		weekday: "short",
		hour: "numeric",
		minute: "numeric",
		hourCycle: "h23",
	}).formatToParts(now);
	const getPart = (type) => parts.find((part) => part.type === type).value;
	const year = Number(getPart("year"));
	const month = Number(getPart("month"));
	const day = Number(getPart("day"));
	const weekdays = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
	let daysBack = weekdays[getPart("weekday")];
	const hour = Number(getPart("hour"));
	const minute = Number(getPart("minute"));
	if (daysBack === 0 && (hour < 23 || (hour === 23 && minute < 50))) {
		daysBack = 7;
	}

	return new Date(Date.UTC(year, month - 1, day - daysBack, 14, 50));
}

export async function getRegionSelectionData() {
	const supabase = await createClient();
	const [{ data: regions, error: regionsError }, { data: authData, error: authError }] = await Promise.all([
		supabase.from("regions").select("code, name, representative_city"),
		supabase.auth.getUser(),
	]);
	if (regionsError) throw regionsError;
	if (authError && authError.name !== "AuthSessionMissingError") throw authError;
	if (!authData.user) return null;

	const { data: profile, error: profileError } = await supabase
		.from("users")
		.select("region_code, region_changed_at")
		.eq("id", authData.user.id)
		.single();
	if (profileError) throw profileError;

	const weekStart = getCurrentWeekStart();
	const hasChanged = profile.region_changed_at
		? Date.parse(profile.region_changed_at) >= weekStart.getTime()
		: false;

	return {
		regions: regions.map((region) => ({
			code: region.code,
			name: region.name,
			city: region.representative_city,
		})),
		currentRegionCode: profile.region_code,
		hasChanged,
	};
}

export async function getRegionPageData(code) {
	const supabase = await createClient();
	const { data: regionRow, error: regionError } = await supabase
		.from("regions")
		.select("code, name, representative_city")
		.eq("code", code)
		.maybeSingle();

	if (regionError) throw regionError;
	if (!regionRow) return null;

	const [
		treeResult,
		weatherResult,
		weatherListResult,
		fxResult,
		weatherOverrideResult,
		fxOverrideResult,
		rateResult,
		authResult,
	] = await Promise.all([
		supabase
			.from("trees")
			.select(TREE_SELECT)
			.eq("region_code", code)
			.order("week_start_at", { ascending: false })
			.order("generation", { ascending: false })
			.limit(1)
			.maybeSingle(),
		supabase
			.from("weather_hourly")
			.select("weather_type")
			.eq("region_code", code)
			.not("weather_type", "is", null)
			.order("observed_at", { ascending: false })
			.limit(1)
			.maybeSingle(),
		supabase
			.from("weather_hourly")
			.select("observed_at, weather_type, wind_speed")
			.eq("region_code", code)
			.not("weather_type", "is", null)
			.order("observed_at", { ascending: false })
			.limit(24),
		supabase
			.from("fx_daily")
			.select("rate_date, usd_jpy")
			.order("rate_date", { ascending: false })
			.limit(1)
			.maybeSingle(),
		supabase
			.from("weather_overrides")
			.select("weather_type")
			.eq("region_code", code)
			.maybeSingle(),
		supabase
			.from("fx_overrides")
			.select("usd_jpy, updated_at")
			.eq("id", 1)
			.maybeSingle(),
		supabase
			.from("game_rates")
			.select("gauge_damage_per_hour, weather_type, usd_jpy")
			.eq("region_code", code)
			.maybeSingle(),
		supabase.auth.getUser(),
	]);

	if (treeResult.error) throw treeResult.error;
	if (weatherResult.error) throw weatherResult.error;
	if (weatherListResult.error) throw weatherListResult.error;
	if (fxResult.error) throw fxResult.error;
	if (weatherOverrideResult.error) throw weatherOverrideResult.error;
	if (fxOverrideResult.error) throw fxOverrideResult.error;
	if (rateResult.error) throw rateResult.error;

	let effectText = "現在の効果：発動していません";
	if (treeResult.data) {
		const { data: effect, error: effectError } = await supabase
			.from("effects")
			.select("expires_at, extend_count")
			.eq("tree_id", treeResult.data.id)
			.eq("is_active", true)
			.gt("expires_at", new Date().toISOString())
			.order("started_at", { ascending: false })
			.limit(1)
			.maybeSingle();
		if (effectError) throw effectError;
		if (effect) {
			const remainingMinutes = Math.ceil((Date.parse(effect.expires_at) - Date.now()) / 60_000);
			effectText = `現在の効果：残り${remainingMinutes}分（延長${effect.extend_count}回）`;
		}
	}

	let isMyRegion = false;
	let itemCount = 0;
	let nextItemAt = null;
	let canUseItem = false;
	let selectedCharacterId = "lumberjack";
	let selectedItemImagePath = null;
	if (authResult.data.user) {
		const [{ data: profile, error: profileError }, { data: lastUsage, error: usageError }] = await Promise.all([
			supabase
				.from("users")
				.select("region_code, selected_character_id, selected_item_id")
				.eq("id", authResult.data.user.id)
				.maybeSingle(),
			supabase
				.from("item_usage")
				.select("used_at")
				.eq("user_id", authResult.data.user.id)
				.order("used_at", { ascending: false })
				.limit(1)
				.maybeSingle(),
		]);
		if (profileError) throw profileError;
		if (usageError) throw usageError;

		isMyRegion = profile?.region_code === code;
		selectedCharacterId = profile?.selected_character_id ?? "lumberjack";

		const cooldownMs = 30 * 60 * 1000;
		const lastUsedMs = lastUsage?.used_at ? Date.parse(lastUsage.used_at) : null;
		const nextAvailableMs = lastUsedMs ? lastUsedMs + cooldownMs : null;
		const isCooldown = nextAvailableMs !== null && nextAvailableMs > Date.now();

		itemCount = isCooldown ? 0 : 1;
		canUseItem = !isCooldown;
		nextItemAt = isCooldown
			? new Date(nextAvailableMs).toLocaleTimeString("ja-JP", {
					timeZone: "Asia/Tokyo",
					hour: "2-digit",
					minute: "2-digit",
				})
			: null;

		if (profile?.selected_item_id) {
			const { data: item, error: itemError } = await supabase
				.from("items")
				.select("image_key")
				.eq("id", profile.selected_item_id)
				.maybeSingle();
			if (itemError) throw itemError;
			if (item) {
				selectedItemImagePath = `/images/items/${item.image_key}.png`;
			}
		}
	}

	return {
		region: {
			code: regionRow.code,
			name: regionRow.name,
			city: regionRow.representative_city,
		},
		tree: treeResult.data ? toTree(treeResult.data) : null,
		weather:
			weatherOverrideResult.data?.weather_type ??
			weatherResult.data?.weather_type ??
			null,
		weatherHourly: (weatherListResult.data ?? []).slice().reverse(),
		fxRate: fxOverrideResult.data
			? {
					rate_date: fxOverrideResult.data.updated_at,
					usd_jpy: fxOverrideResult.data.usd_jpy,
					is_manual: true,
				}
			: fxResult.data
				? { ...fxResult.data, is_manual: false }
				: null,
		gameRate: rateResult.data ?? null,
		lumberjackCount:
			rateResult.data?.usd_jpy == null
				? 0
				: getLumberjackCount(Number(rateResult.data.usd_jpy)),
		effectText,
		isMyRegion,
		selectedCharacterId,
		selectedItemImagePath,
		itemCount,
		canUseItem,
		nextItemAt,
	};
}

export async function getTreesForRegion(code) {
	const supabase = await createClient();
	const { data, error } = await supabase
		.from("trees")
		.select(TREE_SELECT)
		.eq("region_code", code)
		.order("week_start_at", { ascending: false })
		.order("generation", { ascending: false });

	if (error) throw error;

	const { data: authData } = await supabase.auth.getUser();

	let joinedTreeIds = new Set();
	if (authData?.user && data.length > 0) {
		const { data: joinedRows, error: joinedError } = await supabase
			.from("tree_supporters")
			.select("tree_id")
			.eq("user_id", authData.user.id)
			.in("tree_id", data.map((tree) => tree.id));
		if (joinedError) throw joinedError;
		joinedTreeIds = new Set(joinedRows.map((row) => row.tree_id));
	}

	return data.map((row) => ({
		...toTree(row),
		isJoined: joinedTreeIds.has(row.id),
	}));
}

export async function getMemorialTrees() {
	const supabase = await createClient();
	const { data, error } = await supabase
		.from("trees")
		.select(TREE_SELECT)
		.eq("status", "completed")
		.order("completed_at", { ascending: false })
		.order("generation", { ascending: false });

	if (error) throw error;

	return data.map(toTree);
}

export async function getArchiveTrees() {
	const supabase = await createClient();
	const { data, error } = await supabase
		.from("trees")
		.select(TREE_SELECT)
		.in("status", ["active", "completed", "unfinished"])
		.order("week_start_at", { ascending: false })
		.order("generation", { ascending: false });

	if (error) throw error;

	return data.map(toTree);
}
