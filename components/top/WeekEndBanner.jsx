export default function WeekEndBanner({message="今週の伐採は終了しました"}){
	
      return (
        <div
          role="status"
          className="w-full p-4 rounded-xl border border-indigo-200 bg-indigo-50 text-indigo-900 text-center"
        >
          <p className="text-sm font-bold">⏳ 週の切り替え待機期間</p>
          <p className="mt-1 text-xs text-indigo-700">{message}</p>
        </div>
      );
}