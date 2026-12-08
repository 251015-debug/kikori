export default function ItemStatus({ hasItem, count = 0, nextItemAt = null }) {
  const canUse = typeof hasItem === "boolean" ? hasItem : count > 0;

  return (
    <div className="p-4 rounded-xl border border-stone-200 bg-white shadow-sm">
      <h3 className="mb-2 text-sm font-bold text-stone-700">応援アイテム</h3>
      {canUse ? (
        <p className="text-base font-bold text-green-700">
          応援アイテムを使える
        </p>
      ) : (
        <p className="text-base font-medium text-stone-700">
          {nextItemAt ? `次は ${nextItemAt} に使えます` : "現在使えません"}
        </p>
      )}
    </div>
  );
}
