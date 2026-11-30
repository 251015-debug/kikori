import Head from "next/head";
import Link  from "next/link";

export default function Header(){
    return (
        <header className="border-b bg-white p-4">
            <nav className="flex gap-4">
                <Link href="/">kikori</Link>
                <Link href="/">地域</Link>
                <Link href="/">記念板</Link>
                <Link href="/">未達成の木</Link>
                <Link href="/">マイページ</Link>
            </nav>

        </header>
    )
}