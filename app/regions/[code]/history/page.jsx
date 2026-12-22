import Link from "next/link";
import { notFound } from "next/navigation";
import { getRegionByCode, getTreesForRegion } from "@/lib/data/records";
import JoinedBadge from "@/components/me/JoinedBadge";
import EmptyState from "@/components/common/EmptyState";

const STATUS_BADGE = {
  completed: {
    label: "達成（倒れた）",
    className: "border-green-200 bg-green-100 text-green-800",
  },
  unfinished: {
    label: "未達成",
    className: "border-red-200 bg-red-100 text-red-800",
  },
  active: {
    label: "伐採中",
    className: "border-sky-200 bg-sky-100 text-sky-800",
  },
};

export default async function RegionRecords({ params }) {
  const { code } = await params;

  const [region, trees] = await Promise.all([
    getRegionByCode(code),
    getTreesForRegion(code),
  ]);
  if (!region) notFound();

  const regionTrees = trees;

  return (
    <main className="mx-auto w-full max-w-6xl space-y-6 px-4 py-6 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="inline-flex rounded-lg bg-white/90 px-5 py-3 text-3xl font-bold text-stone-900 shadow-sm ring-1 ring-stone-200">
          {region.name}の記録
        </h1>
        <div className="flex gap-3">
          <Link
            href="/archive"
            className="rounded-lg bg-white px-4 py-3 text-base font-semibold text-stone-700 underline shadow-sm ring-1 ring-stone-200"
          >
            木の記録一覧へ
          </Link>
          <Link
            href={`/regions/${region.code}`}
            className="rounded-lg bg-white px-4 py-3 text-base font-semibold text-green-800 underline shadow-sm ring-1 ring-stone-200"
          >
            地域詳細へ戻る
          </Link>
        </div>
      </div>

      {regionTrees.length === 0 ? (
        <EmptyState message="まだこの地域の記録はありません" />
      ) : (
        <ul className="divide-y divide-stone-200 rounded-xl border border-stone-200 bg-white shadow-sm">
          {regionTrees.map((tree) => {
            const badge = STATUS_BADGE[tree.status] ?? STATUS_BADGE.unfinished;
            return (
              <li
                key={tree.id}
                className="flex flex-wrap items-center justify-between gap-3 p-5 text-base"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center rounded-full border px-3 py-0.5 text-xs font-bold ${badge.className}`}
                    >
                      {badge.label}
                    </span>
                    <p className="font-bold text-stone-800">{tree.title}</p>
                  </div>
                  <p className="text-sm text-stone-600">
                    {tree.status === "completed"
                      ? "倒れた"
                      : `残り ${tree.gaugePercent}%`}{" "}
                    ／ 応援 {tree.cheerCount}人
                  </p>
                </div>
                <JoinedBadge isJoined={tree.isJoined ?? false} />
              </li>
            );
          })}
        </ul>
      )}
    </main>
  );
}
