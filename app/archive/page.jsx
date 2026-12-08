import { getTreesForScenario } from "@/lib/data/trees";
import TreeRecordList from "@/components/memorial/TreeRecordList";

export default async function ArchivePage() {
  const trees = await getTreesForScenario();
  const unfinishedTrees = trees.filter((tree) => tree.status !== "completed");

  return (
    <main className="mx-auto w-full max-w-6xl space-y-6 px-4 py-6 sm:px-6">
      <h1 className="inline-flex rounded-lg bg-white/90 px-5 py-3 text-3xl font-bold text-stone-900 shadow-sm ring-1 ring-stone-200">未達成の木</h1>
      <TreeRecordList trees={unfinishedTrees} mode="archive" />
    </main>
  );
}
