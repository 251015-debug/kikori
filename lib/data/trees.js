import { mockTreesByScenario } from "@/mocks/trees";

// phase 3 で/api/stateの結果に置き換え
const SCENARIO = process.env.NEXT_PUBLIC_MOCK_SCENARIO ?? "normal";

export async function getTreesForScenario(){
	return mockTreesByScenario[SCENARIO] ?? [];
}