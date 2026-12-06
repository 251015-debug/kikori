import Link from "next/link";
import { notFound } from "next/navigation";


import { getRegionByCode } from "@/lib/data/regions";
import { getTreesForScenario } from "@/lib/data/trees";
import { getALLWeather } from "@/lib/data/weather";


import NextTreePending from "@/components/top/NextTreePending";
import TreeStage from "@/components/top/TreeStage";
import WeatherTicker from "@/components/top/WeatherTicker";
import EffectStatus from "@/components/region/EffectStatus";
import ItemStatus from "@/components/region/ItemStatus";
import EventHistoryCard from "@/components/region/EventHistoryCard";
import RegionHistoryLink from "@/components/region/RegionHistoryLink";


export default async function RegionDetailPage({params}){

    const {code } = await params
    const [region, trees,weatherByRegion] = await Promise.all([
        getRegionByCode(code),
        getTreesForScenario(),
        getALLWeather(),
    ]);

    if(!region) notFound()
    
    const tree = trees.find((t) => t.regionCode === code) ?? null
    const weather = weatherByRegion[code] ?? null
    //mock用データ
    const isMyRegion = code ==="kanto"
    const itemCount = 1
    const canThrow = Boolean(tree && tree.status === "active" && isMyRegion && itemCount > 0)
    const disabledReason = !isMyRegion ? "あなたの応援地域ではありません" : itemCount === 0 ? "アイテムがありません" : "今は投げられません"
    const events = []

          return (
        <main className="mx-auto max-w-3xl space-y-6 p-4">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-stone-800">{region.name}</h1>
            <Link href="/" className="text-sm text-green-700 underline">
              トップへ戻る
            </Link>
          </div>

          {weather && <WeatherTicker weather={weather} message={`天気：${weather}`} />}

          {tree ? (
            <section className="space-y-3">
              <h2 className="text-lg font-semibold text-stone-700">{tree.title}</h2>
              <TreeStage
                tree={tree}
                weather={weather}
                lumberjackCount={2}
                canThrow={canThrow}
                disabledReason={disabledReason}
              />
            </section>
          ) : (
            <NextTreePending />
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <EffectStatus remainingMinutes={0} extendCount={0} />
            <ItemStatus count={itemCount} maxCount={3} nextItemAt={null} />
          </div>

          <EventHistoryCard events={events} />

          <RegionHistoryLink regionCode={region.code} regionName={region.name} />
        </main>
      );

}
