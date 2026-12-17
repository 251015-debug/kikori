import { NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { updateSession } from "@/lib/supabase/proxy";

jest.mock("next/server", () => ({
  NextResponse: {
    next: jest.fn(() => ({ kind: "next" })),
    redirect: jest.fn((url) => ({ kind: "redirect", url })),
  },
}));

jest.mock("@supabase/ssr", () => ({
  createServerClient: jest.fn(),
}));

describe("Supabase proxy 認証ガード", () => {
  const mockGetClaims = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    createServerClient.mockReturnValue({
      auth: { getClaims: mockGetClaims },
    });
  });

  function makeRequest(pathname) {
    return {
      cookies: {
        getAll: () => [],
        set: jest.fn(),
      },
      nextUrl: {
        pathname,
        clone: () => new URL(`http://localhost${pathname}`),
      },
    };
  }

  test("未ログインで /me にアクセスすると /login へリダイレクトする", async () => {
    mockGetClaims.mockResolvedValue({ data: { claims: null } });
    const request = makeRequest("/me");

    const response = await updateSession(request);

    expect(response.kind).toBe("redirect");
    expect(response.url.pathname).toBe("/login");
  });

  test("ログイン済みなら /me を通過させる", async () => {
    mockGetClaims.mockResolvedValue({
      data: { claims: { sub: "user-1" } },
    });

    const response = await updateSession(makeRequest("/me"));

    expect(response).toEqual({ kind: "next" });
    expect(NextResponse.next).toHaveBeenCalledTimes(1);
    expect(NextResponse.redirect).not.toHaveBeenCalled();
  });

  test("ログイン状態の確認には公開用キーだけをSupabaseクライアントへ渡す", async () => {
    mockGetClaims.mockResolvedValue({ data: { claims: null } });
    const publicUrl = "http://127.0.0.1:54321";
    const publishableKey = "test-publishable-key";
    process.env.NEXT_PUBLIC_SUPABASE_URL = publicUrl;
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = publishableKey;
    process.env.SUPABASE_SERVICE_ROLE_KEY = "server-only-test-secret";

    await updateSession(makeRequest("/login"));

    expect(createServerClient).toHaveBeenCalledWith(
      publicUrl,
      publishableKey,
      expect.any(Object)
    );
    expect(createServerClient).not.toHaveBeenCalledWith(
      expect.anything(),
      "server-only-test-secret",
      expect.anything()
    );
    delete process.env.SUPABASE_SERVICE_ROLE_KEY;
  });
});
