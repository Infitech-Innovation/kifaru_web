"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import type { LoginFormInputs } from "@/types/auth.types";
import { useLogin } from "@/hooks/useAuth";
import { useAuthStore } from "@/store/useAuthStore";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Eye, EyeOff } from "lucide-react";
import Link from "next/link";

const initialForm: LoginFormInputs = {
  email: "",
  password: "",
};

function UserLoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get("next") || "/profile/booking";
  const [form, setForm] = useState<LoginFormInputs>(initialForm);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const login = useLogin();

  function updateField(field: keyof LoginFormInputs, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
    setError("");
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    try {
      const response = await login.mutateAsync(form);
      const normalizedRole = response.role === "admin" ? "admin" : "guest";

      useAuthStore.getState().setAuthData(
        { ...response, role: normalizedRole },
        response.access_token,
        response.refresh_token,
      );

      router.replace(normalizedRole === "admin" ? "/admin" : next);
    } catch {
      setError("Unable to sign in with those details.");
      return;
    }
  }

  return (
    <main className="grid min-h-screen bg-[var(--kifaru-surface)] px-4 py-10 text-[var(--kifaru-primary)]">
      <section className="mx-auto grid w-full max-w-[1120px] grid-cols-[minmax(0,0.85fr)_minmax(520px,0.75fr)] items-center gap-10 max-md:grid-cols-1">
        <div>
          <div className="mb-6 flex items-center gap-3 bg-transparent text-[var(--kifaru-body)]">
            <Button onClick={() => router.back()}><ArrowLeft /> Home</Button>
          </div>
          <p className="mb-3 font-mono text-xs uppercase tracking-[0.12em] text-[var(--kifaru-accent)]">Kifaru guest access</p>
          <h1 className="m-0 font-serif text-5xl font-medium text-[var(--kifaru-primary)] max-sm:text-4xl">Sign in to your profile dashboard</h1>
          <p className="mt-4 max-w-xl text-sm leading-6 text-[var(--kifaru-body)]">
            Access your bookings, full payments, receipts, profile details, and account security settings.
          </p>
          {/* <div className="mt-8 grid max-w-xl grid-cols-3 gap-3 max-sm:grid-cols-1">
            {["Bookings", "Payments", "Profile"].map((item) => (
              <div className="rounded-lg border border-black/10 bg-white/70 p-4 shadow-sm" key={item}>
                <p className="m-0 text-sm font-bold text-[var(--kifaru-primary)]">{item}</p>
                <p className="mt-1 text-xs text-[var(--kifaru-body)]">Protected access</p>
              </div>
            ))}
          </div> */}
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
                placeholder="you@example.com"
              />
            </label>

            <label className="grid gap-2">
              <span className="font-mono text-[11.5px] uppercase tracking-[0.08em] text-[var(--kifaru-body)]">Password</span>
              <div className="relative">
                <input
                  className="w-full rounded-lg border border-black/10 bg-white px-4 py-3.5 pr-12 text-sm text-[var(--kifaru-primary)] outline-none placeholder:text-[var(--kifaru-body)] focus:border-[var(--kifaru-accent)]"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  value={form.password}
                  onChange={(event) => updateField("password", event.target.value)}
                  placeholder="Enter password"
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

            {error && (
              <p className="rounded-lg border border-[color:color-mix(in_srgb,var(--kifaru-danger)_30%,transparent)] bg-[color:color-mix(in_srgb,var(--kifaru-danger)_8%,transparent)] px-3 py-2 text-[12.5px] text-[var(--kifaru-danger)]">
                {error}
              </p>
            )}

            <button className="mt-1 rounded-lg border-0 bg-[var(--kifaru-primary)] px-4 py-3.5 text-sm font-bold text-white disabled:opacity-60" type="submit" disabled={login.isPending}>
              {login.isPending ? "Signing in..." : "Sign in"}
            </button>
          </div>

          {/* Navigation Trailing Parameter */}
          <div className="flex flex-col gap-2 text-xs sm:text-sm text-[#7a6658]">
            <div className="flex justify-end">
              <Link
                href="/forgot-password"
                className="font-medium text-[#3f342c] underline decoration-[#eadfd4] underline-offset-4 transition hover:text-[#8f6249] hover:decoration-[#8f6249]"
              >
                Forgot password?
              </Link>
            </div>
            <p className="text-center">
              Don&apos;t have an account?{" "}
              <Link
                href="/signup"
                className="font-bold text-[#3f342c] underline decoration-[#eadfd4] underline-offset-4 transition hover:text-[#8f6249] hover:decoration-[#8f6249]"
              >
                Create one here
              </Link>
            </p>
          </div>
        </form>
      </section>
    </main>
  );
}

export default function UserLogin() {
  return (
    <Suspense
      fallback={
        <main className="grid min-h-screen bg-[var(--kifaru-surface)] px-4 py-10 text-[var(--kifaru-primary)]">
          <section className="mx-auto grid w-full max-w-[1120px] grid-cols-[minmax(0,0.85fr)_minmax(520px,0.75fr)] items-center gap-10 max-md:grid-cols-1">
            <div className="text-sm text-[var(--kifaru-body)]">Loading sign in…</div>
          </section>
        </main>
      }
    >
      <UserLoginContent />
    </Suspense>
  );
}
