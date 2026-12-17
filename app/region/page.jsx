import { redirect } from "next/navigation";
import { getRegionSelectionData } from "@/lib/data/records";
import RegionChoiceForm from "@/components/region/RegionChoiceForm";

export default async function RegionChoicePage() {
	const regionData = await getRegionSelectionData();
	if (!regionData) redirect("/login");

	return (
		<main className="mx-auto w-full max-w-3xl space-y-6 px-4 py-6 sm:px-6">
			<div>
				<h1 className="inline-flex rounded-lg bg-white/90 px-5 py-3 text-3xl font-bold text-stone-900 shadow-sm ring-1 ring-stone-200">
					応援する地域を選ぶ
				</h1>
				<p className="mt-3 text-base text-stone-700">
					{regionData.hasChanged
						? "今週の変更：変更済み"
						: "今週の変更：まだできます（1回まで）"}
				</p>
			</div>

			<RegionChoiceForm {...regionData} />
		</main>
	);
}
