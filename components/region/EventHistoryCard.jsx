"use client";

import { useState } from "react";

export default function EventHistoryCard({ events = [] }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div
      className="relative"
      onMouseEnter={() => setIsOpen(true)}
      onMouseLeave={() => setIsOpen(false)}
    >
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="rounded-xl border border-stone-300 bg-white/90 px-4 py-2 text-base font-bold text-stone-800 shadow-sm hover:bg-white"
      >
        今週のイベント記録（{events.length}）
      </button>

      {isOpen && (
        <section className="mt-2 w-72 rounded-xl border border-stone-200 bg-white/95 p-4 shadow-lg">
          <h3 className="mb-2 text-lg font-bold text-stone-800">今週のイベント履歴</h3>
          {events.length === 0 ? (
            <p className="text-base text-stone-500">まだイベントはありません</p>
          ) : (
            <ul className="max-h-60 space-y-2 overflow-y-auto">
              {events.map((event) => (
                <li
                  key={event.id}
                  className="flex items-center justify-between border-b border-stone-100 pb-1.5 text-base last:border-b-0"
                >
                  <span className="text-stone-800">{event.message}</span>
                  <span className="ml-2 shrink-0 text-sm text-stone-500">{event.createdAt}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
    </div>
  );
}
