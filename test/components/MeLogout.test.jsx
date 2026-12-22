import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import MePage from "@/app/me/page";
import { createBrowserClient } from "@supabase/ssr";
import { useRouter } from "next/navigation";
import { getJoinedTrees, getProfile, getProfileChoices } from "../../lib/data/profile";

jest.mock("@supabase/ssr", () => ({
  createBrowserClient: jest.fn(),
}));

jest.mock("next/navigation", () => ({
  useRouter: jest.fn(),
}));

jest.mock("../../lib/data/profile", () => ({
  getJoinedTrees: jest.fn(),
  getProfile: jest.fn(),
  getProfileChoices: jest.fn(),
}));

describe("MePageのログアウト", () => {
  const mockSignOut = jest.fn();
  const mockPush = jest.fn();
  const mockRefresh = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    process.env.NEXT_PUBLIC_SUPABASE_URL = "http://127.0.0.1:54321";
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = "test-publishable-key";
    createBrowserClient.mockReturnValue({ auth: { signOut: mockSignOut } });
    useRouter.mockReturnValue({ push: mockPush, refresh: mockRefresh });
    getProfile.mockResolvedValue({
      displayName: "テストユーザー",
      regionName: "関東",
      canChangeRegion: true,
      itemCount: 1,
      selectedCharacterId: "lumberjack",
      selectedItemId: "onigiri",
    });
    getJoinedTrees.mockResolvedValue([]);
    getProfileChoices.mockResolvedValue({ characters: [], items: [] });
  });

  test("ログアウト成功時にログイン画面へ移動する", async () => {
    const user = userEvent.setup();
    mockSignOut.mockResolvedValue({ data: {}, error: null });
    render(<MePage />);

    await user.click(await screen.findByRole("button", { name: "ログアウト" }));

    expect(mockSignOut).toHaveBeenCalledTimes(1);
    expect(mockPush).toHaveBeenCalledWith("/login");
    expect(mockRefresh).toHaveBeenCalledTimes(1);
  });

  test("ログアウト失敗時はエラーを表示してログイン画面へ移動しない", async () => {
    const user = userEvent.setup();
    mockSignOut.mockResolvedValue({
      data: null,
      error: new Error("sign out failed"),
    });
    render(<MePage />);

    await user.click(await screen.findByRole("button", { name: "ログアウト" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "ログアウトできませんでした。もう一度お試しください"
    );
    expect(mockPush).not.toHaveBeenCalled();
  });
});
