"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import Button from "@/components/common/Button";
import RegionSelectModal from "@/components/region/RegionSelectModal";
import HowToPlayModal from "@/components/common/HowToPlayModal";
import { createClient } from "@/lib/supabase/client";

export default function Header() {
  const router = useRouter();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");
  const [isRegionModalOpen, setIsRegionModalOpen] = useState(false);
  const [isHowToPlayOpen, setIsHowToPlayOpen] = useState(false);

  async function handleLogout() {
    if (isLoggingOut) return;

    setIsLoggingOut(true);
    setLogoutError("");

    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signOut({ scope: "local" });

      if (error) throw error;

      router.push("/login");
      router.refresh();
    } catch {
      setLogoutError("ログアウトできませんでした。もう一度お試しください。");
    } finally {
      setIsLoggingOut(false);
    }
  }

  return (
    <header className="border-b border-emerald-950/20 bg-emerald-950 px-4 py-3 text-emerald-50 shadow-md">
      <nav className="mx-auto flex max-w-6xl flex-wrap items-center gap-2 sm:gap-3">
        <Link href="/" className="mr-auto rounded-lg px-3 py-2 text-lg font-bold tracking-widest text-white hover:bg-white/10">
          KIKORI
        </Link>
        <button
          type="button"
          onClick={() => setIsRegionModalOpen(true)}
          className="rounded-lg px-3 py-2 text-sm font-semibold text-emerald-50 hover:bg-white/10"
        >
          地域
        </button>
        <Link href="/archive" className="rounded-lg px-3 py-2 text-sm font-semibold text-emerald-50 hover:bg-white/10">木の記録</Link>
        <button
          type="button"
          onClick={() => setIsHowToPlayOpen(true)}
          className="rounded-lg px-3 py-2 text-sm font-semibold text-emerald-50 hover:bg-white/10"
        >
          遊び方
        </button>
        <Link href="/me" className="rounded-lg px-3 py-2 text-sm font-semibold text-emerald-50 hover:bg-white/10">マイページ</Link>
        <Link href="/login" className="rounded-lg bg-amber-100 px-4 py-2 text-sm font-bold text-emerald-950 shadow-sm hover:bg-amber-50">ログイン</Link>
        <Button
          onClick={handleLogout}
          disabled={isLoggingOut}
          variant="secondary"
          className="!border-0 !bg-white/90 !text-emerald-950 hover:!bg-white"
        >
          {isLoggingOut ? "ログアウト中…" : "ログアウト"}
        </Button>
      </nav>
      {logoutError && (
        <p role="alert" className="mx-auto mt-2 max-w-6xl text-sm text-amber-100">
          {logoutError}
        </p>
      )}
      <RegionSelectModal
        isOpen={isRegionModalOpen}
        onClose={() => setIsRegionModalOpen(false)}
      />
      <HowToPlayModal
        isOpen={isHowToPlayOpen}
        onClose={() => setIsHowToPlayOpen(false)}
      />
    </header>
  );
}
