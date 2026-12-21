import { render, screen } from "@testing-library/react";
import Header from "@/components/common/Header";

jest.mock("next/navigation", () => ({
  useRouter: () => ({
    push: jest.fn(),
    refresh: jest.fn(),
  }),
}));

describe("Header", () => {
  test("主要なナビゲーションリンクが表示される", () => {
    render(<Header />);

    expect(screen.getByRole("link", { name: "木こりの森" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "地域" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "記念板" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "未達成の木" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "マイページ" })).toBeInTheDocument();
  });
});
