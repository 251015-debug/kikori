import LumberjackSprite from "../tree/LumberjackSprite";
import TreeImage from "../tree/TreeImage";
import TreeGauge from "../tree/TreeGauge";
import ThrowItemButton from "../region/ThrowItemButton";
import WeatherBackground from "./WeatherBackground";

export default function TreeStage({tree,weather,lumberjackCount,canThrow,disabledReason,onThrow}){
    const gaugePercent = tree ? tree.gaugePercent : 0
    const treeVariant = tree ? tree.variant : "notched"

return (
  <WeatherBackground weather={weather}>
    <section className="relative min-h-[480px] overflow-hidden">
      <div className="absolute left-[8%] right-[8%] top-4 z-10">
        <TreeGauge percent={gaugePercent} />
      </div>

      <div className="absolute inset-x-[8%] top-16 flex justify-center">
        <TreeImage
          variant={treeVariant}
          size="large"
        />
      </div>

      <div className="absolute bottom-16 left-0 right-0">
        <LumberjackSprite count={lumberjackCount} />
      </div>

      <div className="absolute bottom-14 left-0 right-0 h-1 bg-stone-500" />

      <div className="absolute bottom-8 right-4">
        <ThrowItemButton
          canThrow={canThrow}
          disabledReason={disabledReason}
          onThrow={onThrow}
        />
      </div>
    </section>
  </WeatherBackground>
);
}