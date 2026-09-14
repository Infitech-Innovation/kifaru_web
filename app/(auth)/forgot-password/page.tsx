"use client";

import Link from "next/link";
import { useState } from "react";
import { useForgetPassword } from "@/hooks/useAuth";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const forgetPassword = useForgetPassword();

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setError("");

    try {
      const response = await forgetPassword.mutateAsync({ email });
      setMessage(
        response?.message ||
          "If an account exists for this email, a password reset link has been sent.",
      );
      setEmail("");
    } catch {
      setError("Unable to send a reset link right now. Please try again.");
    }
  }

  return (
    <main className="grid min-h-screen bg-[var(--kifaru-surface)] px-4 py-10 text-[var(--kifaru-primary)]">
      <section className="mx-auto w-full max-w-[560px] rounded-xl border border-black/10 bg-white/80 p-8 shadow-sm max-sm:p-6">
        <div className="mb-6">
          <p className="mb-2 font-mono text-xs uppercase tracking-[0.12em] text-[var(--kifaru-accent)]">Account recovery</p>
          <h1 className="m-0 font-serif text-4xl font-medium text-[var(--kifaru-primary)] max-sm:text-[2rem]">Forgot your password?</h1>
          <p className="mt-3 text-sm leading-6 text-[var(--kifaru-body)]">
            Enter the email used for your Kifaru account and we&apos;ll send a reset link.
          </p>
        </div>

        <form className="grid gap-5" onSubmit={handleSubmit}>
          <label className="grid gap-2">
            <span className="font-mono text-[11.5px] uppercase tracking-[0.08em] text-[var(--kifaru-body)]">Email</span>
            <input
              className="w-full rounded-lg border border-black/10 bg-white px-4 py-3.5 text-sm text-[var(--kifaru-primary)] outline-none placeholder:text-[var(--kifaru-body)] focus:border-[var(--kifaru-accent)]"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              required
            />
          </label>

          {error && (
            <p className="rounded-lg border border-[color:color-mix(in_srgb,var(--kifaru-danger)_30%,transparent)] bg-[color:color-mix(in_srgb,var(--kifaru-danger)_8%,transparent)] px-3 py-2 text-[12.5px] text-[var(--kifaru-danger)]">
              {error}
            </p>
          )}

          {message && (
            <p className="rounded-lg border border-[color:color-mix(in_srgb,var(--kifaru-nature)_35%,transparent)] bg-[color:color-mix(in_srgb,var(--kifaru-nature)_10%,transparent)] px-3 py-2 text-[12.5px] text-[var(--kifaru-primary)]">
              {message}
            </p>
          )}

          <button
            className="mt-1 rounded-lg border-0 bg-[var(--kifaru-primary)] px-4 py-3.5 text-sm font-bold text-white disabled:opacity-60"
            type="submit"
            disabled={forgetPassword.isPending || !email}
          >
            {forgetPassword.isPending ? "Sending link..." : "Send reset link"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-[#7a6658]">
          Remembered your password?{" "}
          <Link
            href="/login"
            className="font-bold text-[#3f342c] underline decoration-[#eadfd4] underline-offset-4 transition hover:text-[#8f6249] hover:decoration-[#8f6249]"
          >
            Sign in
          </Link>
        </p>
      </section>
    </main>
  );
}
