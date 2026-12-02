export default function LoadingSkeleton({className = "h-32 w-full"}){
    
    return (
        <div
          role="status"
          aria-label="読み込み中"
          className={`animate-pulse bg-stone-200 rounded-xl ${className}`}
        />
      );
    
}