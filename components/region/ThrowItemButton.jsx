import Button from "@/components/common/Button";

export default function ThrowItemButton({
  canThrow = false,
  disabledReason,
  nextItemAt = null,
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
        {canThrow ? "アイテムを投げる（使用可能）" : disabledLabel}
      </Button>
    </div>
  );
}
