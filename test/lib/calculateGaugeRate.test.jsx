import { calculateGaugeRate } from "@/lib/game/calculateGaugeRate";

describe("calculateGaugeRate", () => {
  test.each([
    ["晴れ", "sunny", 1],
    ["曇り", "cloudy", 0.8],
    ["雨", "rain", 0.6],
    ["雪", "snow", 0.5],
    ["強風", "strong_wind", 0.4],
  ])("%sの天気倍率を使う", (_label, weatherType, multiplier) => {
    const result = calculateGaugeRate(weatherType, 150);

    expect(result.lumberjackCount).toBe(3);
    expect(result.gaugeDamagePerHour).toBeCloseTo(2 * multiplier * 3);
  });

  test.each([
    [129.99, 5],
    [130, 4],
    [144.99, 4],
    [145, 3],
    [159.99, 3],
    [160, 2],
    [174.99, 2],
    [175, 1],
  ])("USD/JPY %s円なら木こりは%s人", (usdJpy, expectedCount) => {
    const result = calculateGaugeRate("sunny", usdJpy);

    expect(result.lumberjackCount).toBe(expectedCount);
    expect(result.gaugeDamagePerHour).toBe(2 * expectedCount);
  });

  test("雨・150円なら3.6 HP/時間", () => {
    const result = calculateGaugeRate("rain", 150);

    expect(result.lumberjackCount).toBe(3);
    expect(result.gaugeDamagePerHour).toBeCloseTo(3.6)

  });

  test("未対応の天気ならエラー", () => {
    expect(() => calculateGaugeRate("storm", 150)).toThrow(
      "Unsupported weather type: storm"
    );
  });

  test.each([0, -1, NaN, Infinity, "150"])(
    "不正な為替値 %s ならエラー",
    (usdJpy) => {
      expect(() => calculateGaugeRate("sunny", usdJpy)).toThrow(
        "Invalid USD/JPY rate"
      );
    }
  );
});