export default function RegionRadioList({regions = [], selectedCode="",onChange,disabled = false}){
	      return (
        <div role="radiogroup" aria-label="応援地域の選択" className="space-y-2">
          {regions.map((region) => (
            <label
              key={region.code}
              className={`flex items-center gap-4 rounded-xl border p-4 text-base cursor-pointer transition ${
                selectedCode === region.code
                  ? "border-green-600 bg-green-50"
                  : "border-stone-200 bg-white hover:bg-stone-50"
              } ${disabled ? "opacity-50 cursor-not-allowed" : ""}`}
            >
              <input
                type="radio"
                name="region"
                value={region.code}
                checked={selectedCode === region.code}
                onChange={() => onChange?.(region.code)}
                disabled={disabled}
                className="accent-green-700"
              />
              <span className="text-base font-semibold text-stone-900">{region.name}</span>
            </label>
          ))}
        </div>
      );
}
