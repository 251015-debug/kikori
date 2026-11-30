import { mockRegions } from "@/mocks/regions";

// phase 3 でfetch("/api/regions")に置き換え
export async function getRegions() {
	return mockRegions;
}

export async function getRegionByCode(code){
	return mockRegions.find((r) => r.code === code ) ?? null;
}