import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import MemorialCard from "@/components/memorial/MemorialCard";

describe("MemorialCard", () => {
  const mockTree = {
    id: "tree-test-1",
    regionCode: "test-region",
    title: "テストの木 第11週",
    gaugePercent: 0,
    status: "completed",
    completedAt: "2026-11-22T14:20:00+09:00",
    cheerCount: 25,
  };

  test("木の名前・倒れた日（時刻なし）・応援人数が表示されること", () => {
    render(<MemorialCard tree={mockTree} />);

    expect(screen.getByText("テストの木 第11週")).toBeInTheDocument();
    expect(screen.getByText("11/22倒れた")).toBeInTheDocument();
    expect(screen.getByText("応援25人")).toBeInTheDocument();
    expect(screen.queryByText(/14:20/)).not.toBeInTheDocument();
  });

  test("詳細を見るボタンを押すとonSelectがtreeを引数に呼ばれること", async () => {
    const handleSelect = jest.fn();
    const user = userEvent.setup();

    render(<MemorialCard tree={mockTree} onSelect={handleSelect} />);

    await user.click(screen.getByRole("button", { name: "詳細を見る" }));
    expect(handleSelect).toHaveBeenCalledTimes(1);
    expect(handleSelect).toHaveBeenCalledWith(mockTree);
  });
});
