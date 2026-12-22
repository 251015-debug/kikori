import { createClient } from "../supabase/server";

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

export async function getRegions() {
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
