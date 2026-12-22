/**
 * @jest-environment node
 */
import { POST } from "@/app/api/use-item/route";
import { createClient } from "../../lib/supabase/server";

jest.mock("../../lib/supabase/server", () => ({
  createClient: jest.fn(),
}));

function createRequest(body) {
  return new Request("http://localhost/api/use-item", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

describe("POST /api/use-item", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("regionCodeが不正なとき400を返す", async () => {
    const res = await POST(createRequest({ regionCode: "" }));
    expect(res.status).toBe(400);
  });

  test("未ログイン時は401を返す", async () => {
    createClient.mockResolvedValue({
      auth: {
        getUser: jest.fn().mockResolvedValue({
          data: { user: null },
          error: null,
        }),
      },
    });

    const res = await POST(createRequest({ regionCode: "kanto" }));
    expect(res.status).toBe(401);
  });

  test("応援地域が違うときは403を返す", async () => {
    createClient.mockResolvedValue({
      auth: {
        getUser: jest.fn().mockResolvedValue({
          data: { user: { id: "user-1" } },
          error: null,
        }),
      },
      from: jest.fn(() => ({
        select: jest.fn(() => ({
          eq: jest.fn(() => ({
            single: jest.fn().mockResolvedValue({
              data: { region_code: "hokkaido", selected_item_id: "onigiri" },
              error: null,
            }),
          })),
        })),
      })),
    });

    const res = await POST(createRequest({ regionCode: "kanto" }));
    expect(res.status).toBe(403);
  });

  test("クールダウン中（30分以内）のとき400を返す", async () => {
    createClient.mockResolvedValue({
      auth: {
        getUser: jest.fn().mockResolvedValue({
          data: { user: { id: "user-1" } },
          error: null,
        }),
      },
      from: jest.fn((table) => {
        if (table === "users") {
          return {
            select: jest.fn(() => ({
              eq: jest.fn(() => ({
                single: jest.fn().mockResolvedValue({
                  data: { region_code: "kanto", selected_item_id: "onigiri" },
                  error: null,
                }),
              })),
            })),
          };
        }
        if (table === "app_settings") {
          return {
            select: jest.fn(() => ({
              eq: jest.fn(() => ({
                maybeSingle: jest.fn().mockResolvedValue({
                  data: { value: "20" },
                  error: null,
                }),
              })),
            })),
          };
        }
        if (table === "trees") {
          return {
            select: jest.fn(() => ({
              eq: jest.fn(() => ({
                eq: jest.fn(() => ({
                  maybeSingle: jest.fn().mockResolvedValue({
                    data: { id: "tree-1", hp_remaining: 500, status: "active" },
                    error: null,
                  }),
                })),
              })),
            })),
          };
        }
        if (table === "item_usage") {
          return {
            select: jest.fn(() => ({
              eq: jest.fn(() => ({
                order: jest.fn(() => ({
                  limit: jest.fn(() => ({
                    maybeSingle: jest.fn().mockResolvedValue({
                      data: { used_at: new Date().toISOString() },
                      error: null,
                    }),
                  })),
                })),
              })),
            })),
          };
        }
      }),
    });

    const res = await POST(createRequest({ regionCode: "kanto" }));
    expect(res.status).toBe(400);
  });

  test("正常にアイテムを使用し、木のHPを20減らして200を返す", async () => {
    const insertMock = jest.fn().mockResolvedValue({ error: null });
    const updateEqMock = jest.fn().mockResolvedValue({ error: null });
    const updateMock = jest.fn(() => ({ eq: updateEqMock }));

    createClient.mockResolvedValue({
      auth: {
        getUser: jest.fn().mockResolvedValue({
          data: { user: { id: "user-1" } },
          error: null,
        }),
      },
      from: jest.fn((table) => {
        if (table === "users") {
          return {
            select: jest.fn(() => ({
              eq: jest.fn(() => ({
                single: jest.fn().mockResolvedValue({
                  data: { region_code: "kanto", selected_item_id: "onigiri" },
                  error: null,
                }),
              })),
            })),
          };
        }
        if (table === "app_settings") {
          return {
            select: jest.fn(() => ({
              eq: jest.fn(() => ({
                maybeSingle: jest.fn().mockResolvedValue({
                  data: { value: "20" },
                  error: null,
                }),
              })),
            })),
          };
        }
        if (table === "trees") {
          return {
            select: jest.fn(() => ({
              eq: jest.fn(() => ({
                eq: jest.fn(() => ({
                  maybeSingle: jest.fn().mockResolvedValue({
                    data: { id: "tree-1", hp_remaining: 500, status: "active" },
                    error: null,
                  }),
                })),
              })),
            })),
            update: updateMock,
          };
        }
        if (table === "item_usage") {
          return {
            select: jest.fn(() => ({
              eq: jest.fn(() => ({
                order: jest.fn(() => ({
                  limit: jest.fn(() => ({
                    maybeSingle: jest.fn().mockResolvedValue({
                      data: null,
                      error: null,
                    }),
                  })),
                })),
              })),
            })),
            insert: insertMock,
          };
        }
      }),
    });

    const res = await POST(createRequest({ regionCode: "kanto" }));
    const data = await res.json();

    expect(res.status).toBe(200);
    expect(data).toEqual({ ok: true, hpRemaining: 480 });
    expect(insertMock).toHaveBeenCalledWith({
      user_id: "user-1",
      tree_id: "tree-1",
      item_id: "onigiri",
      damage: 20,
    });
    expect(updateMock).toHaveBeenCalledWith({ hp_remaining: 480 });
    expect(updateEqMock).toHaveBeenCalledWith("id", "tree-1");
  });

  test("設定された共通効果量を使用履歴と木HPに反映する", async () => {
    const insertMock = jest.fn().mockResolvedValue({ error: null });
    const updateEqMock = jest.fn().mockResolvedValue({ error: null });
    const updateMock = jest.fn(() => ({ eq: updateEqMock }));

    createClient.mockResolvedValue({
      auth: {
        getUser: jest.fn().mockResolvedValue({
          data: { user: { id: "user-1" } },
          error: null,
        }),
      },
      from: jest.fn((table) => {
        if (table === "users") {
          return {
            select: jest.fn(() => ({
              eq: jest.fn(() => ({
                single: jest.fn().mockResolvedValue({
                  data: { region_code: "kanto", selected_item_id: "bread" },
                  error: null,
                }),
              })),
            })),
          };
        }
        if (table === "app_settings") {
          return {
            select: jest.fn(() => ({
              eq: jest.fn(() => ({
                maybeSingle: jest.fn().mockResolvedValue({
                  data: { value: "37.5" },
                  error: null,
                }),
              })),
            })),
          };
        }
        if (table === "trees") {
          return {
            select: jest.fn(() => ({
              eq: jest.fn(() => ({
                eq: jest.fn(() => ({
                  maybeSingle: jest.fn().mockResolvedValue({
                    data: { id: "tree-1", hp_remaining: 500, status: "active" },
                    error: null,
                  }),
                })),
              })),
            })),
            update: updateMock,
          };
        }
        if (table === "item_usage") {
          return {
            select: jest.fn(() => ({
              eq: jest.fn(() => ({
                order: jest.fn(() => ({
                  limit: jest.fn(() => ({
                    maybeSingle: jest.fn().mockResolvedValue({
                      data: null,
                      error: null,
                    }),
                  })),
                })),
              })),
            })),
            insert: insertMock,
          };
        }
      }),
    });

    const res = await POST(createRequest({ regionCode: "kanto" }));
    const data = await res.json();

    expect(res.status).toBe(200);
    expect(data).toEqual({ ok: true, hpRemaining: 462.5 });
    expect(insertMock).toHaveBeenCalledWith({
      user_id: "user-1",
      tree_id: "tree-1",
      item_id: "bread",
      damage: 37.5,
    });
    expect(updateMock).toHaveBeenCalledWith({ hp_remaining: 462.5 });
  });
});
