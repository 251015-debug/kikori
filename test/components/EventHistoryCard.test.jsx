import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import EventHistoryCard from "@/components/region/EventHistoryCard";

describe("EventHistoryCard", () => {
  test("events が空のとき、開くと「まだイベントはありません」が表示される", async () => {
    const user = userEvent.setup();
    render(<EventHistoryCard />);

    await user.hover(screen.getByRole("button", { name: /今週のイベント記録/ }));

    expect(screen.getByText("まだイベントはありません")).toBeInTheDocument();
  });

  test("イベントがあるとき、開くとメッセージと時刻が表示される", async () => {
    const user = userEvent.setup();
    const events = [{ id: "1", message: "テスト", createdAt: "12:00" }];
    render(<EventHistoryCard events={events} />);

    await user.hover(screen.getByRole("button", { name: /今週のイベント記録/ }));

    expect(screen.getByText("テスト")).toBeInTheDocument();
    expect(screen.getByText("12:00")).toBeInTheDocument();
  });
});
