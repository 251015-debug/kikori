import Button from "@/components/common/Button";
import Image from "next/image";

export default function ThrowItemButton({
  canThrow = false,
  disabledReason,
  nextItemAt = null,
  itemImagePath = null,
  onThrow,
}) {
  const disabledLabel = nextItemAt
    ? `使用不可（次は ${nextItemAt}）`
    : disabledReason ?? "使用不可";

  return (
    <div className="w-full">
      <Button
        variant="primary"
        disabled={!canThrow}
        onClick={onThrow}
        className={`!rounded-full h-28 w-28 flex flex-col items-center justify-center p-2 text-xs font-bold leading-snug shadow-md ${
          !canThrow ? "!bg-stone-300 !text-stone-600" : ""
        }`}
      >
        {itemImagePath && (
          <Image
            src={itemImagePath}
            alt=""
            width={32}
            height={32}
            className="h-8 w-8 [image-rendering:pixelated]"
          />
        )}
        <span>{canThrow ? "アイテムを投げる（使用可能）" : disabledLabel}</span>
      </Button>
    </div>
  );
}
