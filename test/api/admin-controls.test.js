/**
 * @jest-environment node
 */
import { POST as updateControls } from "@/app/api/admin/game-controls/route";
import { POST as rotateTrees } from "@/app/api/admin/rotate-weekly-trees/route";
import { createClient } from "../../lib/supabase/server";

jest.mock("../../lib/supabase/server", () => ({
  createClient: jest.fn(),
}));

function createRequest(body) {
  return new Request("http://localhost/api/admin/game-controls", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

function createAdminClient({ settingUpsert, rpc } = {}) {
  return {
    auth: {
      getUser: jest.fn().mockResolvedValue({
        data: { user: { id: "admin-1" } },
        error: null,
      }),
    },
    from: jest.fn((table) => {
      if (table === "admins") {
        const query = {
          select: jest.fn(() => query),
          eq: jest.fn(() => query),
          maybeSingle: jest.fn().mockResolvedValue({
            data: { user_id: "admin-1" },
            error: null,
          }),
        };
        return query;
      }
      if (table === "app_settings") {
        return { upsert: settingUpsert };
      }
    }),
    rpc,
  };
}

describe("admin controls APIs", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("不正なアイテム効果量を保存しない", async () => {
    const settingUpsert = jest.fn();
    createClient.mockResolvedValue(createAdminClient({ settingUpsert }));

    const response = await updateControls(
      createRequest({ type: "item_damage", value: 0 })
    );

    expect(response.status).toBe(400);
    expect(settingUpsert).not.toHaveBeenCalled();
  });

  test("アイテム効果量を共通設定として保存する", async () => {
    const settingUpsert = jest.fn().mockResolvedValue({ error: null });
    createClient.mockResolvedValue(createAdminClient({ settingUpsert }));

    const response = await updateControls(
      createRequest({ type: "item_damage", value: 32.5 })
    );

    expect(response.status).toBe(200);
    expect(settingUpsert).toHaveBeenCalledWith(
      expect.objectContaining({
        key: "item_fixed_damage",
        value: "32.5",
      }),
      { onConflict: "key" }
    );
  });

  test("管理者RPCで木切替を実行する", async () => {
    const rpc = jest.fn().mockResolvedValue({
      data: [
        {
          processed_trees: 8,
          completed_trees: 1,
          unfinished_trees: 7,
          inserted_trees: 8,
        },
      ],
      error: null,
    });
    createClient.mockResolvedValue(createAdminClient({ rpc }));

    const response = await rotateTrees();
    const result = await response.json();

    expect(response.status).toBe(200);
    expect(result).toMatchObject({
      ok: true,
      completedTrees: 1,
      unfinishedTrees: 7,
      insertedTrees: 8,
    });
    expect(rpc).toHaveBeenCalledWith("admin_force_rotate_weekly_trees");
  });

  test("未ログイン時は木切替RPCを実行しない", async () => {
    const rpc = jest.fn();
    createClient.mockResolvedValue({
      auth: {
        getUser: jest.fn().mockResolvedValue({
          data: { user: null },
          error: null,
        }),
      },
      rpc,
    });

    const response = await rotateTrees();

    expect(response.status).toBe(401);
    expect(rpc).not.toHaveBeenCalled();
  });
});
