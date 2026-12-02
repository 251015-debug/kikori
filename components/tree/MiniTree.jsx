import Link from "next/link";
import TreeImage from "./TreeImage";
import WeatherBadge from "./WeatherBadge";
import TreeGauge from "./TreeGauge";

export default function MiniTree({region , tree}){
      return (
        <Link
          href={`/regions/${region?.code ?? ""}`}
          className="flex flex-col items-center p-4 bg-white rounded-xl border border-stone-200
          shadow-sm hover:border-green-600 hover:shadow-md transition"
        >
          {/* 上部：地域名と天気バッジ */}
          <div className="w-full flex items-center justify-between gap-2 mb-2">
            <span className="font-bold text-sm text-stone-800 truncate">
              {region?.name ?? "地域名"}
            </span>
            <WeatherBadge weather={tree?.weather} />
          </div>

          {/* 中央：小さい木の画像 */}
          <div className="my-2">
            <TreeImage variant="notched" size="small" />
          </div>

          {/* 下部：ゲージ */}
          <div className="w-full mt-1">
            <TreeGauge percent={tree?.gaugePercent ?? 0} />
          </div>
        </Link>
      );
}