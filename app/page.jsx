// src/app/page.jsx
import { getRegions } from "@/lib/data/regions";
import { getTreesForScenario } from "@/lib/data/trees";
import { getALLWeather } from "@/lib/data/weather";
import TreeStage from "@/components/top/TreeStage";
import AlertBanner from "@/components/common/AlertBanner";
import RegionMiniGrid from "@/components/top/RegionMiniGrid";
import NextTreePending from "@/components/top/NextTreePending";
import WeekEndBanner from "@/components/top/WeekEndBanner";

export default async function TopPage() {
  const [regions, trees,weatherByRegion] = await Promise.all([
    getRegions(),
    getTreesForScenario(),
    getALLWeather(),
  ]);

  const activeTrees = trees.filter((tree) => tree.status === "active");
  const focusPool = activeTrees.length > 0 ? activeTrees : trees;
  const focus = focusPool.length > 0
    ? focusPool[Math.floor(Math.random() * focusPool.length)]
    : null;
  const focusWeather = focus ? weatherByRegion[focus.regionCode] ?? null : null;
  const scenario = process.env.NEXT_PUBLIC_MOCK_SCENARIO ?? "normal"
  const isWeekend = scenario === "weekend"
  const noticeMessage = scenario === "notice" ? "天気データの取得に失敗したため、直前のデータを使用しています" : ""

  const treesByRegion = Object.fromEntries(trees.map((t) => [t.regionCode, t]))


 return (
        <main className="mx-auto w-full max-w-6xl space-y-5 px-4 py-6 sm:px-6">

          <AlertBanner message={noticeMessage} variant="warning" />

          {isWeekend && <WeekEndBanner />}

          {focus ? (
            <section className="space-y-3">
              <h2 className="inline-flex rounded-md bg-white/90 px-4 py-2 text-xl font-bold text-stone-900 shadow-sm ring-1 ring-stone-200">
                {focus.title}
              </h2>
              <TreeStage
                tree={{ ...focus, weather: focusWeather }}
                weather={focusWeather}
                lumberjackCount={2}
                canThrow={false}
                disabledReason="アイテムを使えません"
                showItemButton={false}
              />
            </section>
          ) : (
            <NextTreePending />
          )}

          <section className="space-y-3">
            <h2 className="inline-flex rounded-md bg-white/90 px-4 py-2 text-xl font-bold text-stone-900 shadow-sm ring-1 ring-stone-200">8地域の状況</h2>
            <RegionMiniGrid
              regions={regions}
              treesByRegion={Object.fromEntries(
                regions.map((region) => [
                  region.code,
                  treesByRegion[region.code]
                    ? { ...treesByRegion[region.code], weather: weatherByRegion[region.code] }
                    : null,
                ]),
              )}
            />
          </section>

        </main>
      );
}
