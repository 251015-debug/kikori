import Link from "next/link";
export default function RegionHistoryLink({regionCode , regionName="この地域"}){
      return (
        <Link
          href={`/regions/${regionCode ?? ""}/history`}
          className="flex items-center justify-between p-4 rounded-xl border border-stone-200 bg-stone-50
          hover:bg-stone-100 transition text-sm font-medium text-stone-700"
        >
          <span>{regionName}の過去の記録を見る</span>
          <span aria-hidden="true">→</span>
        </Link>
      );
}