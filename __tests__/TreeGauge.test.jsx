// __tests__/TreeGauge.test.jsx
import { render, screen } from "@testing-library/react";
import TreeGauge from "@/components/tree/TreeGauge";

describe("TreeGauge", () => {
  test("残りの割合を四捨五入して表示する", () => {
    render(<TreeGauge percent={42.4} />);
    expect(screen.getByText("残り 42%")).toBeInTheDocument();
    expect(screen.getByRole("meter", { name: "木のゲージ" })).toHaveAttribute(
      "aria-valuenow",
      "42"
    );
  });

  test("範囲外の値は0〜100に丸める", () => {
    const { rerender } = render(<TreeGauge percent={120} />);
    expect(screen.getByText("残り 100%")).toBeInTheDocument();

    rerender(<TreeGauge percent={-5} />);
    expect(screen.getByText("残り 0%")).toBeInTheDocument();
  });
});