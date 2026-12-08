import Link from "next/link";
import TreeImage from "./TreeImage";
import WeatherBadge from "./WeatherBadge";
import TreeGauge from "./TreeGauge";

export default function MiniTree({region , tree}){
      const treeVariant = !tree || tree.gaugePercent === 0
        ? "fallen"
        : tree?.gaugePercent === 100
          ? "complete"
          : "notched";
      return (
        <Link
          href={`/regions/${region?.code ?? ""}`}
          className="flex min-h-72 flex-col items-center rounded-2xl border border-stone-200 bg-white p-5
          shadow-sm transition hover:border-green-700 hover:shadow-md focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-green-700/30"
        >
          {/* 上部：地域名と天気バッジ */}
          <div className="mb-2 flex w-full items-center justify-between gap-3">
            <span className="truncate text-base font-bold text-stone-900 sm:text-lg">
              {region?.name ?? "地域名"}
            </span>
            <WeatherBadge weather={tree?.weather} />
          </div>

          {/* 中央：小さい木の画像 */}
          <div className="my-2 flex min-h-28 items-center justify-center">
            <TreeImage variant={treeVariant} size="small" />
          </div>

          {/* 下部：ゲージ */}
          <div className="mt-2 w-full">
            <TreeGauge percent={tree?.gaugePercent ?? 0} />
          </div>
        </Link>
      );
}
