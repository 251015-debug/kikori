import AuthForm from "@/components/auth/AuthForm";

export default function SignupPage() {
  return (
    <main className="mx-auto max-w-3xl space-y-6 p-4">
      <AuthForm mode="signup" />
    </main>
  );
}
