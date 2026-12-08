  export default function TextField({ id, label, type = "text", value, onChange, error = "", placeholder = "" }){
    return (
        <div className="space-y-1">
          <label htmlFor={id} className="block text-base font-semibold text-stone-800">
            {label}
          </label>
          <input
            id={id}
            type={type}
            value={value}
            onChange={onChange}
            placeholder={placeholder}
            className="w-full rounded-lg border border-stone-300 px-4 py-3 text-base text-stone-900
            focus:border-green-700 focus:outline-none"
          />
          {error && <p className="text-xs text-red-600">{error}</p>}
        </div>
      );
  }
