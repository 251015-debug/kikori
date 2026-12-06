// src/app/page.jsx
import Link from "next/link";
import { getRegions } from "@/lib/data/regions";
import { getTreesForScenario } from "@/lib/data/trees";
import { getALLWeather } from "@/lib/data/weather";
import TreeStage from "@/components/top/TreeStage";
import WeatherTicker from "@/components/top/WeatherTicker";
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

  // Mockの段階では「先頭の木」を応援中の木として大きく表示する
  const focus = trees.find((t) => t.status === "active") ?? trees[0];
  const focusWeather = focus ? weatherByRegion[focus.regionCode] ?? null : null;
  const scenario = process.env.NEXT_PUBLIC_MOCK_SCENARIO ?? "normal"
  const isWeekend = scenario === "weekend"
  const noticeMessage = scenario === "notice" ? "天気データの取得に失敗したため、直前のデータを使用しています" : ""

  const treesByRegion = Object.fromEntries(trees.map((t) => [t.regionCode, t]))


 return (
        <main className="mx-auto max-w-3xl space-y-6 p-4">
          <h1 className="text-2xl font-bold text-stone-800">木こりの森</h1>

          <AlertBanner message={noticeMessage} variant="warning" />

          {isWeekend && <WeekEndBanner />}

          {focusWeather && <WeatherTicker weather={focusWeather} message={`天気：${focusWeather}`} />}

          {focus ? (
            <section className="space-y-3">
              <h2 className="text-lg font-semibold text-stone-700">
                {focus.title}
              </h2>
              <TreeStage
                tree={focus}
                weather={focusWeather}
                lumberjackCount={2}
                canThrow={false}
                disabledReason="アイテムを使えません"
              />
            </section>
          ) : (
            <NextTreePending />
          )}

          <section className="space-y-3">
            <h2 className="text-lg font-semibold text-stone-700">8地域の状況</h2>
            <RegionMiniGrid regions={regions} treesByRegion={treesByRegion} />
          </section>

          <nav className="flex gap-4 pt-2 text-sm">
            <Link
              href="/memorial"
              className="rounded border border-stone-300 bg-white px-4 py-2 font-medium text-stone-700
              hover:bg-stone-100"
            >
              記念板を見る
            </Link>
            <Link
              href="/archive"
              className="rounded border border-stone-300 bg-white px-4 py-2 font-medium text-stone-700
              hover:bg-stone-100"
            >
              未達成記録を見る
            </Link>
          </nav>
        </main>
      );
}
