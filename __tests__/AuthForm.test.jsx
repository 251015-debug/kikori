import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import AuthForm from "@/components/auth/AuthForm";

describe("AuthForm", () => {
  describe("ログインモード", () => {
    test("正しい入力で送信するとonSubmitがemailとpasswordで呼ばれること", async () => {
      const handleSubmit = jest.fn();
      const user = userEvent.setup();

      render(<AuthForm mode="login" onSubmit={handleSubmit} />);

      await user.type(
        screen.getByLabelText("メールアドレス"),
        "user@example.com"
      );
      await user.type(screen.getByLabelText("パスワード"), "password123");
      await user.click(screen.getByRole("button", { name: "ログイン" }));

      expect(handleSubmit).toHaveBeenCalledTimes(1);
      expect(handleSubmit).toHaveBeenCalledWith({
        email: "user@example.com",
        password: "password123",
      });
    });

    test("未入力で送信するとエラーが表示されonSubmitが呼ばれないこと", async () => {
      const handleSubmit = jest.fn();
      const user = userEvent.setup();

      render(<AuthForm mode="login" onSubmit={handleSubmit} />);

      await user.click(screen.getByRole("button", { name: "ログイン" }));

      expect(
        screen.getByText("メールアドレスを入力してください")
      ).toBeInTheDocument();
      expect(
        screen.getByText("パスワードを入力してください")
      ).toBeInTheDocument();
      expect(handleSubmit).not.toHaveBeenCalled();
    });
  });

  describe("新規登録モード", () => {
    test("正しい入力（表示名12文字・パスワード8文字の境界値）で送信するとonSubmitが呼ばれること", async () => {
      const handleSubmit = jest.fn();
      const user = userEvent.setup();

      render(<AuthForm mode="signup" onSubmit={handleSubmit} />);

      await user.type(screen.getByLabelText("表示名"), "123456789012");
      await user.type(
        screen.getByLabelText("メールアドレス"),
        "new@example.com"
      );
      await user.type(screen.getByLabelText("パスワード"), "pass1234");
      await user.type(screen.getByLabelText("パスワード（確認）"), "pass1234");
      await user.click(screen.getByRole("button", { name: "登録する" }));

      expect(handleSubmit).toHaveBeenCalledTimes(1);
      expect(handleSubmit).toHaveBeenCalledWith({
        displayName: "123456789012",
        email: "new@example.com",
        password: "pass1234",
      });
    });

    test("入力ルール違反のとき各エラーが表示されonSubmitが呼ばれないこと", async () => {
      const handleSubmit = jest.fn();
      const user = userEvent.setup();

      render(<AuthForm mode="signup" onSubmit={handleSubmit} />);

      await user.type(screen.getByLabelText("表示名"), "1234567890123");
      await user.type(screen.getByLabelText("メールアドレス"), "invalid-email");
      await user.type(screen.getByLabelText("パスワード"), "1234567");
      await user.type(screen.getByLabelText("パスワード（確認）"), "different");
      await user.click(screen.getByRole("button", { name: "登録する" }));

      expect(
        screen.getByText("表示名は1〜12文字で入力してください")
      ).toBeInTheDocument();
      expect(
        screen.getByText("メールアドレスの形式が正しくありません")
      ).toBeInTheDocument();
      expect(
        screen.getByText("パスワードは8文字以上にしてください")
      ).toBeInTheDocument();
      expect(
        screen.getByText("パスワードが一致しません")
      ).toBeInTheDocument();
      expect(handleSubmit).not.toHaveBeenCalled();
    });
  });

  describe("共通の状態表示", () => {
    test("serverErrorが渡されたときアラートが表示されること", () => {
      render(
        <AuthForm
          mode="login"
          serverError="メールアドレスかパスワードが違います"
        />
      );

      expect(screen.getByRole("alert")).toHaveTextContent(
        "メールアドレスかパスワードが違います"
      );
    });

    test("isSubmittingがtrueのときボタンが無効になり送信中の文言になること", () => {
      const { rerender } = render(
        <AuthForm mode="login" isSubmitting={true} />
      );

      const loginButton = screen.getByRole("button", { name: "ログイン中…" });
      expect(loginButton).toBeDisabled();

      rerender(<AuthForm mode="signup" isSubmitting={true} />);
      const signupButton = screen.getByRole("button", { name: "登録中…" });
      expect(signupButton).toBeDisabled();
    });
  });
});
