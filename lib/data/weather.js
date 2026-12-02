// src/lib/data/weather.js
import { mockWeatherByRegion } from "@/mocks/weather";

// Phase 3以降は fetch("/api/state?region=...") に置き換える。画面側は変えない。
// 地域コードが不明なときは null を返す。
export async function getALLWeather() {
  return mockWeatherByRegion;
}