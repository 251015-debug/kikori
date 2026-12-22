/**
 * @jest-environment node
 */
import { POST } from "@/app/api/sync-fx/route";
import { updateGameRates } from "../../lib/data/gameRates";
import { createClient } from "../../lib/supabase/server";

jest.mock("../../lib/supabase/server", () => ({
  createClient: jest.fn(),
}));
jest.mock("../../lib/data/gameRates", () => ({
  updateGameRates: jest.fn(),
}));

function createQuery(result) {
  const query = {
    select: jest.fn(() => query),
    eq: jest.fn(() => query),
    maybeSingle: jest.fn(async () => result),
    upsert: jest.fn(async () => result),
    delete: jest.fn(() => query),
    then: (resolve, reject) => Promise.resolve(result).then(resolve, reject),
  };

  return query;
}

describe("POST /api/sync-fx", () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        date: "2026-12-22",
        rates: { JPY: 150.25 },
      }),
    });
    updateGameRates.mockResolvedValue(1);
  });

  afterEach(() => {
    global.fetch = originalFetch;
  });

  test("成功した為替同期で手動レートを解除する", async () => {
    const adminQuery = createQuery({
      data: { user_id: "admin-1" },
      error: null,
    });
    const fxQuery = createQuery({ data: null, error: null });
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
        if (table === "fx_daily") return fxQuery;
        if (table === "fx_overrides") return overrideQuery;
      }),
    });

    const response = await POST();
    const result = await response.json();

    expect(response.status).toBe(200);
    expect(result.usdJpy).toBe(150.25);
    expect(overrideQuery.delete).toHaveBeenCalled();
    expect(overrideQuery.eq).toHaveBeenCalledWith("id", 1);
    expect(updateGameRates).toHaveBeenCalledWith(expect.anything(), 150.25);
  });
});
