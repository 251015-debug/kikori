export default function ItemStatus({count = 0,maxCount = 3,nextItemAt = null}){
	      return (
        <div className="p-4 rounded-xl border border-stone-200 bg-white shadow-sm">
          <h3 className="text-xs font-bold text-stone-500 mb-1">自分のアイテム</h3>
          <p className="text-base font-bold text-stone-800">
            所持数: {count} / {maxCount} 個
          </p>
          {nextItemAt && count < maxCount ? (
            <p className="mt-1 text-xs text-stone-500">
              次の復活: {nextItemAt}
            </p>
          ) : (
            <p className="mt-1 text-xs text-stone-400">最大まで所持しています</p>
          )}
        </div>
      );

}