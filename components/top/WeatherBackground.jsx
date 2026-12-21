
import Image from "next/image";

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

const WEATHER_ICON_IMAGES = {
  sunny: "/images/weather/weather-sunny-touka.png",
  rain: "/images/weather/weather-rain.png",
  snow: "/images/weather/weather-snow.png",
  strong_wind: "/images/weather/weather-wind.png",
  cloudy: "/images/weather/weather-dark-cloudy.png",
};

export default function WeatherBackground({
  weather,
  children,
  className = "",
}) {
  const weatherClass = WEATHER_CLASSES[weather] ?? WEATHER_CLASSES.cloudy;
  const bgImage = WEATHER_BG_IMAGES[weather] ?? WEATHER_BG_IMAGES.cloudy;
  const weatherIcon = WEATHER_ICON_IMAGES[weather] ?? WEATHER_ICON_IMAGES.cloudy;

  return (
    <div
      data-weather={weather}
      className={`relative mx-auto w-fit max-w-full overflow-hidden rounded-2xl shadow-md bg-cover bg-center [image-rendering:pixelated] ${weatherClass} ${className}`}
      style={{ backgroundImage: `url(${bgImage})` }}
    >
      {weather === "cloudy" ? (
        <>
          <Image
            src="/images/weather/weather-light-cloudy.png"
            alt=""
            aria-hidden="true"
            width={192}
            height={96}
            className="pointer-events-none absolute left-[2%] top-[16%] z-10 h-20 w-40 object-contain [image-rendering:pixelated] sm:h-24 sm:w-48"
          />
          <Image
            src="/images/weather/weather-light-cloudy.png"
            alt=""
            aria-hidden="true"
            width={224}
            height={112}
            className="pointer-events-none absolute left-1/2 top-[6%] z-10 h-24 w-48 -translate-x-1/2 object-contain [image-rendering:pixelated] sm:h-28 sm:w-56"
          />
          <Image
            src="/images/weather/weather-light-cloudy.png"
            alt=""
            aria-hidden="true"
            width={192}
            height={96}
            className="pointer-events-none absolute right-[2%] top-[16%] z-10 h-20 w-40 object-contain [image-rendering:pixelated] sm:h-24 sm:w-48"
          />
        </>
      ) : (
        <Image
          src={weatherIcon}
          alt=""
          aria-hidden="true"
          width={64}
          height={64}
          className="pointer-events-none absolute right-4 top-16 z-10 h-16 w-16 object-contain [image-rendering:pixelated] sm:right-6 sm:top-20 sm:h-20 sm:w-20"
        />
      )}
      {children}
    </div>
  );
}

