import { updateGameRates } from "@/lib/data/gameRates";

function createQuery(result) {
  const query = {
    select: jest.fn(() => query),
    eq: jest.fn(() => query),
    in: jest.fn(() => query),
    not: jest.fn(() => query),
    order: jest.fn(() => query),
    limit: jest.fn(() => query),
    maybeSingle: jest.fn(async () => result),
    upsert: jest.fn(async () => result),
    then: (resolve, reject) => Promise.resolve(result).then(resolve, reject),
  };

  return query;
}

describe("updateGameRates", () => {
  test("地域ごとの最新天気と為替からレートを保存する", async () => {
    const regionQuery = createQuery({
      data: [{ code: "kanto" }, { code: "hokkaido" }],
      error: null,
    });
    const weatherOverrideQuery = createQuery({
      data: [{ region_code: "kanto", weather_type: "rain" }],
      error: null,
    });
    const hokkaidoWeatherQuery = createQuery({
      data: { weather_type: "snow" },
      error: null,
    });
    const gameRateQuery = createQuery({ data: null, error: null });

    const supabase = {
      from: jest
        .fn()
        .mockReturnValueOnce(regionQuery)
        .mockReturnValueOnce(weatherOverrideQuery)
        .mockReturnValueOnce(hokkaidoWeatherQuery)
        .mockReturnValueOnce(gameRateQuery),
    };

    const savedCount = await updateGameRates(supabase, 150);

    expect(savedCount).toBe(2);
    const [savedRows, conflictOptions] = gameRateQuery.upsert.mock.calls[0];
    const kantoRow = savedRows.find((row) => row.region_code === "kanto");
    const hokkaidoRow = savedRows.find((row) => row.region_code === "hokkaido");

    expect(kantoRow).toMatchObject({
      weather_type: "rain",
      usd_jpy: 150,
    });
    expect(kantoRow.gauge_damage_per_hour).toBeCloseTo(3.6);
    expect(hokkaidoRow).toMatchObject({
      gauge_damage_per_hour: 3,
      weather_type: "snow",
      usd_jpy: 150,
    });
    expect(conflictOptions).toEqual({ onConflict: "region_code" });
  });

  test("天気がない地域は保存対象から除外する", async () => {
    const regionQuery = createQuery({
      data: [{ code: "kanto" }],
      error: null,
    });
    const overrideQuery = createQuery({ data: [], error: null });
    const weatherQuery = createQuery({ data: null, error: null });
    const supabase = {
      from: jest
        .fn()
        .mockReturnValueOnce(regionQuery)
        .mockReturnValueOnce(overrideQuery)
        .mockReturnValueOnce(weatherQuery),
    };

    await expect(updateGameRates(supabase, 150)).resolves.toBe(0);
    expect(supabase.from).toHaveBeenCalledTimes(3);
  });

  test("地域取得エラーを呼び出し元へ返す", async () => {
    const supabase = {
      from: jest.fn(() => createQuery({ data: null, error: new Error("DB error") })),
    };

    await expect(updateGameRates(supabase, 150)).rejects.toThrow("DB error");
  });
});
