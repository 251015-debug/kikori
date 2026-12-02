import Button from "./Button";
export default function ErrorMessage({message="読み込めませんでした。", onRetry}){
     return (
        <div
          role="alert"
          className="flex flex-col items-center justify-center gap-3 p-6 text-center bg-red-50 rounded-xl border
          border-red-200 text-red-700"
        >
          <p className="text-sm font-medium">{message}</p>
          {onRetry && (
            <Button variant="secondary" onClick={onRetry}>
              再読み込み
            </Button>
          )}
        </div>
      );
}