"use client"
import { useState } from "react"
import Link from "next/link"
import Button from "../common/Button"

export default function JoinedTreeList({trees = []}){

    const [showAll, setShowAll] = useState(false)
    const visibleTrees = showAll ? trees : trees.slice(0,10)
    const hasMore = !showAll && trees.length > 10

    return (
        <section className="space-y-4 rounded-2xl border border-stone-200 bg-white p-6 shadow-sm sm:p-8">
          <h2 className="text-xl font-bold text-stone-900">参加した木</h2>

          {trees.length === 0 ? (
            <p className="text-sm text-stone-500">まだ参加した木はありません</p>
          ) : (
            <ul className="divide-y divide-stone-100">
              {visibleTrees.map((tree) => (
                <li key={tree.id} className="py-2.5">
                  <Link
                    href={`/regions/${tree.regionCode}/history`}
                    className="flex flex-wrap items-center justify-between gap-3 py-1 text-base hover:text-green-800"
                  >
                    <span className="font-medium text-stone-800">{tree.title}</span>
                    <span className="text-sm text-stone-700">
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
