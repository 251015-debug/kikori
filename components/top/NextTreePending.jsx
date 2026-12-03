   export default function NextTreePending() {
      return (
        <div className="flex flex-col items-center justify-center p-8 text-center bg-amber-50/70
        rounded-2xl border border-amber-200 text-amber-900">
          <p className="text-base font-bold">次の木を準備中です</p>
          <p className="mt-1 text-xs text-amber-700">
            新しい木が育つまでしばらくお待ちください
          </p>
        </div>
      );
    }