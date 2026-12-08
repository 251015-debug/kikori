import LumberjackSprite from "../tree/LumberjackSprite";
import TreeImage from "../tree/TreeImage";
import TreeGauge from "../tree/TreeGauge";
import ThrowItemButton from "../region/ThrowItemButton";
import EventHistoryCard from "../region/EventHistoryCard";
import WeatherBackground from "./WeatherBackground";
import WeatherTicker from "./WeatherTicker";

export default function TreeStage({
  tree,
  weather,
  lumberjackCount,
  canThrow,
  disabledReason,
  nextItemAt,
  events = [],
  effectText = "現在の効果：なし",
  onThrow,
  showItemButton = true,
}) {
    const gaugePercent = tree ? tree.gaugePercent : 0
    const treeVariant = tree?.variant ?? (tree?.status === "completed" ? "fallen" : "notched")
    const tickerMessage = weather ? `天気：${weather}　｜　${effectText}` : effectText

return (
  <WeatherBackground weather={weather}>
    <section className="relative mx-auto h-[70vh] max-w-full aspect-video overflow-hidden">
      <div className="absolute top-0 left-0 right-0 z-20">
        <WeatherTicker weather={weather ?? ""} message={tickerMessage} />
      </div>

      <div className="absolute left-6 top-28 z-20">
        <EventHistoryCard events={events} />
      </div>

      <div className="absolute left-[8%] right-[8%] top-12 z-10 rounded-xl bg-white/85 px-4 py-2 shadow-sm">
        <TreeGauge percent={gaugePercent} />
      </div>

      <div className="absolute bottom-0 inset-x-[8%] flex justify-center">
        <TreeImage
          variant={treeVariant}
          size="large"
        />
      </div>

      <div className="absolute bottom-0 left-0 right-0">
        <LumberjackSprite count={lumberjackCount} />
      </div>

      <div className="absolute bottom-0 left-0 right-0 h-14 " />

      {showItemButton && (
        <div className="absolute bottom-6 right-6 z-20">
          <ThrowItemButton
            canThrow={canThrow}
            disabledReason={disabledReason}
            nextItemAt={nextItemAt}
            onThrow={onThrow}
          />
        </div>
      )}
    </section>
  </WeatherBackground>
);
}
