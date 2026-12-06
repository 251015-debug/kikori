import { getTreesForScenario } from "@/lib/data/trees";
import TreeRecordList from "@/components/memorial/TreeRecordList";

export default async function ArchivePage() {
  const trees = await getTreesForScenario();
  const unfinishedTrees = trees.filter((tree) => tree.status !== "completed");

  return (
    <main className="mx-auto max-w-3xl space-y-6 p-4">
      <h1 className="text-2xl font-bold text-stone-800">未達成の木</h1>
      <TreeRecordList trees={unfinishedTrees} mode="archive" />
    </main>
  );
}
