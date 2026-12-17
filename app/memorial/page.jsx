import { getMemorialTrees } from "@/lib/data/records";
import TreeRecordList from "@/components/memorial/TreeRecordList";

export default async function MemorialPage() {
  const completedTrees = await getMemorialTrees();

  return (
    <main className="mx-auto w-full max-w-6xl space-y-6 px-4 py-6 sm:px-6">
      <h1 className="inline-flex rounded-lg bg-white/90 px-5 py-3 text-3xl font-bold text-stone-900 shadow-sm ring-1 ring-stone-200">記念板</h1>
      <TreeRecordList trees={completedTrees} mode="memorial" />
    </main>
  );
}
