// src/components/tree/BigTree.jsx
import TreeImage from "@/components/tree/TreeImage";
import TreeGauge from "@/components/tree/TreeGauge";
import WeatherBadge from "@/components/tree/WeatherBadge";

export default function BigTree({ tree, weather }) {
  return (
    <section className="relative flex flex-col items-center justify-center p-6 bg-amber-50/50 rounded-2xl border border-amber-200/60 shadow-sm max-w-sm mx-auto">
      {/* 右上に天気バッジを配置 */}
      <div className="absolute top-3 right-3">
        <WeatherBadge weather={weather} />
      </div>

      {/* 木の画像 */}
      <div className="my-4">
        <TreeImage variant="notched" size="large" />
      </div>

      {/* ゲージ表示 */}
      <div className="w-full px-2">
        <TreeGauge percent={tree?.gaugePercent ?? 0} />
      </div>
    </section>
  );
}