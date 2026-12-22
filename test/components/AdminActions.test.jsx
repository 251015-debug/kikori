import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import AdminActions from "@/components/admin/AdminActions";

const settings = {
  ok: true,
  regions: [{ code: "kanto", name: "関東" }],
  itemFixedDamage: 20,
  weatherOverrides: {},
  fxRate: 150,
  isFxManual: false,
};

function jsonResponse(body, ok = true) {
  return {
    ok,
    json: async () => body,
  };
}

describe("AdminActions", () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    global.fetch = jest.fn();
  });

  afterEach(() => {
    global.fetch = originalFetch;
    jest.restoreAllMocks();
  });

  test("確認をキャンセルすると木切替APIを呼ばない", async () => {
    global.fetch.mockResolvedValueOnce(jsonResponse(settings));
    jest.spyOn(window, "confirm").mockReturnValue(false);
    const user = userEvent.setup();

    render(<AdminActions />);
    await screen.findByRole("button", { name: "全地域の木を切替" });

    await user.click(screen.getByRole("button", { name: "全地域の木を切替" }));

    expect(window.confirm).toHaveBeenCalledTimes(1);
    expect(global.fetch).toHaveBeenCalledTimes(1);
  });

  test("確認後に木切替APIを呼び、結果を表示する", async () => {
    global.fetch
      .mockResolvedValueOnce(jsonResponse(settings))
      .mockResolvedValueOnce(
        jsonResponse({
          ok: true,
          completedTrees: 1,
          unfinishedTrees: 7,
          insertedTrees: 8,
        })
      );
    jest.spyOn(window, "confirm").mockReturnValue(true);
    const user = userEvent.setup();

    render(<AdminActions />);
    await screen.findByRole("button", { name: "全地域の木を切替" });

    await user.click(screen.getByRole("button", { name: "全地域の木を切替" }));

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledTimes(2);
    });
    expect(global.fetch).toHaveBeenLastCalledWith(
      "/api/admin/rotate-weekly-trees",
      { method: "POST" }
    );
    expect(await screen.findByRole("status")).toHaveTextContent(
      "達成 1本、未達成 7本、新規作成 8本"
    );
  });
});
