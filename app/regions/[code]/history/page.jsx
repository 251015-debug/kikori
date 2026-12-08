import Link from "next/link";
import { notFound } from "next/navigation";
import { getRegionByCode } from "@/lib/data/regions";
import { getTreesForScenario } from "@/lib/data/trees";
import JoinedBadge from "@/components/me/JoinedBadge";
import EmptyState from "@/components/common/EmptyState";


export default async function RegionRecords({params}){

    const {code } = await params;

    const [region,trees] = await Promise.all([
        getRegionByCode(code),
        getTreesForScenario(),
    ])
    if(!region) notFound()
    
    const regionTrees = trees.filter((t) => t.regionCode === code)

          return (
        <main className="mx-auto w-full max-w-6xl space-y-6 px-4 py-6 sm:px-6">
          <div className="flex items-center justify-between">
            <h1 className="inline-flex rounded-lg bg-white/90 px-5 py-3 text-3xl font-bold text-stone-900 shadow-sm ring-1 ring-stone-200">
              {region.name}の記録
            </h1>
            <Link
              href={`/regions/${region.code}`}
              className="rounded-lg bg-white px-4 py-3 text-base font-semibold text-green-800 underline shadow-sm ring-1 ring-stone-200"
            >
              地域詳細へ戻る
            </Link>
          </div>

          {regionTrees.length === 0 ? (
            <EmptyState message="まだこの地域の記録はありません" />
          ) : (
            <ul className="divide-y divide-stone-200 rounded-xl border border-stone-200 bg-white shadow-sm">
              {regionTrees.map((tree) => (
                <li
                  key={tree.id}
                  className="flex flex-wrap items-center justify-between gap-3 p-5 text-base"
                >
                  <div>
                    <p className="font-bold text-stone-800">{tree.title}</p>
                    <p className="mt-1 text-sm text-stone-600">
                      {tree.status === "completed"
                        ? "倒れた"
                        : `残り ${tree.gaugePercent}%`}{" "}
                      ／ 応援 {tree.cheerCount}人
                    </p>
                  </div>
                  <JoinedBadge isJoined={tree.isJoined ?? false} />
                </li>
              ))}
            </ul>
          )}
        </main>
      );

}
