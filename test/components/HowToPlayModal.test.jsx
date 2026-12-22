import { render, screen } from "@testing-library/react";
import HowToPlayModal from "@/components/common/HowToPlayModal";

describe("HowToPlayModal", () => {
  test("投資助言ではない旨の注意書きを表示する", () => {
    render(<HowToPlayModal isOpen onClose={jest.fn()} />);

    expect(
      screen.getByText(
        "これは天気と為替の情報を取ってきていますが、投資助言や実際の取引ではありません。"
      )
    ).toBeInTheDocument();
  });
});
