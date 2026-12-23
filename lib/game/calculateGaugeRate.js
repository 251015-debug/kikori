const BASE_DAMAGE_PER_HOUR = 2;

const WEATHER_MULTIPLIERS = {
  sunny: 1,
  cloudy: 0.8,
  rain: 0.6,
  snow: 0.5,
  strong_wind: 0.4,
};

export function getLumberjackCount(usdJpy) {
  if (!Number.isFinite(usdJpy) || usdJpy <= 0) {
    throw new Error("Invalid USD/JPY rate");
  }

  if (usdJpy < 130) return 5;
  if (usdJpy < 145) return 4;
  if (usdJpy < 160) return 3;
  if (usdJpy < 175) return 2;
  return 1;
}

/**
 * 天気と為替から地域の1時間あたり減少量を計算する
 * @param {string} weatherType
 * @param {number} usdJpy
 * @returns {{ lumberjackCount: number, gaugeDamagePerHour: number }}
 */
export function calculateGaugeRate(weatherType, usdJpy) {
  const weatherMultiplier = WEATHER_MULTIPLIERS[weatherType];

  if (weatherMultiplier === undefined) {
    throw new Error(`Unsupported weather type: ${weatherType}`);
  }

  const lumberjackCount = getLumberjackCount(usdJpy);
  const gaugeDamagePerHour =
    BASE_DAMAGE_PER_HOUR * weatherMultiplier * lumberjackCount;

  return {
    lumberjackCount,
    gaugeDamagePerHour,
  };
}