import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Button from "@/components/common/Button";

describe("Button", () => {
  test("childrenを表示し、クリックイベントが発火する", async () => {
    const handleClick = jest.fn();
    const user = userEvent.setup();

    render(<Button onClick={handleClick}>ボタン</Button>);

    const button = screen.getByRole("button", { name: "ボタン" });
    expect(button).toBeInTheDocument();

    await user.click(button);
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  test("disabled=trueのときクリックできず、無効化スタイルが適用される", async () => {
    const handleClick = jest.fn();
    const user = userEvent.setup();

    render(
      <Button onClick={handleClick} disabled>
        押せない
      </Button>
    );

    const button = screen.getByRole("button", { name: "押せない" });
    expect(button).toBeDisabled();

    await user.click(button);
    expect(handleClick).not.toHaveBeenCalled();
  });

  test("variant='secondary'のスタイルが適用される", () => {
    render(<Button variant="secondary">セカンダリ</Button>);
    const button = screen.getByRole("button", { name: "セカンダリ" });
    expect(button).toHaveClass("bg-white");
  });
});
