// src/app/layout.jsx
import Header from "@/components/common/Header"
import Footer from "@/components/common/Footer";

import "./globals.css";

export const metadata = {
  title: "木こりの森",
  description: "天気と為替で木を倒す地域共有ゲーム",
};

export default function RootLayout({ children }) {
  return (
    <html lang="ja">
      <body className="min-h-screen text-[var(--foreground)]">
        <Header />

        {children}

        <Footer />
      </body>
    </html>
  );
}
