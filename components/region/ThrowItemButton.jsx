"use client";

import Button from "@/components/common/Button";

export default function ThrowItemButton({ canThrow = false, disabledReason, onThrow }) {
      return (
        <div>
          <Button
            variant="primary"
            disabled={!canThrow}
            onClick={onThrow}
            className="h-20 w-20 rounded-full p-2 text-xs"
          >
            {canThrow ? "アイテムを投げる" : disabledReason ?? "投げられません"}
          </Button>
        </div>
      );

}
