/**
 * @jest-environment node
 */
import { POST } from "@/app/api/update-profile/route";
import { createClient } from "../../lib/supabase/server";

jest.mock("../../lib/supabase/server", () => ({
  createClient: jest.fn(),
}));

function createRequest(body) {
  return new Request("http://localhost/api/update-profile", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

describe("POST /api/update-profile", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("両方未指定のとき400を返す", async () => {
    createClient.mockResolvedValue({
      auth: {
        getUser: jest.fn().mockResolvedValue({
          data: { user: { id: "user-1" } },
          error: null,
        }),
      },
    });

    const res = await POST(createRequest({}));
    const data = await res.json();
    expect(res.status === 400 || data.status === 400).toBe(true);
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

    const res = await POST(createRequest({ selectedCharacterId: "chainsaw" }));
    expect(res.status).toBe(401);
  });

  test("正常にキャラクターとアイテムを更新して200を返す", async () => {
    const eqMock = jest.fn().mockResolvedValue({ error: null });
    const updateMock = jest.fn(() => ({ eq: eqMock }));

    createClient.mockResolvedValue({
      auth: {
        getUser: jest.fn().mockResolvedValue({
          data: { user: { id: "user-1" } },
          error: null,
        }),
      },
      from: jest.fn(() => ({
        update: updateMock,
      })),
    });

    const res = await POST(
      createRequest({ selectedCharacterId: "chainsaw", selectedItemId: "onigiri" })
    );
    const data = await res.json();

    expect(res.status).toBe(200);
    expect(data).toEqual({ ok: true });
    expect(updateMock).toHaveBeenCalledWith({
      selected_character_id: "chainsaw",
      selected_item_id: "onigiri",
    });
    expect(eqMock).toHaveBeenCalledWith("id", "user-1");
  });
});
