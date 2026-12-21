import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import TextField from "@/components/auth/TextField";

describe("TextField", () => {
  test("ラベル・入力欄・プレースホルダーが表示されること", () => {
    render(
      <TextField
        id="test-email"
        label="メールアドレス"
        type="email"
        value=""
        onChange={jest.fn()}
        placeholder="example@test.com"
      />
    );

    const input = screen.getByLabelText("メールアドレス");
    expect(input).toBeInTheDocument();
    expect(input).toHaveAttribute("type", "email");
    expect(input).toHaveAttribute("placeholder", "example@test.com");
  });

  test("文字を入力するとonChangeが呼ばれること", async () => {
    const handleChange = jest.fn();
    const user = userEvent.setup();

    render(
      <TextField
        id="test-name"
        label="表示名"
        value=""
        onChange={handleChange}
      />
    );

    await user.type(screen.getByLabelText("表示名"), "きこり");
    expect(handleChange).toHaveBeenCalledTimes(3);
  });

  test("errorが渡されたときだけエラー文が表示されること", () => {
    const { rerender } = render(
      <TextField
        id="test-password"
        label="パスワード"
        value=""
        onChange={jest.fn()}
      />
    );

    expect(
      screen.queryByText("パスワードを入力してください")
    ).not.toBeInTheDocument();

    rerender(
      <TextField
        id="test-password"
        label="パスワード"
        value=""
        onChange={jest.fn()}
        error="パスワードを入力してください"
      />
    );

    expect(
      screen.getByText("パスワードを入力してください")
    ).toBeInTheDocument();
  });
});
