import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ProfileSummary from "@/components/me/ProfileSummary";

describe("ProfileSummary", () => {
  const baseProfile = {
    displayName: "テストきこり",
    regionName: "テスト地域",
    canChangeRegion: true,
    itemCount: 1,
    nextItemText: "12時30分",
  };

  test("表示名・応援中の地域・変更可否・アイテム数が表示されること", () => {
    render(<ProfileSummary profile={baseProfile} onLogout={jest.fn()} />);

    expect(screen.getByText("マイページ（テストきこり）")).toBeInTheDocument();
    expect(
      screen.getByText(/テスト地域（今週の変更：まだ可）/)
    ).toBeInTheDocument();
    expect(screen.getByText(/1個/)).toBeInTheDocument();
    expect(screen.queryByText(/次の復活/)).not.toBeInTheDocument();
    expect(
      screen.queryByRole("link", { name: "地域を変える" })
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "地域を変える" })
    ).not.toBeInTheDocument();
  });

  test("地域変更済みかつアイテム0個のとき変更済み表示と次の復活時刻が出ること", () => {
    render(
      <ProfileSummary
        profile={{
          ...baseProfile,
          regionName: "",
          canChangeRegion: false,
          itemCount: 0,
        }}
        onLogout={jest.fn()}
      />
    );

    expect(
      screen.getByText(/未設定（今週の変更：変更済み）/)
    ).toBeInTheDocument();
    expect(screen.getByText(/0個/)).toBeInTheDocument();
    expect(screen.getByText("次の復活 12時30分")).toBeInTheDocument();
    expect(
      screen.queryByRole("link", { name: "地域を変える" })
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "地域を変える" })
    ).not.toBeInTheDocument();
  });

  test("ログアウトボタンを押すとonLogoutが呼ばれること", async () => {
    const handleLogout = jest.fn();
    const user = userEvent.setup();

    render(<ProfileSummary profile={baseProfile} onLogout={handleLogout} />);

    await user.click(screen.getByRole("button", { name: "ログアウト" }));
    expect(handleLogout).toHaveBeenCalledTimes(1);
  });
});
