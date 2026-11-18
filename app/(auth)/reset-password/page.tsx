"use client";

import { LoadingSkeleton } from "@/components/ui/loading-skeleton";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import { Suspense, useMemo, useState } from "react";
import { useResetPassword } from "@/hooks/useAuth";

function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const uidb64 = searchParams.get("uidb64") || "";
  const token = searchParams.get("token") || "";
  const [form, setForm] = useState({ password: "", password_confirm: "" });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const resetPassword = useResetPassword();

  const passwordsMatch = form.password.length > 0 && form.password === form.password_confirm;
  const canSubmit = form.password.length >= 8 && passwordsMatch && !!uidb64 && !!token;

  const strength = useMemo(() => {
    let score = 0;
    if (form.password.length >= 8) score += 1;
    if (/[A-Z]/.test(form.password)) score += 1;
    if (/[0-9]/.test(form.password)) score += 1;
    if (/[^A-Za-z0-9]/.test(form.password)) score += 1;

    if (score <= 1) return { label: "Weak", className: "w-1/4 bg-[var(--kifaru-danger)]" };
    if (score <= 3) return { label: "Good", className: "w-[70%] bg-[var(--kifaru-accent)]" };
    return { label: "Strong", className: "w-full bg-[var(--kifaru-nature)]" };
  }, [form.password]);

  function updateField(field: "password" | "password_confirm", value: string) {
    setForm((current) => ({ ...current, [field]: value }));
    setError("");
    setSuccess("");
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!uidb64 || !token) {
      setError("This reset link is invalid or incomplete.");
      return;
    }

    try {
      await resetPassword.mutateAsync({
        uidb64,
        token,
        password: form.password,
        password_confirm: form.password_confirm,
      });
      setSuccess("Your password has been reset successfully. You can now sign in.");
      setForm({ password: "", password_confirm: "" });
    } catch {
      setError("Unable to reset your password. Please request a new reset link.");
    }
  }

  return (
    <main className="grid min-h-screen bg-[var(--kifaru-surface)] px-4 py-10 text-[var(--kifaru-primary)]">
      <section className="mx-auto w-full max-w-[560px] rounded-xl border border-black/10 bg-white/80 p-8 shadow-sm max-sm:p-6">
        <div className="mb-6">
          <p className="mb-2 font-mono text-xs uppercase tracking-[0.12em] text-[var(--kifaru-accent)]">Account recovery</p>
          <h1 className="m-0 font-serif text-4xl font-medium text-[var(--kifaru-primary)] max-sm:text-[2rem]">Set a new password</h1>
          <p className="mt-3 text-sm leading-6 text-[var(--kifaru-body)]">
            Choose a strong password for your Kifaru account.
          </p>
        </div>

        <form className="grid gap-5" onSubmit={handleSubmit}>
          <label className="grid gap-2">
            <span className="font-mono text-[11.5px] uppercase tracking-[0.08em] text-[var(--kifaru-body)]">New password</span>
            <div className="relative">
              <input
                className="w-full rounded-lg border border-black/10 bg-white px-4 py-3.5 pr-12 text-sm text-[var(--kifaru-primary)] outline-none placeholder:text-[var(--kifaru-body)] focus:border-[var(--kifaru-accent)]"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                value={form.password}
                onChange={(event) => updateField("password", event.target.value)}
                placeholder="Enter new password"
                required
              />
              <button
                type="button"
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-2 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-md text-[var(--kifaru-body)] transition-colors hover:bg-[var(--kifaru-surface)] hover:text-[var(--kifaru-primary)]"
                onClick={() => setShowPassword((current) => !current)}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </label>

          <div className="flex items-center gap-2.5" aria-label={`Password strength ${strength.label}`}>
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-black/10">
              <div className={"h-full rounded-full " + strength.className} />
            </div>
            <span className="min-w-12 text-right font-mono text-[11.5px] text-[var(--kifaru-body)]">{strength.label}</span>
          </div>

          <label className="grid gap-2">
            <span className="font-mono text-[11.5px] uppercase tracking-[0.08em] text-[var(--kifaru-body)]">Confirm password</span>
            <div className="relative">
              <input
                className="w-full rounded-lg border border-black/10 bg-white px-4 py-3.5 pr-12 text-sm text-[var(--kifaru-primary)] outline-none placeholder:text-[var(--kifaru-body)] focus:border-[var(--kifaru-accent)]"
                type={showConfirmPassword ? "text" : "password"}
                autoComplete="new-password"
                value={form.password_confirm}
                onChange={(event) => updateField("password_confirm", event.target.value)}
                placeholder="Confirm new password"
                required
              />
              <button
                type="button"
                aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"}
                className="absolute right-2 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-md text-[var(--kifaru-body)] transition-colors hover:bg-[var(--kifaru-surface)] hover:text-[var(--kifaru-primary)]"
                onClick={() => setShowConfirmPassword((current) => !current)}
              >
                {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </label>

          <p className={"text-[12.5px] " + (form.password_confirm ? (passwordsMatch ? "text-[var(--kifaru-nature)]" : "text-[var(--kifaru-danger)]") : "text-[var(--kifaru-body)]")}>
            {form.password_confirm
              ? passwordsMatch
                ? "Passwords match."
                : "Passwords do not match yet."
              : "Enter the password again to confirm."}
          </p>

          {error && (
            <p className="rounded-lg border border-[color:color-mix(in_srgb,var(--kifaru-danger)_30%,transparent)] bg-[color:color-mix(in_srgb,var(--kifaru-danger)_8%,transparent)] px-3 py-2 text-[12.5px] text-[var(--kifaru-danger)]">
              {error}
            </p>
          )}

          {success && (
            <p className="rounded-lg border border-[color:color-mix(in_srgb,var(--kifaru-nature)_35%,transparent)] bg-[color:color-mix(in_srgb,var(--kifaru-nature)_10%,transparent)] px-3 py-2 text-[12.5px] text-[var(--kifaru-primary)]">
              {success}
            </p>
          )}

          <button
            className="mt-1 rounded-lg border-0 bg-[var(--kifaru-primary)] px-4 py-3.5 text-sm font-bold text-white disabled:opacity-60"
            type="submit"
            disabled={resetPassword.isPending || !canSubmit}
          >
            {resetPassword.isPending ? "Resetting..." : "Reset password"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-[#7a6658]">
          Need a new link?{" "}
          <Link
            href="/forgot-password"
            className="font-bold text-[#3f342c] underline decoration-[#eadfd4] underline-offset-4 transition hover:text-[#8f6249] hover:decoration-[#8f6249]"
          >
            Request another
          </Link>
        </p>
      </section>
    </main>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <main className="grid min-h-screen bg-[var(--kifaru-surface)] px-4 py-10 text-[var(--kifaru-primary)]">
          <section className="mx-auto w-full max-w-[560px] rounded-xl border border-black/10 bg-white/80 p-8 shadow-sm max-sm:p-6">
            <LoadingSkeleton label="Loading reset form" variant="form" />
          </section>
        </main>
      }
    >
      <ResetPasswordForm />
    </Suspense>
  );
}
