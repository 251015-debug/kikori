"use client";

import { useEffect } from "react";
import Button from "@/components/common/Button";

export default function ErrorPage({ error, retry }) {
  useEffect(() => {
    console.error("Page rendering failed:", error);
  }, [error]);

  return (
    <main className="mx-auto flex min-h-[60vh] w-full max-w-2xl flex-col items-center justify-center gap-4 px-4 py-10 text-center">
      <h1 className="text-2xl font-bold text-stone-900">
        ページを読み込めませんでした
      </h1>
      <p className="max-w-prose text-stone-700">
        データベースへの接続やログイン状態を確認してください。解決しない場合は、ログインし直してからもう一度お試しください。
      </p>
      <Button onClick={() => retry()}>再読み込み</Button>
    </main>
  );
}
