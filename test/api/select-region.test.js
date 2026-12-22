/**
 * @jest-environment node
 */
import { POST } from "@/app/api/select-region/route";
import { createClient } from "../../lib/supabase/server";

jest.mock("../../lib/supabase/server", () => ({
  createClient: jest.fn(),
}));

function createRequest(body) {
  return new Request("http://localhost/api/select-region", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

describe("POST /api/select-region", () => {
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

  test("今週すでに変更済みのとき400を返す", async () => {
    const singleMock = jest.fn().mockResolvedValue({
      data: {
        region_code: "hokkaido",
        region_changed_at: new Date().toISOString(),
      },
      error: null,
    });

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
            single: singleMock,
          })),
        })),
      })),
    });

    const res = await POST(createRequest({ regionCode: "kanto" }));
    expect(res.status).toBe(400);
  });

  test("未変更ならusersを更新して200を返す", async () => {
    const singleMock = jest.fn().mockResolvedValue({
      data: {
        region_code: null,
        region_changed_at: null,
      },
      error: null,
    });
    const updateEqMock = jest.fn().mockResolvedValue({ error: null });
    const updateMock = jest.fn(() => ({ eq: updateEqMock }));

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
            single: singleMock,
          })),
        })),
        update: updateMock,
      })),
    });

    const res = await POST(createRequest({ regionCode: "kanto" }));
    const data = await res.json();

    expect(res.status).toBe(200);
    expect(data).toEqual({ ok: true, regionCode: "kanto" });
    expect(updateMock).toHaveBeenCalledWith(
      expect.objectContaining({
        region_code: "kanto",
        region_changed_at: expect.any(String),
      })
    );
    expect(updateEqMock).toHaveBeenCalledWith("id", "user-1");
  });
});
