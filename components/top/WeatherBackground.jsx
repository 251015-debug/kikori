const WEATHER_CLASSES = {
  sunny: "bg-sky-200",
  rain: "bg-slate-400",
  snow: "bg-slate-100",
  strong_wind: "bg-emerald-100",
  cloudy: "bg-slate-300",
};

const WEATHER_BG_IMAGES = {
  sunny: "/images/background/bg-sunny.png",
  rain: "/images/background/bg-rain.png",
  snow: "/images/background/bg-snow.png",
  strong_wind: "/images/background/bg-strong-wind.png",
  cloudy: "/images/background/bg-cloudy.png",
};

export default function WeatherBackground({
  weather,
  children,
  className = "",
}) {
  const weatherClass = WEATHER_CLASSES[weather] ?? WEATHER_CLASSES.cloudy;
  const bgImage = WEATHER_BG_IMAGES[weather] ?? WEATHER_BG_IMAGES.cloudy;

  return (
    <div
      data-weather={weather}
      className={`relative mx-auto w-fit max-w-full overflow-hidden rounded-2xl shadow-md bg-cover bg-center [image-rendering:pixelated] ${weatherClass} ${className}`}
      style={{ backgroundImage: `url(${bgImage})` }}
    >
      {children}
    </div>
  );
}
