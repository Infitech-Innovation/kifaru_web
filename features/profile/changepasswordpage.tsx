"use client";

import { useMemo, useState } from "react";
import type { ResetPassInputs } from "@/types/auth.types";

type ChangePasswordForm = Pick<ResetPassInputs, "password" | "password_confirm"> & {
  current_password: string;
};

const INITIAL_FORM: ChangePasswordForm = {
  current_password: "",
  password: "",
  password_confirm: "",
};

function passwordStrength(password: string) {
  let score = 0;

  if (password.length >= 8) score += 1;
  if (/[A-Z]/.test(password)) score += 1;
  if (/[0-9]/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;

  if (score <= 1) return { label: "Weak", className: "w-1/4 bg-[var(--kifaru-danger)]" };
  if (score <= 3) return { label: "Good", className: "w-[70%] bg-[var(--kifaru-accent)]" };
  return { label: "Strong", className: "w-full bg-[var(--kifaru-nature)]" };
}

const inputClass = "w-full rounded-lg border border-black/10 bg-white/75 px-3.5 py-3 text-sm text-[var(--kifaru-primary)] outline-none placeholder:text-[var(--kifaru-body)] focus:border-[var(--kifaru-accent)]";

export default function ChangePasswordPage() {
  const [form, setForm] = useState<ChangePasswordForm>(INITIAL_FORM);
  const strength = useMemo(() => passwordStrength(form.password), [form.password]);
  const passwordsMatch = form.password.length > 0 && form.password === form.password_confirm;
  const canSubmit = form.current_password.length > 0 && form.password.length >= 8 && passwordsMatch;

  function updateField(field: keyof ChangePasswordForm, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  return (
    <main className="mx-auto max-w-[1040px] px-7 py-10 max-sm:px-4 max-sm:py-7">
      <section className="mb-6">
        <p className="mb-2 font-mono text-xs uppercase tracking-[0.12em] text-[var(--kifaru-accent)]">Security</p>
        <h1 className="m-0 font-serif text-4xl font-medium text-[var(--kifaru-primary)] max-sm:text-[28px]">Change password</h1>
        <p className="mt-2 max-w-xl text-sm text-[var(--kifaru-body)]">Update your account password for future Kifaru bookings and guest profile access.</p>
      </section>

      <section className="grid grid-cols-[minmax(0,1fr)_minmax(280px,0.55fr)] items-start gap-5 max-md:grid-cols-1">
        <form className="flex flex-col gap-4 rounded-lg border border-black/10 bg-white/70 p-6 shadow-sm">
          <div>
            <h2 className="mb-1.5 font-serif text-[22px] font-medium text-[var(--kifaru-primary)]">Password details</h2>
            <p className="mb-5 text-[12.5px] text-[var(--kifaru-body)]">Use a password that is unique to your Kifaru account.</p>
          </div>

          <label className="flex flex-col gap-2">
            <span className="font-mono text-[11.5px] uppercase tracking-[0.08em] text-[var(--kifaru-body)]">Current password</span>
            <input
              className={inputClass}
              type="password"
              autoComplete="current-password"
              value={form.current_password}
              onChange={(event) => updateField("current_password", event.target.value)}
            />
          </label>

          <label className="flex flex-col gap-2">
            <span className="font-mono text-[11.5px] uppercase tracking-[0.08em] text-[var(--kifaru-body)]">New password</span>
            <input
              className={inputClass}
              type="password"
              autoComplete="new-password"
              value={form.password}
              onChange={(event) => updateField("password", event.target.value)}
            />
          </label>

          <div className="flex items-center gap-2.5" aria-label={`Password strength ${strength.label}`}>
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-black/10">
              <div className={"h-full rounded-full " + strength.className} />
            </div>
            <span className="min-w-12 text-right font-mono text-[11.5px] text-[var(--kifaru-body)]">{strength.label}</span>
          </div>

          <label className="flex flex-col gap-2">
            <span className="font-mono text-[11.5px] uppercase tracking-[0.08em] text-[var(--kifaru-body)]">Confirm new password</span>
            <input
              className={inputClass}
              type="password"
              autoComplete="new-password"
              value={form.password_confirm}
              onChange={(event) => updateField("password_confirm", event.target.value)}
            />
          </label>
          <p className={"-mt-1.5 text-[12.5px] " + (passwordsMatch ? "text-[var(--kifaru-nature)]" : "text-[var(--kifaru-body)]")}>
            {form.password_confirm ? (passwordsMatch ? "Passwords match." : "Passwords do not match yet.") : "Confirm the new password before saving."}
          </p>

          <div className="flex flex-wrap justify-end gap-2.5 pt-1 max-sm:justify-stretch">
            <button className="rounded-lg border border-black/10 bg-transparent px-4 py-2.5 text-sm text-[var(--kifaru-body)] max-sm:w-full" type="button">Cancel</button>
            <button
              className="rounded-lg border-0 bg-[var(--kifaru-accent)] px-4 py-2.5 text-sm font-bold text-[#201404] disabled:cursor-not-allowed disabled:opacity-50 max-sm:w-full"
              type="submit"
              disabled={!canSubmit}
            >
              Update password
            </button>
          </div>
        </form>

        <aside className="rounded-lg border border-black/10 bg-white/70 p-6 shadow-sm">
          <h2 className="mb-1.5 font-serif text-[22px] font-medium text-[var(--kifaru-primary)]">Password rules</h2>
          <p className="mb-5 text-[12.5px] text-[var(--kifaru-body)]">A stronger password helps protect your bookings and receipts.</p>
          <ul className="m-0 flex list-none flex-col gap-3 p-0">
            {[
              "Use at least 8 characters.",
              "Mix uppercase letters, numbers, or symbols.",
              "Avoid reusing passwords from other accounts.",
              "Keep your login private, even from travel companions.",
            ].map((rule) => (
              <li className="flex items-start gap-2.5 font-mono text-[12.5px] text-[var(--kifaru-body)]" key={rule}>
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--kifaru-accent)]" />
                {rule}
              </li>
            ))}
          </ul>
          <p className="mt-5 border-t border-black/10 pt-5 text-[12.5px] leading-relaxed text-[var(--kifaru-body)]">
            After changing your password, you may be asked to sign in again on other devices.
          </p>
        </aside>
      </section>
    </main>
  );
}
