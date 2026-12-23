import { createClient } from "../../lib/supabase/client";
import { getJoinedTrees } from "@/lib/data/profile";

jest.mock("../../lib/supabase/client", () => ({
  createClient: jest.fn(),
}));

function createQuery(result) {
  const query = {
    select: jest.fn(() => query),
    eq: jest.fn(() => query),
    then: (resolve, reject) => Promise.resolve(result).then(resolve, reject),
  };

  return query;
}

describe("getJoinedTrees", () => {
  test("includes trees with item use and retains existing supporter records", async () => {
    const supportersQuery = createQuery({
      data: [
        {
          tree_id: "legacy-tree",
          first_cheered_at: "2026-12-01T00:00:00.000Z",
          throw_count: 4,
          trees: {
            id: "legacy-tree",
            region_code: "tohoku",
            week_start_at: "2026-11-30T15:00:00.000Z",
            generation: 0,
            regions: { name: "東北" },
          },
        },
      ],
      error: null,
    });
    const itemUsageQuery = createQuery({
      data: [
        {
          tree_id: "item-tree",
          used_at: "2026-12-02T02:00:00.000Z",
          trees: {
            id: "item-tree",
            region_code: "kanto",
            week_start_at: "2026-11-30T15:00:00.000Z",
            generation: 0,
            regions: { name: "関東" },
          },
        },
        {
          tree_id: "item-tree",
          used_at: "2026-12-02T03:00:00.000Z",
          trees: {
            id: "item-tree",
            region_code: "kanto",
            week_start_at: "2026-11-30T15:00:00.000Z",
            generation: 0,
            regions: { name: "関東" },
          },
        },
        {
          tree_id: "legacy-tree",
          used_at: "2026-12-03T03:00:00.000Z",
          trees: {
            id: "legacy-tree",
            region_code: "tohoku",
            week_start_at: "2026-11-30T15:00:00.000Z",
            generation: 0,
            regions: { name: "東北" },
          },
        },
      ],
      error: null,
    });
    createClient.mockReturnValue({
      auth: {
        getUser: jest.fn().mockResolvedValue({
          data: { user: { id: "user-1" } },
          error: null,
        }),
      },
      from: jest
        .fn()
        .mockReturnValueOnce(supportersQuery)
        .mockReturnValueOnce(itemUsageQuery),
    });

    const trees = await getJoinedTrees();

    expect(trees.map(({ id, throwCount }) => [id, throwCount])).toEqual([
      ["item-tree", 2],
      ["legacy-tree", 5],
    ]);
  });
});
