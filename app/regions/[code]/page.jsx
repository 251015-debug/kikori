import Link from "next/link";
import { notFound } from "next/navigation";

import { getRegionPageData } from "@/lib/data/records";

import NextTreePending from "@/components/top/NextTreePending";
import TreeStage from "@/components/top/TreeStage";
import RegionHistoryLink from "@/components/region/RegionHistoryLink";
import WeatherBadge from "@/components/tree/WeatherBadge";

export default async function RegionDetailPage({ params }) {
  const { code } = await params;
  const pageData = await getRegionPageData(code);

  if (!pageData) notFound();

  const {
    region,
    tree,
    weather,
    weatherHourly = [],
    fxRate = null,
    gameRate = null,
    lumberjackCount = 0,
    effectText,
    isMyRegion,
    itemCount,
    canUseItem,
    nextItemAt,
    selectedCharacterId,
    selectedItemImagePath,
  } = pageData;
  const canThrow = Boolean(
    tree && tree.status === "active" && isMyRegion && itemCount > 0 && canUseItem,
  );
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
            characterId={selectedCharacterId}
            showSelectedCharacter={isMyRegion}
            lumberjackCount={lumberjackCount}
            canThrow={canThrow}
            disabledReason={disabledReason}
            nextItemAt={nextItemAt}
            itemImagePath={selectedItemImagePath}
            events={events}
            effectText={effectText}
          />
        </section>
      ) : (
        <NextTreePending />
      )}

      <section className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-stone-200 bg-white p-5 shadow-sm">
          <h2 className="text-sm font-bold text-stone-500">為替レート（USD / JPY）</h2>
          {fxRate ? (
            <div className="mt-2 space-y-1">
              <p className="text-2xl font-bold text-stone-900">
                1 USD = {Number(fxRate.usd_jpy).toFixed(2)} JPY
              </p>
              <p className="text-xs text-stone-500">
                {fxRate.is_manual
                  ? "手動設定"
                  : `基準日：${fxRate.rate_date}`}
              </p>
            </div>
          ) : (
            <p className="mt-2 text-sm text-stone-400">為替データはありません</p>
          )}
          <div className="mt-4 border-t border-stone-200 pt-3">
            <h3 className="text-xs font-bold text-stone-500">現在の減少量</h3>
            {gameRate ? (
              <p className="mt-1 text-lg font-bold text-emerald-800">
                {Number(gameRate.gauge_damage_per_hour).toFixed(1)} HP / 時間
                <span className="ml-1.5 text-xs font-medium text-stone-500">
                  （{(Number(gameRate.gauge_damage_per_hour) / 10).toFixed(2)}% / 時間）
                </span>
              </p>
            ) : (
              <p className="mt-1 text-sm text-stone-400">計算データはありません</p>
            )}
          </div>
        </div>

        <div className="rounded-xl border border-stone-200 bg-white p-5 shadow-sm sm:col-span-2">
          <h2 className="text-sm font-bold text-stone-500">
            {region.name}（{region.city}）の直近の天気
          </h2>
          {weatherHourly.length > 0 ? (
            <div className="mt-3 flex gap-2 overflow-x-auto pb-2">
              {weatherHourly.map((row) => {
                const timeLabel = new Date(row.observed_at).toLocaleTimeString("ja-JP", {
                  timeZone: "Asia/Tokyo",
                  hour: "2-digit",
                  minute: "2-digit",
                });
                return (
                  <div
                    key={row.observed_at}
                    className="flex min-w-[92px] shrink-0 flex-col items-center gap-1.5 rounded-lg border border-stone-200 bg-stone-50 p-2.5 text-center"
                  >
                    <span className="text-xs font-semibold text-stone-600">{timeLabel}</span>
                    <WeatherBadge weather={row.weather_type} />
                    {row.wind_speed !== null && row.wind_speed !== undefined && (
                      <span className="text-[11px] text-stone-500">
                        風 {Number(row.wind_speed).toFixed(1)} m/s
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="mt-2 text-sm text-stone-400">天気データはありません</p>
          )}
        </div>
      </section>
    </main>
  );
}
