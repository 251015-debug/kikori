import Button from "@/components/common/Button"
export default function ThrowItemButton({canThrow = false, disabledReason, onThrow}){
      return (
        <div className="w-full">
          <Button
            variant="primary"
            disabled={!canThrow}
            onClick={onThrow}
          >
            {canThrow ? "アイテムを投げる" : disabledReason ?? "投げられません"}
          </Button>
        </div>
      );

}