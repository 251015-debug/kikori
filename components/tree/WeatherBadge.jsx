const WEATHER_CONFIG = {
  sunny: { label: "晴れ", icon: "☀️" },
  cloudy: { label: "曇り", icon: "☁️" },
  rain: { label: "雨", icon: "🌧️" },
  snow: { label: "雪", icon: "❄️" },
  strong_wind: { label: "強風", icon: "💨" },
  default: { label: "--", icon: "❓" },
};

export default function WeatherBadge({ weather, className = "" }) {
  const config = WEATHER_CONFIG[weather] || WEATHER_CONFIG.default;

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-100 px-2.5 py-1 text-sm font-semibold text-slate-800 ${className}`}>
      <span aria-hidden="true">{config.icon}</span>
      <span>{config.label}</span>
    </span>
  );
}
