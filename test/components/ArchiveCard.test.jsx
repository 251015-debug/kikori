import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ArchiveCard from "@/components/memorial/ArchiveCard";

describe("ArchiveCard", () => {
  const mockTree = {
    id: "tree-test-2",
    regionCode: "test-region",
    title: "テストの木 第9週",
    gaugePercent: 62,
    status: "unfinished",
    completedAt: null,
    cheerCount: 14,
  };

  test("木の名前・最終ゲージ・応援人数が表示されること", () => {
    render(<ArchiveCard tree={mockTree} />);

    expect(screen.getByText("テストの木 第9週")).toBeInTheDocument();
    expect(
      screen.getByText((content, element) =>
        element.tagName === "P" && element.textContent === "最終 62%"
      )
    ).toBeInTheDocument();
    expect(
      screen.getByText((content, element) =>
        element.tagName === "P" && element.textContent === "応援 14人"
      )
    ).toBeInTheDocument();
  });

  test("詳細を見るボタンを押すとonSelectがtreeを引数に呼ばれること", async () => {
    const handleSelect = jest.fn();
    const user = userEvent.setup();

    render(<ArchiveCard tree={mockTree} onSelect={handleSelect} />);

    await user.click(screen.getByRole("button", { name: "詳細を見る" }));
    expect(handleSelect).toHaveBeenCalledTimes(1);
    expect(handleSelect).toHaveBeenCalledWith(mockTree);
  });
});
