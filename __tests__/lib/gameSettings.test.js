import {
  getEffectiveUsdJpy,
  getItemFixedDamage,
} from "@/lib/data/gameSettings";

function createQuery(result) {
  const query = {
    select: jest.fn(() => query),
    eq: jest.fn(() => query),
    not: jest.fn(() => query),
    order: jest.fn(() => query),
    limit: jest.fn(() => query),
    maybeSingle: jest.fn(async () => result),
  };

  return query;
}

describe("game settings", () => {
  test("reads the common item damage from app settings", async () => {
    const settingQuery = createQuery({
      data: { value: "37.5" },
      error: null,
    });
    const supabase = { from: jest.fn(() => settingQuery) };

    await expect(getItemFixedDamage(supabase)).resolves.toBe(37.5);
    expect(supabase.from).toHaveBeenCalledWith("app_settings");
  });

  test("uses a manual FX override before the daily API rate", async () => {
    const overrideQuery = createQuery({
      data: { usd_jpy: 162.25 },
      error: null,
    });
    const supabase = { from: jest.fn(() => overrideQuery) };

    await expect(getEffectiveUsdJpy(supabase)).resolves.toBe(162.25);
    expect(supabase.from).toHaveBeenCalledTimes(1);
  });

  test("falls back to the latest daily rate when there is no override", async () => {
    const overrideQuery = createQuery({ data: null, error: null });
    const dailyQuery = createQuery({
      data: { usd_jpy: 149.75 },
      error: null,
    });
    const supabase = {
      from: jest
        .fn()
        .mockReturnValueOnce(overrideQuery)
        .mockReturnValueOnce(dailyQuery),
    };

    await expect(getEffectiveUsdJpy(supabase)).resolves.toBe(149.75);
    expect(supabase.from).toHaveBeenNthCalledWith(2, "fx_daily");
  });

  test("returns null when neither manual nor daily FX data exists", async () => {
    const supabase = {
      from: jest
        .fn()
        .mockReturnValueOnce(createQuery({ data: null, error: null }))
        .mockReturnValueOnce(createQuery({ data: null, error: null })),
    };

    await expect(getEffectiveUsdJpy(supabase)).resolves.toBeNull();
  });

  test("rejects a missing item damage setting", async () => {
    const supabase = {
      from: jest.fn(() => createQuery({ data: null, error: null })),
    };

    await expect(getItemFixedDamage(supabase)).rejects.toThrow(
      "Item fixed damage setting is missing"
    );
  });
});
