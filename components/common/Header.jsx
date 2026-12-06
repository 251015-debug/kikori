import Link from "next/link";

export default function Header() {
  return (
    <header className="border-b bg-white p-4">
      <nav className="flex gap-4">
        <Link href="/">kikori</Link>
        <Link href="/region">地域</Link>
        <Link href="/memorial">記念板</Link>
        <Link href="/archive">未達成の木</Link>
        <Link href="/me">マイページ</Link>
        <Link href="/login">ログイン</Link>
      </nav>
    </header>
  );
}
