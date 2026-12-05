import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import JoinedTreeList from "@/components/me/JoinedTreeList";

describe("JoinedTreeList", () => {
  const createTrees = (count) =>
    Array.from({ length: count }, (_, index) => ({
      id: `tree-${index + 1}`,
      regionCode: "test-region",
      title: `テストの木 第${index + 1}週`,
      throwCount: index + 1,
      joinedAt: "11/22",
    }));

  test("参加した木が0件のとき「まだ参加した木はありません」が表示されること", () => {
    render(<JoinedTreeList trees={[]} />);
    expect(screen.getByText("まだ参加した木はありません")).toBeInTheDocument();
  });

  test("参加した木の名前・投げた数・参加日と地域履歴へのリンクが表示されること", () => {
    render(<JoinedTreeList trees={createTrees(2)} />);

    expect(screen.getByText("テストの木 第1週")).toBeInTheDocument();
    expect(screen.getByText("投げた数：1回 参加日：11/22")).toBeInTheDocument();
    expect(screen.getAllByRole("link")[0]).toHaveAttribute(
      "href",
      "/regions/test-region/history"
    );
    expect(
      screen.queryByRole("button", { name: "もっと見る" })
    ).not.toBeInTheDocument();
  });

  test("11件以上のとき最初は10件表示され「もっと見る」を押すと全件表示されること", async () => {
    const user = userEvent.setup();
    render(<JoinedTreeList trees={createTrees(12)} />);

    expect(screen.getByText("テストの木 第10週")).toBeInTheDocument();
    expect(screen.queryByText("テストの木 第11週")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "もっと見る" }));

    expect(screen.getByText("テストの木 第11週")).toBeInTheDocument();
    expect(screen.getByText("テストの木 第12週")).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "もっと見る" })
    ).not.toBeInTheDocument();
  });
});
