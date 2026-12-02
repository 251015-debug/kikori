export default function EmptyState({message = "まだデータがありません"}){
    
    return (
        <div className="flex flex-col items-center justify-center p-8 text-center bg-stone-50 rounded-xl border
        border-dashed border-stone-300 text-stone-500">
          <p className="text-sm font-medium">{message}</p>
        </div>
      );
}