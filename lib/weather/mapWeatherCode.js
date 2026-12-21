const WEATHER_CODE_GROUPS = {
  sunny: [0],
  cloudy: [1, 2, 3, 45, 48],
  rain: [51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82],
  snow: [71, 73, 75, 77, 85, 86],
  storm: [95, 96, 99],
};

export function mapWeatherCode(code) {
  for (const [weatherType, codes] of Object.entries(WEATHER_CODE_GROUPS)) {
    if (codes.includes(code)) {
      return weatherType;
    }
  }

  throw new Error(`Unsupported Open-Meteo weather code: ${code}`);
}