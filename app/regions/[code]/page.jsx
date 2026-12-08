import Link from "next/link";
import { notFound } from "next/navigation";

import { getRegionByCode } from "@/lib/data/regions";
import { getTreesForScenario } from "@/lib/data/trees";
import { getALLWeather } from "@/lib/data/weather";

import NextTreePending from "@/components/top/NextTreePending";
import TreeStage from "@/components/top/TreeStage";
import RegionHistoryLink from "@/components/region/RegionHistoryLink";

export default async function RegionDetailPage({ params }) {
  const { code } = await params;
  const [region, trees, weatherByRegion] = await Promise.all([
    getRegionByCode(code),
    getTreesForScenario(),
    getALLWeather(),
  ]);

  if (!region) notFound();

  const tree = trees.find((t) => t.regionCode === code) ?? null;
  const weather = weatherByRegion[code] ?? null;
  // mock用データ
  const isMyRegion = code === "kanto";
  const itemCount = isMyRegion ? 1 : 0;
  const nextItemAt = isMyRegion ? null : "14:30";
  const canThrow = Boolean(tree && tree.status === "active" && isMyRegion && itemCount > 0);
  const disabledReason = !isMyRegion
    ? "あなたの応援地域ではありません"
    : itemCount === 0
      ? "アイテムがありません"
      : "今は投げられません";
  const events = [];

  return (
    <main className="mx-auto w-full max-w-6xl space-y-5 px-4 py-6 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="rounded-lg bg-white/90 px-5 py-3 text-2xl font-bold text-stone-900 shadow-sm ring-1 ring-stone-200 sm:text-3xl">
            {tree ? tree.title : region.name}
          </h1>
          <RegionHistoryLink regionCode={region.code} regionName={region.name} />
        </div>
        <Link
          href="/"
          className="rounded-lg bg-white/90 px-4 py-3 text-base font-semibold text-green-800 underline shadow-sm ring-1 ring-stone-200"
        >
          トップへ戻る
        </Link>
      </div>

      {tree ? (
        <section>
          <TreeStage
            tree={tree}
            weather={weather}
            lumberjackCount={2}
            canThrow={canThrow}
            disabledReason={disabledReason}
            nextItemAt={nextItemAt}
            events={events}
            effectText="現在の効果：発動していません"
          />
        </section>
      ) : (
        <NextTreePending />
      )}
    </main>
  );
}
