export default function RegionChangeNotice({hasChanged = false}){
	      if (!hasChanged) return null;

      return (
        <div
          role="status"
          className="p-3 rounded-xl border border-amber-200 bg-amber-50 text-amber-800 text-xs font-medium"
        >
          今週はすでに応援地域を変更済みです。次の変更は来週から可能です。
        </div>
      );
}