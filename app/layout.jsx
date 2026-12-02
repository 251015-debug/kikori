// src/app/layout.jsx
import Link from "next/link";

import Header from "@/components/common/Header"
import Footer from "@/components/common/Footer";

import "./globals.css";
import Head from "next/head";

export const metadata = {
  title: "木こりの森",
  description: "天気と為替で木を倒す地域共有ゲーム",
  robots: {
        index: false,
        follow: false,
      },
};

export default function RootLayout({ children }) {
  return (
    <html lang="ja">
      <body className="min-h-screen bg-stone-50 text-stone-900">
        <Header />

        {children}

        <Footer />
      </body>
    </html>
  );
}