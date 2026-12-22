"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import Button from "@/components/common/Button";

export default function ThrowItemButton({
  regionCode,
  canThrow = false,
  disabledReason,
  nextItemAt = null,
  itemImagePath,
  onThrow,
}) {
  const router = useRouter();
  const [isThrowing, setIsThrowing] = useState(false);

  const disabledLabel = nextItemAt
    ? `使用不可（次は ${nextItemAt}）`
    : disabledReason ?? "使用不可";

  async function handleClick() {
    if (onThrow) {
      onThrow();
      return;
    }

    if (!regionCode || !canThrow || isThrowing) return;

    setIsThrowing(true);
    try {
      const res = await fetch("/api/use-item", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ regionCode }),
      });

      if (res.ok) {
        router.refresh();
      }
    } finally {
      setIsThrowing(false);
    }
  }

  return (
    <div className="w-full">
      <Button
        variant="primary"
        disabled={!canThrow || isThrowing}
        onClick={handleClick}
        className={`!rounded-full h-28 w-28 flex flex-col items-center justify-center p-2 text-xs font-bold leading-snug shadow-md ${
          !canThrow ? "!bg-stone-300 !text-stone-600" : ""
        }`}
      >
        {canThrow ? (
          isThrowing ? (
            "使用中…"
          ) : (
            <>
              {itemImagePath ? (
                <Image
                  src={itemImagePath}
                  alt="応援アイテム"
                  width={36}
                  height={36}
                  className="mb-1 h-9 w-9 object-contain [image-rendering:pixelated]"
                />
              ) : (
                <span aria-hidden="true" className="text-lg">🍙</span>
              )}
              <span>アイテムを投げる</span>
            </>
          )
        ) : (
          disabledLabel
        )}
      </Button>
    </div>
  );
}
