import { createClient } from "../supabase/server";
import { getLumberjackCount } from "../game/calculateGaugeRate";

const REGION_ORDER = [
	"hokkaido",
	"tohoku",
	"kanto",
	"chubu",
	"kinki",
	"chugoku",
	"shikoku",
	"kyushu",
];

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

export async function getTopRegions() {
	const supabase = await createClient();
	const { data, error } = await supabase
		.from("regions")
		.select("code, name, representative_city")
		.in("code", REGION_ORDER);

	if (error) throw error;

	return data
		.sort((first, second) => REGION_ORDER.indexOf(first.code) - REGION_ORDER.indexOf(second.code))
		.map((region) => ({
			code: region.code,
			name: region.name,
			city: region.representative_city,
		}));
}

export async function getTopTrees() {
	const supabase = await createClient();
	const [
		{ data, error },
		{ data: gameRates, error: gameRatesError },
	] = await Promise.all([
		supabase
			.from("trees")
			.select(`
			id,
			region_code,
			week_start_at,
			generation,
			hp_remaining,
			status,
			completed_at,
			regions!trees_region_fk (name),
			tree_results!tree_result_tree_fk (cheer_count)
		`)
			.order("week_start_at", { ascending: false })
			.order("generation", { ascending: false }),
		supabase.from("game_rates").select("region_code, usd_jpy"),
	]);

	if (error) throw error;
	if (gameRatesError) throw gameRatesError;

	const lumberjackCountByRegion = new Map(
		(gameRates ?? []).map((rate) => [
			rate.region_code,
			rate.usd_jpy == null ? 0 : getLumberjackCount(Number(rate.usd_jpy)),
		])
	);

	const latestTreeByRegion = new Map();
	for (const row of data) {
		if (!latestTreeByRegion.has(row.region_code)) {
			latestTreeByRegion.set(row.region_code, row);
		}
	}

	return [...latestTreeByRegion.values()]
		.sort((first, second) => REGION_ORDER.indexOf(first.region_code) - REGION_ORDER.indexOf(second.region_code))
		.map((tree) => {
		const gaugePercent = Math.floor(Number(tree.hp_remaining)) / 10;
		const regionName = tree.regions?.name ?? tree.region_code;

		return {
			id: tree.id,
			regionCode: tree.region_code,
			title: `${regionName}の木 ${formatWeek(tree.week_start_at)}${
				tree.generation > 0 ? `（${tree.generation + 1}本目）` : ""
			}`,
			gaugePercent,
			status: tree.status,
			variant: gaugePercent <= 0 ? "fallen" : gaugePercent >= 100 ? "complete" : "notched",
			completedAt: tree.completed_at,
			cheerCount: tree.tree_results?.cheer_count ?? 0,
			lumberjackCount: lumberjackCountByRegion.get(tree.region_code) ?? 0,
		};
		});
}

export async function getTopWeather() {
	const supabase = await createClient();
	const [
		{ data: regions, error: regionsError },
		{ data: overrides, error: overridesError },
	] = await Promise.all([
		supabase.from("regions").select("code").in("code", REGION_ORDER),
		supabase.from("weather_overrides").select("region_code, weather_type"),
	]);

	if (regionsError) throw regionsError;
	if (overridesError) throw overridesError;

	const overrideByRegion = new Map(
		(overrides ?? []).map((row) => [row.region_code, row.weather_type])
	);

	const weatherEntries = await Promise.all(
		regions.map(async ({ code }) => {
			const { data, error } = await supabase
				.from("weather_hourly")
				.select("weather_type")
				.eq("region_code", code)
				.not("weather_type", "is", null)
				.order("observed_at", { ascending: false })
				.limit(1)
				.maybeSingle();

			if (error) throw error;
			return [
				code,
				overrideByRegion.get(code) ?? data?.weather_type ?? null,
			];
		}),
	);

	return Object.fromEntries(weatherEntries);
}
