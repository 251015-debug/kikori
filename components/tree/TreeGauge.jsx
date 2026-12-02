export default function TreeGauge({percent}) {
	const value = Math.min(100,Math.max(0,Math.round(percent)));
	
	return (
		    <div
      role="meter"
      aria-label="木のゲージ"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={value}
      className="w-full"
    >
      <div className="h-4 w-full overflow-hidden rounded bg-stone-200">
        <div className="h-full bg-green-700" style={{ width: `${value}%` }} />
      </div>
      <p className="mt-1 text-sm">{`残り ${value}%`}</p>
    </div>
  );
}

	