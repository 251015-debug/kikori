export default function EventHistoryCard({events = []}){
      return (
        <section className="p-4 rounded-xl border border-stone-200 bg-white shadow-sm">
          <h3 className="text-sm font-bold text-stone-700 mb-3">今週のイベント履歴</h3>
          {events.length === 0 ? (
            <p className="text-xs text-stone-400">まだイベントはありません</p>
          ) : (
            <ul className="space-y-2">
              {events.map((event) => (
                <li
                  key={event.id}
                  className="flex items-center justify-between text-xs border-b border-stone-100 pb-1.5
                  last:border-b-0"
                >
                  <span className="text-stone-700">{event.message}</span>
                  <span className="text-stone-400 shrink-0 ml-2">{event.createdAt}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      );
}