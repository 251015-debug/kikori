const WEATHER_CLASSES = {
  sunny: "bg-sky-200",
  rain: "bg-slate-400",
  snow: "bg-slate-100",
  strong_wind: "bg-emerald-100",
  cloudy: "bg-slate-300",
};

export default function WeatherBackground({
  weather,
  children,
  className = "",
}) {
  const weatherClass = WEATHER_CLASSES[weather] ?? WEATHER_CLASSES.cloudy;

  return (
    <div
      data-weather={weather}
      className={`relative overflow-hidden ${weatherClass} ${className}`}
    >
      {children}
    </div>
  );
}
