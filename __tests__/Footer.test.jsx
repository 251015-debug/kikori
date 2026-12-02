import { render, screen } from "@testing-library/react";
import Footer from "@/components/common/Footer";

describe("Footer", () => {
  test("投資助言ではない旨の注意書きが表示される", () => {
    render(<Footer />);

    expect(
      screen.getByText(/これは天気と為替の情報を取ってきていますが、投資助言や実際の取引ではありません。/)
    ).toBeInTheDocument();
  });
});
