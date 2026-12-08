

export default function WeatherTicker({ weather = "", message = "", isPaused = false, className = "" }) {

    const tickerClassName = `relative w-full overflow-hidden whitespace-nowrap border-b border-amber-100 bg-emerald-950/90 px-3 py-3 text-base font-semibold tracking-wide text-amber-50 shadow-sm @container ${className}`;

    const trackClassName = isPaused
        ? "inline-block whitespace-nowrap ticker-paused"
        : "inline-block whitespace-nowrap ticker-flow";

    return (
        <div data-weather={weather} className={tickerClassName}>
            <span className={`${trackClassName} drop-shadow-sm`}>
                {message}
            </span>
        </div>
    );
}
