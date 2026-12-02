const WEATHER_CONFIG = {
  sunny: { label: "晴れ", icon: "☀️" },
  rain: { label: "雨", icon: "🌧️" },
  snow: { label: "雪", icon: "❄️" },
  strong_wind: { label: "強風", icon: "💨" },
  default: { label: "--", icon: "❓" },
};

export default function WeatherBadge({ weather }) {
  const config = WEATHER_CONFIG[weather] || WEATHER_CONFIG.default;

  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-full bg-slate-100 text-slate-700 border border-slate-200">
      <span aria-hidden="true">{config.icon}</span>
      <span>{config.label}</span>
    </span>
  );
}
