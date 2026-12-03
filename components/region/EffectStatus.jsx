export default function EffectStatus({remainingMinutes = 0, extendCount = 0, maxExtend=3}){
	    const isActive = remainingMinutes > 0;
      const remainingExtends = Math.max(0, maxExtend - extendCount);

      return (
        <div className="p-4 rounded-xl border border-stone-200 bg-white shadow-sm">
          <h3 className="text-xs font-bold text-stone-500 mb-1">現在の効果</h3>
          {isActive ? (
            <div className="space-y-1">
              <p className="text-base font-bold text-green-700">
                残り {remainingMinutes} 分
              </p>
              <p className="text-xs text-stone-600">
                延長: {extendCount} / {maxExtend} 回（あと {remainingExtends} 回可能）
              </p>
            </div>
          ) : (
            <p className="text-sm text-stone-400">効果は発動していません</p>
          )}
        </div>
      );
}