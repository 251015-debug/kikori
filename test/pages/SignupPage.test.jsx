import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import SignupPage from "@/app/signup/page";
import { createBrowserClient } from "@supabase/ssr";
import { useRouter } from "next/navigation";

jest.mock("@supabase/ssr", () => ({
  createBrowserClient: jest.fn(),
}));

jest.mock("next/navigation", () => ({
  useRouter: jest.fn(),
}));

describe("SignupPage", () => {
  const mockSignUp = jest.fn();
  const mockPush = jest.fn();
  const mockRefresh = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    process.env.NEXT_PUBLIC_SUPABASE_URL = "http://127.0.0.1:54321";
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = "test-publishable-key";
    createBrowserClient.mockReturnValue({
      auth: { signUp: mockSignUp },
    });
    useRouter.mockReturnValue({ push: mockPush, refresh: mockRefresh });
  });

  async function fillSignupForm(user, email = "new@example.com") {
    await user.type(screen.getByLabelText("表示名"), "きこり");
    await user.type(screen.getByLabelText("メールアドレス"), email);
    await user.type(screen.getByLabelText("パスワード"), "password123");
    await user.type(screen.getByLabelText("パスワード（確認）"), "password123");
  }

  test("登録成功時に表示名をAuthへ渡してトップへ移動する", async () => {
    const user = userEvent.setup();
    mockSignUp.mockResolvedValue({
      data: { user: { id: "user-1" }, session: { access_token: "token" } },
      error: null,
    });
    render(<SignupPage />);

    await fillSignupForm(user);
    await user.click(screen.getByRole("button", { name: "登録する" }));

    expect(mockSignUp).toHaveBeenCalledWith({
      email: "new@example.com",
      password: "password123",
      options: { data: { displayName: "きこり" } },
    });
    expect(mockPush).toHaveBeenCalledWith("/");
    expect(mockRefresh).toHaveBeenCalledTimes(1);
  });

  test("Authの登録エラー時はメッセージを表示して移動しない", async () => {
    const user = userEvent.setup();
    mockSignUp.mockResolvedValue({
      data: { user: null, session: null },
      error: new Error("already registered"),
    });
    render(<SignupPage />);

    await fillSignupForm(user, "existing@example.com");
    await user.click(screen.getByRole("button", { name: "登録する" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "登録できませんでした。もう一度お試しください"
    );
    expect(mockPush).not.toHaveBeenCalled();
  });

  test("登録結果にセッションがない場合はログイン案内を表示して移動しない", async () => {
    const user = userEvent.setup();
    mockSignUp.mockResolvedValue({
      data: { user: { id: "user-1" }, session: null },
      error: null,
    });
    render(<SignupPage />);

    await fillSignupForm(user);
    await user.click(screen.getByRole("button", { name: "登録する" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "ログイン状態を確認できませんでした。ログイン画面からログインしなおしてください。"
    );
    expect(mockPush).not.toHaveBeenCalled();
  });
});
