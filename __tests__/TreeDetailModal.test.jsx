import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import TreeDetailModal from "@/components/memorial/TreeDetailModal";

describe("TreeDetailModal", () => {
  const completedTree = {
    id: "tree-test-1",
    regionCode: "test-region",
    title: "テストの木 第11週",
    gaugePercent: 0,
    status: "completed",
    completedAt: "2026-11-22T14:20:00+09:00",
    cheerCount: 25,
  };

  const unfinishedTree = {
    id: "tree-test-2",
    regionCode: "test-region",
    title: "テストの木 第9週",
    gaugePercent: 62,
    status: "unfinished",
    completedAt: null,
    cheerCount: 14,
  };

  test("isOpenがfalseまたはtreeがnullのとき表示されないこと", () => {
    const { rerender } = render(
      <TreeDetailModal isOpen={false} onClose={jest.fn()} tree={completedTree} />
    );
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    rerender(<TreeDetailModal isOpen={true} onClose={jest.fn()} tree={null} />);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  test("倒れた木のときタイトル・倒れた日・応援人数が表示されること", () => {
    render(
      <TreeDetailModal isOpen={true} onClose={jest.fn()} tree={completedTree} />
    );

    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByText("テストの木 第11週")).toBeInTheDocument();
    expect(screen.getByText("2026年11月22日")).toBeInTheDocument();
    expect(screen.getByText("25人")).toBeInTheDocument();
    expect(screen.queryByText(/最終ゲージ/)).not.toBeInTheDocument();
  });

  test("未達成の木のとき最終ゲージが表示され倒れた日が表示されないこと", () => {
    render(
      <TreeDetailModal isOpen={true} onClose={jest.fn()} tree={unfinishedTree} />
    );

    expect(screen.getByText("テストの木 第9週")).toBeInTheDocument();
    expect(screen.getByText("62%")).toBeInTheDocument();
    expect(screen.getByText("14人")).toBeInTheDocument();
    expect(screen.queryByText(/倒れた日/)).not.toBeInTheDocument();
  });

  test("イベント履歴と取得失敗注記が条件に応じて表示されること", () => {
    const { rerender } = render(
      <TreeDetailModal
        isOpen={true}
        onClose={jest.fn()}
        tree={completedTree}
        events={[]}
        failedCount={0}
      />
    );

    expect(screen.getByText("イベントはありません")).toBeInTheDocument();
    expect(
      screen.queryByText(/外部データの取得に失敗した区間/)
    ).not.toBeInTheDocument();

    rerender(
      <TreeDetailModal
        isOpen={true}
        onClose={jest.fn()}
        tree={completedTree}
        events={[{ id: "ev-1", message: "雨が降った" }]}
        failedCount={2}
      />
    );

    expect(screen.getByText("雨が降った")).toBeInTheDocument();
    expect(
      screen.getByText(
        "この週は外部データの取得に失敗した区間が2回ありました"
      )
    ).toBeInTheDocument();
  });

  test("閉じるボタンを押すとonCloseが呼ばれること", async () => {
    const handleClose = jest.fn();
    const user = userEvent.setup();

    render(
      <TreeDetailModal
        isOpen={true}
        onClose={handleClose}
        tree={completedTree}
      />
    );

    await user.click(screen.getByRole("button", { name: "閉じる" }));
    expect(handleClose).toHaveBeenCalledTimes(1);
  });
});
