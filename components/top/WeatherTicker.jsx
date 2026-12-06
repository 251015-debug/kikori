

export default function WeatherTicker({ weather = "", message = "", isPaused = false, className = "" }) {

    const tickerClassName = `relative w-full overflow-hidden whitespace-nowrap border-b border-sky-200 bg-white/50 py-2 ${className}`;

    const trackClassName = isPaused
        ? "inline-block whitespace-nowrap ticker-paused"
        : "inline-block whitespace-nowrap ticker-flow";

    return (
        <div data-weather={weather} className={tickerClassName}>
            <span className={trackClassName}>
                {message}
            </span>
        </div>
    );
}
