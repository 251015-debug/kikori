import Link from "next/link";

export default function Header() {
  return (
    <header className="border-b border-emerald-950/20 bg-emerald-950 px-4 py-3 text-emerald-50 shadow-md">
      <nav className="mx-auto flex max-w-6xl flex-wrap items-center gap-2 sm:gap-3">
        <Link href="/" className="mr-auto rounded-lg px-3 py-2 text-lg font-bold tracking-wide text-white hover:bg-white/10">木こりの森</Link>
        <Link href="/region" className="rounded-lg px-3 py-2 text-sm font-semibold text-emerald-50 hover:bg-white/10">地域</Link>
        <Link href="/memorial" className="rounded-lg px-3 py-2 text-sm font-semibold text-emerald-50 hover:bg-white/10">記念板</Link>
        <Link href="/archive" className="rounded-lg px-3 py-2 text-sm font-semibold text-emerald-50 hover:bg-white/10">未達成の木</Link>
        <Link href="/me" className="rounded-lg px-3 py-2 text-sm font-semibold text-emerald-50 hover:bg-white/10">マイページ</Link>
        <Link href="/login" className="rounded-lg bg-amber-100 px-4 py-2 text-sm font-bold text-emerald-950 shadow-sm hover:bg-amber-50">ログイン</Link>
      </nav>
    </header>
  );
}
