/**
 * @jest-environment node
 */
import { POST } from "@/app/api/sync-weather/route";
import { updateGameRates } from "../../lib/data/gameRates";
import { getEffectiveUsdJpy } from "../../lib/data/gameSettings";
import { createClient } from "../../lib/supabase/server";

jest.mock("../../lib/supabase/server", () => ({
  createClient: jest.fn(),
}));
jest.mock("../../lib/data/gameRates", () => ({
  updateGameRates: jest.fn(),
}));
jest.mock("../../lib/data/gameSettings", () => ({
  getEffectiveUsdJpy: jest.fn(),
}));

function createQuery(result) {
  const query = {
    select: jest.fn(() => query),
    eq: jest.fn(() => query),
    maybeSingle: jest.fn(async () => result),
    upsert: jest.fn(async () => result),
    delete: jest.fn(() => query),
    not: jest.fn(() => query),
    then: (resolve, reject) => Promise.resolve(result).then(resolve, reject),
  };

  return query;
}

describe("POST /api/sync-weather", () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        hourly: {
          time: ["2026-12-22T00:00"],
          weather_code: [0],
          wind_speed_10m: [2],
        },
      }),
    });
    getEffectiveUsdJpy.mockResolvedValue(150);
    updateGameRates.mockResolvedValue(1);
  });

  afterEach(() => {
    global.fetch = originalFetch;
  });

  test("成功した天気同期で手動天気設定を解除する", async () => {
    const adminQuery = createQuery({
      data: { user_id: "admin-1" },
      error: null,
    });
    const regionsQuery = createQuery({
      data: [{ code: "kanto", lat: 35.68, lon: 139.69 }],
      error: null,
    });
    const weatherQuery = createQuery({ data: null, error: null });
    const overrideQuery = createQuery({ data: null, error: null });

    createClient.mockResolvedValue({
      auth: {
        getUser: jest.fn().mockResolvedValue({
          data: { user: { id: "admin-1" } },
          error: null,
        }),
      },
      from: jest.fn((table) => {
        if (table === "admins") return adminQuery;
        if (table === "regions") return regionsQuery;
        if (table === "weather_hourly") return weatherQuery;
        if (table === "weather_overrides") return overrideQuery;
      }),
    });

    const response = await POST();

    expect(response.status).toBe(200);
    expect(overrideQuery.delete).toHaveBeenCalled();
    expect(overrideQuery.not).toHaveBeenCalledWith(
      "region_code",
      "is",
      null
    );
    expect(updateGameRates).toHaveBeenCalledWith(expect.anything(), 150);
  });

  test("有効な為替レートがない場合は手動天気設定を解除しない", async () => {
    const adminQuery = createQuery({
      data: { user_id: "admin-1" },
      error: null,
    });
    const regionsQuery = createQuery({
      data: [{ code: "kanto", lat: 35.68, lon: 139.69 }],
      error: null,
    });
    const weatherQuery = createQuery({ data: null, error: null });
    const overrideQuery = createQuery({ data: null, error: null });
    getEffectiveUsdJpy.mockResolvedValue(null);

    createClient.mockResolvedValue({
      auth: {
        getUser: jest.fn().mockResolvedValue({
          data: { user: { id: "admin-1" } },
          error: null,
        }),
      },
      from: jest.fn((table) => {
        if (table === "admins") return adminQuery;
        if (table === "regions") return regionsQuery;
        if (table === "weather_hourly") return weatherQuery;
        if (table === "weather_overrides") return overrideQuery;
      }),
    });

    const response = await POST();

    expect(response.status).toBe(500);
    expect(overrideQuery.delete).not.toHaveBeenCalled();
    expect(updateGameRates).not.toHaveBeenCalled();
  });
});
