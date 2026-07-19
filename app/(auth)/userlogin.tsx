"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { AUTH_STORAGE_KEY, DEMO_LOGIN } from "@/data/auth";
import { PROFILE } from "@/data/profile";
import type { LoginFormInputs } from "@/types/auth";

const initialForm: LoginFormInputs = {
  email: "",
  password: "",
};

export default function UserLogin() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get("next") || "/profile/booking";
  const [form, setForm] = useState<LoginFormInputs>(initialForm);
  const [error, setError] = useState("");

  function updateField(field: keyof LoginFormInputs, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
    setError("");
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (form.email.trim().toLowerCase() !== DEMO_LOGIN.email || form.password !== DEMO_LOGIN.password) {
      setError("Use the Kifaru guest email and password to continue.");
      return;
    }

    window.localStorage.setItem(
      AUTH_STORAGE_KEY,
      JSON.stringify({
        user_id: PROFILE.id,
        email: PROFILE.email,
        signed_in_at: new Date().toISOString(),
      }),
    );
    router.replace(next);
  }

  return (
    <main className="grid min-h-screen bg-[var(--kifaru-surface)] px-4 py-10 text-[var(--kifaru-primary)]">
      <section className="mx-auto grid w-full max-w-[1120px] grid-cols-[minmax(0,0.85fr)_minmax(520px,0.75fr)] items-center gap-10 max-md:grid-cols-1">
        <div>
          <p className="mb-3 font-mono text-xs uppercase tracking-[0.12em] text-[var(--kifaru-accent)]">Kifaru guest access</p>
          <h1 className="m-0 font-serif text-5xl font-medium text-[var(--kifaru-primary)] max-sm:text-4xl">Sign in to your profile dashboard</h1>
          <p className="mt-4 max-w-xl text-sm leading-6 text-[var(--kifaru-body)]">
            Access your bookings, full payments, receipts, profile details, and account security settings.
          </p>
          <div className="mt-8 grid max-w-xl grid-cols-3 gap-3 max-sm:grid-cols-1">
            {["Bookings", "Payments", "Profile"].map((item) => (
              <div className="rounded-lg border border-black/10 bg-white/70 p-4 shadow-sm" key={item}>
                <p className="m-0 text-sm font-bold text-[var(--kifaru-primary)]">{item}</p>
                <p className="mt-1 text-xs text-[var(--kifaru-body)]">Protected access</p>
              </div>
            ))}
          </div>
        </div>

        <form className="flex min-h-[540px] w-full max-w-[620px] flex-col justify-between justify-self-end rounded-lg border border-black/10 bg-white/80 p-10 shadow-sm max-md:mx-auto max-md:justify-self-stretch max-sm:min-h-0 max-sm:p-6" onSubmit={handleSubmit}>
          <div>
            <h2 className="mb-2 font-serif text-3xl font-medium text-[var(--kifaru-primary)]">Login</h2>
            <p className="mb-8 max-w-[420px] text-sm leading-6 text-[var(--kifaru-body)]">Use your Kifaru guest account details to open your protected dashboard.</p>
          </div>

          <div className="grid gap-6">
            <label className="grid gap-2">
              <span className="font-mono text-[11.5px] uppercase tracking-[0.08em] text-[var(--kifaru-body)]">Email</span>
              <input
                className="w-full rounded-lg border border-black/10 bg-white px-4 py-3.5 text-sm text-[var(--kifaru-primary)] outline-none placeholder:text-[var(--kifaru-body)] focus:border-[var(--kifaru-accent)]"
                type="email"
                autoComplete="email"
                value={form.email}
                onChange={(event) => updateField("email", event.target.value)}
                placeholder={DEMO_LOGIN.email}
              />
            </label>

            <label className="grid gap-2">
              <span className="font-mono text-[11.5px] uppercase tracking-[0.08em] text-[var(--kifaru-body)]">Password</span>
              <input
                className="w-full rounded-lg border border-black/10 bg-white px-4 py-3.5 text-sm text-[var(--kifaru-primary)] outline-none placeholder:text-[var(--kifaru-body)] focus:border-[var(--kifaru-accent)]"
                type="password"
                autoComplete="current-password"
                value={form.password}
                onChange={(event) => updateField("password", event.target.value)}
                placeholder="Enter password"
              />
            </label>

            {error && (
              <p className="rounded-lg border border-[color:color-mix(in_srgb,var(--kifaru-danger)_30%,transparent)] bg-[color:color-mix(in_srgb,var(--kifaru-danger)_8%,transparent)] px-3 py-2 text-[12.5px] text-[var(--kifaru-danger)]">
                {error}
              </p>
            )}

            <button className="mt-1 rounded-lg border-0 bg-[var(--kifaru-primary)] px-4 py-3.5 text-sm font-bold text-white" type="submit">
              Sign in
            </button>
          </div>

          <p className="mt-6 break-words rounded-lg border border-black/10 bg-[var(--kifaru-surface)] px-4 py-3 text-[12px] leading-5 text-[var(--kifaru-body)]">
            Demo login: {DEMO_LOGIN.email} / {DEMO_LOGIN.password}
          </p>
        </form>
      </section>
    </main>
  );
}
