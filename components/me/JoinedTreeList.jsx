"use client"
import { useState } from "react"
import Link from "next/link"
import Button from "../common/Button"

export default function JoinedTreeList({trees = []}){

    const [showAll, setShowAll] = useState(false)
    const visibleTrees = showAll ? trees : trees.slice(0,10)
    const hasMore = !showAll && trees.length > 10

    return (
        <section className="space-y-3 rounded-xl border border-stone-200 bg-white p-5 shadow-sm">
          <h2 className="text-base font-bold text-stone-800">参加した木</h2>

          {trees.length === 0 ? (
            <p className="text-sm text-stone-500">まだ参加した木はありません</p>
          ) : (
            <ul className="divide-y divide-stone-100">
              {visibleTrees.map((tree) => (
                <li key={tree.id} className="py-2.5">
                  <Link
                    href={`/regions/${tree.regionCode}/history`}
                    className="flex flex-wrap items-center justify-between gap-2 text-sm hover:text-green-700"
                  >
                    <span className="font-medium text-stone-800">{tree.title}</span>
                    <span className="text-xs text-stone-600">
                      投げた数：{tree.throwCount}回　参加日：{tree.joinedAt}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}

          {hasMore && (
            <div className="pt-2">
              <Button variant="secondary" onClick={() => setShowAll(true)}>
                もっと見る
              </Button>
            </div>
          )}
        </section>
      );
}