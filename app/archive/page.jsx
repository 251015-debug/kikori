import Link from "next/link";
import { getRegions } from "@/lib/data/regions";
import { getArchiveTrees } from "@/lib/data/records";

export default async function ArchivePage() {
  const [regions, trees] = await Promise.all([
    getRegions(),
    getArchiveTrees(),
  ]);

  const countsByRegion = Object.fromEntries(
    regions.map((region) => {
      const regionTrees = trees.filter((t) => t.regionCode === region.code);
      const completedCount = regionTrees.filter((t) => t.status === "completed").length;
      const unfinishedCount = regionTrees.filter((t) => t.status === "unfinished").length;
      // 一覧は week_start_at の降順なので先頭が最新の週の木
      const currentTree = regionTrees[0] ?? null;
      return [region.code, { completedCount, unfinishedCount, currentTree }];
    })
  );

  return (
    <main className="mx-auto w-full max-w-6xl space-y-6 px-4 py-6 sm:px-6">
      <h1 className="inline-flex rounded-lg bg-white/90 px-5 py-3 text-3xl font-bold text-stone-900 shadow-sm ring-1 ring-stone-200">
        木の記録
      </h1>

      <section aria-label="地域ごとの木の記録" className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {regions.map((region) => {
          const info = countsByRegion[region.code] ?? {
            completedCount: 0,
            unfinishedCount: 0,
            currentTree: null,
          };
          const currentTree = info.currentTree;
          const isCurrentCompleted = currentTree?.status === "completed";
          const isCurrentActive = currentTree?.status === "active";

          return (
            <Link
              key={region.code}
              href={`/regions/${region.code}/history`}
              className="flex flex-col gap-3 rounded-xl border border-stone-200 bg-white p-4 shadow-sm transition hover:border-green-600 hover:shadow-md"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-lg font-bold text-stone-800">{region.name}</span>
                {currentTree && (
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                      isCurrentCompleted
                        ? "bg-green-100 text-green-800"
                        : isCurrentActive
                          ? "bg-sky-100 text-sky-800"
                          : "bg-red-100 text-red-800"
                    }`}
                  >
                    {isCurrentCompleted ? "倒れた" : isCurrentActive ? "伐採中" : "未達成"}
                  </span>
                )}
              </div>

              <div className="space-y-1 text-sm font-medium">
                <p className="text-stone-600">
                  今週：{currentTree ? (isCurrentCompleted ? "倒れた" : `残り ${currentTree.gaugePercent}%`) : "なし"}
                </p>
                <p className="text-green-700">達成：{info.completedCount} 本</p>
                <p className="text-red-700">未達成：{info.unfinishedCount} 本</p>
              </div>

              <span className="mt-auto text-xs font-semibold text-green-700">記録を見る →</span>
            </Link>
          );
        })}
      </section>
    </main>
  );
}
