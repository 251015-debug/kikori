import { render, screen } from "@testing-library/react";
import BigTree from "@/components/tree/BigTree";

describe("BigTree", () => {
  const mockTree = {
    gaugePercent: 65,
  };

  test("木、ゲージ、天気が表示される", () => {
    render(<BigTree tree={mockTree} weather="sunny" />);

    // 木の画像の表示確認
    expect(screen.getByRole("img", { name: "切り込みの入った木" })).toBeInTheDocument();

    // ゲージの表示確認
    expect(screen.getByText("残り 65%")).toBeInTheDocument();

    // 天気バッジの表示確認
    expect(screen.getByText("晴れ")).toBeInTheDocument();
  });

  test("treeプロパティがundefinedでもエラーにならず表示される", () => {
    render(<BigTree />);

    expect(screen.getByRole("img", { name: "切り込みの入った木" })).toBeInTheDocument();
    expect(screen.getByText("残り 0%")).toBeInTheDocument();
    expect(screen.getByText("--")).toBeInTheDocument();
  });
});
