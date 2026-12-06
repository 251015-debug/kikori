import { getTreesForScenario } from "@/lib/data/trees";
import TreeRecordList from "@/components/memorial/TreeRecordList";

export default async function MemorialPage() {
  const trees = await getTreesForScenario();
  const completedTrees = trees.filter((tree) => tree.status === "completed");

  return (
    <main className="mx-auto max-w-3xl space-y-6 p-4">
      <h1 className="text-2xl font-bold text-stone-800">記念板</h1>
      <TreeRecordList trees={completedTrees} mode="memorial" />
    </main>
  );
}
