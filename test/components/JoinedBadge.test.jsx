import { render, screen } from "@testing-library/react";
import JoinedBadge from "@/components/me/JoinedBadge";

describe("JoinedBadge", () => {
  test("isJoinedがtrueのとき「参加済み」が表示されること", () => {
    render(<JoinedBadge isJoined={true} />);
    expect(screen.getByText("参加済み")).toBeInTheDocument();
  });

  test("isJoinedがfalseまたは未指定のとき何も表示されないこと", () => {
    const { rerender } = render(<JoinedBadge isJoined={false} />);
    expect(screen.queryByText("参加済み")).not.toBeInTheDocument();

    rerender(<JoinedBadge />);
    expect(screen.queryByText("参加済み")).not.toBeInTheDocument();
  });
});
