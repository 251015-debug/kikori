"use client";

import { useState } from "react";
import ArchiveCard from "./ArchiveCard";
import MemorialCard from "./MemorialCard";
import TreeDetailModal from "./TreeDetailModal";
import EmptyState from "../common/EmptyState";

export default function TreeRecordList({ trees = [], mode }) {
  const [selectedTree, setSelectedTree] = useState(null);
  const Card = mode === "memorial" ? MemorialCard : ArchiveCard;

  if (trees.length === 0) {
    return <EmptyState message={mode === "memorial" ? "記念板に表示する木がありません" : "未達成の木がありません"} />;
  }

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2">
        {trees.map((tree) => (
          <Card key={tree.id} tree={tree} onSelect={setSelectedTree} />
        ))}
      </div>
      <TreeDetailModal
        isOpen={Boolean(selectedTree)}
        onClose={() => setSelectedTree(null)}
        tree={selectedTree}
        failedCount={selectedTree?.failedFetchCount ?? 0}
      />
    </>
  );
}
