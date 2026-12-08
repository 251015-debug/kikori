import AuthForm from "@/components/auth/AuthForm";

export default function SignupPage() {
  return (
    <main className="mx-auto w-full max-w-3xl space-y-6 px-4 py-10 sm:px-6">
      <AuthForm mode="signup" />
    </main>
  );
}
