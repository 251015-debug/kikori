import { createClient } from "../../lib/supabase/server";
import { getTopTrees } from "@/lib/data/top";

jest.mock("../../lib/supabase/server", () => ({
  createClient: jest.fn(),
}));

function createQuery(result) {
  const query = {
    select: jest.fn(() => query),
    order: jest.fn(() => query),
    then: (resolve, reject) => Promise.resolve(result).then(resolve, reject),
  };

  return query;
}

describe("getTopTrees", () => {
  test("uses each region's synced exchange rate for displayed lumberjack count", async () => {
    const treeQuery = createQuery({
      data: [
        {
          region_code: "kanto",
          week_start_at: "2026-12-21T00:00:00Z",
          generation: 0,
          hp_remaining: 1000,
          status: "active",
          regions: { name: "関東" },
          tree_results: null,
        },
        {
          region_code: "kyushu",
          week_start_at: "2026-12-21T00:00:00Z",
          generation: 0,
          hp_remaining: 1000,
          status: "active",
          regions: { name: "九州" },
          tree_results: null,
        },
      ],
      error: null,
    });
    const gameRatesQuery = createQuery({
      data: [
        { region_code: "kanto", usd_jpy: 129.99 },
        { region_code: "kyushu", usd_jpy: 175 },
      ],
      error: null,
    });
    createClient.mockResolvedValue({
      from: jest
        .fn()
        .mockReturnValueOnce(treeQuery)
        .mockReturnValueOnce(gameRatesQuery),
    });

    const trees = await getTopTrees();

    expect(trees.map(({ regionCode, lumberjackCount }) => [
      regionCode,
      lumberjackCount,
    ])).toEqual([
      ["kanto", 5],
      ["kyushu", 1],
    ]);
  });
});
