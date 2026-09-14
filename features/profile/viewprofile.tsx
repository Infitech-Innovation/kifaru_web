"use client";

import { useEffect, useMemo, useState } from "react";
import { BOOKINGS } from "@/data/bookings";
import { useGetProfile } from "@/hooks/useAuth";
import { useAuthStore } from "@/store/useAuthStore";
import type { ResetPassInputs } from "@/types/auth.types";

type ProfileTab = "overview" | "password" | "edit";
type ChangePasswordForm = Pick<ResetPassInputs, "password" | "password_confirm"> & {
  current_password: string;
};

const panelClass = "rounded-lg border border-black/10 bg-white/70 p-6 shadow-sm";
const inputClass = "w-full rounded-lg border border-black/10 bg-white/75 px-3.5 py-3 text-sm text-[var(--kifaru-primary)] outline-none placeholder:text-[var(--kifaru-body)] focus:border-[var(--kifaru-accent)]";

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-GB", { day: "2-digit", month: "long", year: "numeric" });
}

function formatKES(amount: string | number) {
  return "KES " + Number(amount).toLocaleString("en-KE");
}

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

function ProfileRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-5 border-b border-black/10 py-3 last:border-b-0 last:pb-0 max-sm:flex-col max-sm:gap-1">
      <span className="w-36 shrink-0 font-mono text-[11.5px] uppercase tracking-[0.08em] text-[var(--kifaru-body)] max-sm:w-auto">{label}</span>
      <span className="text-right text-sm text-[var(--kifaru-primary)] max-sm:text-left">{children}</span>
    </div>
  );
}

function Field({ label, value, type = "text" }: { label: string; value: string; type?: string }) {
  return (
    <label className="flex flex-col gap-2">
      <span className="font-mono text-[11.5px] uppercase tracking-[0.08em] text-[var(--kifaru-body)]">{label}</span>
      <input className={inputClass} type={type} defaultValue={value} />
    </label>
  );
}

export default function ViewProfile() {
  const { data: backendProfile, isLoading } = useGetProfile();
  const persistedUser = useAuthStore((state) => state.user);
  const setUser = useAuthStore((state) => state.setUser);
  const [activeTab, setActiveTab] = useState<ProfileTab>("overview");
  const [passwordForm, setPasswordForm] = useState<ChangePasswordForm>({
    current_password: "",
    password: "",
    password_confirm: "",
  });

  const profile = backendProfile ?? persistedUser;

  useEffect(() => {
    if (backendProfile) {
      setUser(backendProfile);
    }
  }, [backendProfile, setUser]);

  const fullName = `${profile?.first_name ?? ""} ${profile?.last_name ?? ""}`.trim() || "Kifaru user";
  const completedBookings = BOOKINGS.filter((booking) => booking.status === "completed").length;
  const upcomingBookings = BOOKINGS.filter((booking) => booking.status === "confirmed" || booking.status === "pending").length;
  const lifetimeSpend = BOOKINGS
    .filter((booking) => booking.payment_status === "completed")
    .reduce((total, booking) => total + Number(booking.total_amount), 0);
  const lastBooking = BOOKINGS[0];
  const preferences = Object.entries(profile?.special_preferences ?? {});
  const strength = useMemo(() => passwordStrength(passwordForm.password), [passwordForm.password]);
  const passwordsMatch = passwordForm.password.length > 0 && passwordForm.password === passwordForm.password_confirm;
  const canSubmitPassword = passwordForm.current_password.length > 0 && passwordForm.password.length >= 8 && passwordsMatch;

  function updatePasswordField(field: keyof ChangePasswordForm, value: string) {
    setPasswordForm((current) => ({ ...current, [field]: value }));
  }

  const tabs: { key: ProfileTab; label: string }[] = [
    { key: "overview", label: "Overview" },
    { key: "password", label: "Change password" },
    { key: "edit", label: "Edit profile" },
  ];

  if (isLoading && !profile) {
    return (
      <main className="mx-auto max-w-[1040px] px-7 py-10 text-sm text-[var(--kifaru-body)] max-sm:px-4 max-sm:py-7">
        Loading profile…
      </main>
    );
  }

  if (!profile) {
    return (
      <main className="mx-auto max-w-[1040px] px-7 py-10 text-sm text-[var(--kifaru-body)] max-sm:px-4 max-sm:py-7">
        Unable to load your profile right now.
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-[1040px] px-7 py-10 max-sm:px-4 max-sm:py-7">
      <section className="mb-6">
        <p className="mb-2 font-mono text-xs uppercase tracking-[0.12em] text-[var(--kifaru-accent)]">Profile</p>
        <h1 className="m-0 font-serif text-4xl font-medium text-[var(--kifaru-primary)] max-sm:text-[28px]">My profile</h1>
        <p className="mt-2 text-sm text-[var(--kifaru-body)]">Manage your Kifaru guest details, contact information, and stay preferences.</p>
      </section>

      <div className="mb-6 flex flex-wrap gap-2 rounded-lg border border-black/10 bg-white/60 p-1.5">
        {tabs.map((tab) => (
          <button
            className={
              "rounded-md px-4 py-2.5 text-sm transition-colors " +
              (activeTab === tab.key
                ? "bg-[var(--kifaru-primary)] font-semibold text-white"
                : "text-[var(--kifaru-body)] hover:text-[var(--kifaru-primary)]")
            }
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            type="button"
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === "overview" && (
        <section className="grid grid-cols-[minmax(0,1.35fr)_minmax(300px,0.65fr)] items-start gap-5 max-md:grid-cols-1">
          <div className="flex flex-col gap-5">
            <article className={panelClass}>
              <div className="mb-5 flex items-start justify-between gap-4 border-b border-black/10 pb-5 max-sm:flex-col">
                <div className="flex items-center gap-3.5">
                  <div className="grid h-14 w-14 place-items-center rounded-full border border-[color:color-mix(in_srgb,var(--kifaru-accent)_30%,transparent)] bg-[var(--kifaru-chip)] text-xl font-extrabold text-[var(--kifaru-accent)]">
                    {profile.first_name?.[0] ?? "U"}{profile.last_name?.[0] ?? "U"}
                  </div>
                  <div>
                    <h2 className="m-0 font-serif text-[22px] font-medium text-[var(--kifaru-primary)]">{fullName}</h2>
                    <p className="mt-1 text-[12.5px] text-[var(--kifaru-body)]">{profile.country_of_residence ?? "Kenya"} guest since {formatDate(profile.date_joined ?? "")}</p>
                  </div>
                </div>
                <div className="flex flex-wrap justify-end gap-2 max-sm:justify-start">
                  {profile.is_verified && <span className="rounded-full border border-[color:color-mix(in_srgb,var(--kifaru-nature)_35%,transparent)] bg-[color:color-mix(in_srgb,var(--kifaru-nature)_10%,transparent)] px-2.5 py-1 font-mono text-[11.5px] text-[var(--kifaru-nature)]">Verified</span>}
                  {profile.is_returning_guest && <span className="rounded-full border border-black/10 bg-white/60 px-2.5 py-1 font-mono text-[11.5px] text-[var(--kifaru-body)]">Returning guest</span>}
                </div>
              </div>

              <div className="flex flex-col">
                <ProfileRow label="Email"><span className="text-[var(--kifaru-accent)]">{profile.email}</span></ProfileRow>
                <ProfileRow label="Phone">{profile.phone_number ?? "—"}</ProfileRow>
                <ProfileRow label="WhatsApp">{profile.whatsapp_number ?? "—"}</ProfileRow>
                <ProfileRow label="Language">{profile.preferred_language ?? "—"}</ProfileRow>
                <ProfileRow label="Last login">{profile.last_login ? formatDate(profile.last_login) : "—"}</ProfileRow>
              </div>
            </article>

            <section className="grid grid-cols-3 gap-3 max-md:grid-cols-1" aria-label="Guest summary">
              {[
                { value: upcomingBookings, label: "Upcoming bookings" },
                { value: completedBookings, label: "Completed stays" },
                { value: formatKES(lifetimeSpend), label: "Paid in full" },
              ].map((item) => (
                <div className="rounded-lg border border-black/10 bg-white/70 p-4 shadow-sm" key={item.label}>
                  <p className="m-0 text-[21px] font-extrabold text-[var(--kifaru-primary)]">{item.value}</p>
                  <p className="mt-1.5 text-xs text-[var(--kifaru-body)]">{item.label}</p>
                </div>
              ))}
            </section>

          </div>

          <aside className="flex flex-col gap-5">
            <article className={panelClass}>
              <p className="mb-2 font-mono text-xs uppercase tracking-[0.12em] text-[var(--kifaru-accent)]">Latest booking</p>
              <h2 className="m-0 font-serif text-xl font-medium text-[var(--kifaru-primary)]">{lastBooking.property_name}</h2>
              <p className="mt-1 text-[13px] text-[var(--kifaru-body)]">{lastBooking.property_location}</p>
              <div className="my-4 h-px bg-black/10" />
              <ProfileRow label="Stay dates">{formatDate(lastBooking.check_in)} - {formatDate(lastBooking.check_out)}</ProfileRow>
              <ProfileRow label="Guests">{lastBooking.number_of_guests}</ProfileRow>
              <ProfileRow label="Reference"><span className="font-mono">{lastBooking.booking_reference}</span></ProfileRow>
            </article>

            <article className={panelClass}>
              <p className="mb-2 font-mono text-xs uppercase tracking-[0.12em] text-[var(--kifaru-accent)]">Account status</p>
              <ProfileRow label="Profile">{profile.is_active ? "Active" : "Inactive"}</ProfileRow>
              <ProfileRow label="Role">{profile.role === "admin" ? "Admin" : "Guest"}</ProfileRow>
              <ProfileRow label="Concierge"><span className="text-[var(--kifaru-accent)]">{profile.role === "admin" ? "Admin support" : "Available"}</span></ProfileRow>
            </article>
          </aside>
        </section>
      )}

      {activeTab === "password" && (
        <section className="grid grid-cols-[minmax(0,1fr)_minmax(280px,0.55fr)] items-start gap-5 max-md:grid-cols-1">
          <form className="flex flex-col gap-4 rounded-lg border border-black/10 bg-white/70 p-6 shadow-sm">
            <div>
              <h2 className="mb-1.5 font-serif text-[22px] font-medium text-[var(--kifaru-primary)]">Password details</h2>
              <p className="mb-5 text-[12.5px] text-[var(--kifaru-body)]">Use a password that is unique to your Kifaru account.</p>
            </div>

            <label className="flex flex-col gap-2">
              <span className="font-mono text-[11.5px] uppercase tracking-[0.08em] text-[var(--kifaru-body)]">Current password</span>
              <input className={inputClass} type="password" autoComplete="current-password" value={passwordForm.current_password} onChange={(event) => updatePasswordField("current_password", event.target.value)} />
            </label>
            <label className="flex flex-col gap-2">
              <span className="font-mono text-[11.5px] uppercase tracking-[0.08em] text-[var(--kifaru-body)]">New password</span>
              <input className={inputClass} type="password" autoComplete="new-password" value={passwordForm.password} onChange={(event) => updatePasswordField("password", event.target.value)} />
            </label>
            <div className="flex items-center gap-2.5" aria-label={`Password strength ${strength.label}`}>
              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-black/10">
                <div className={"h-full rounded-full " + strength.className} />
              </div>
              <span className="min-w-12 text-right font-mono text-[11.5px] text-[var(--kifaru-body)]">{strength.label}</span>
            </div>
            <label className="flex flex-col gap-2">
              <span className="font-mono text-[11.5px] uppercase tracking-[0.08em] text-[var(--kifaru-body)]">Confirm new password</span>
              <input className={inputClass} type="password" autoComplete="new-password" value={passwordForm.password_confirm} onChange={(event) => updatePasswordField("password_confirm", event.target.value)} />
            </label>
            <p className={"-mt-1.5 text-[12.5px] " + (passwordsMatch ? "text-[var(--kifaru-nature)]" : "text-[var(--kifaru-body)]")}>
              {passwordForm.password_confirm ? (passwordsMatch ? "Passwords match." : "Passwords do not match yet.") : "Confirm the new password before saving."}
            </p>
            <div className="flex flex-wrap justify-end gap-2.5 pt-1 max-sm:justify-stretch">
              <button className="rounded-lg border border-black/10 bg-transparent px-4 py-2.5 text-sm text-[var(--kifaru-body)] max-sm:w-full" type="button">Cancel</button>
              <button className="rounded-lg border-0 bg-[var(--kifaru-accent)] px-4 py-2.5 text-sm font-bold text-[#201404] disabled:cursor-not-allowed disabled:opacity-50 max-sm:w-full" type="submit" disabled={!canSubmitPassword}>Update password</button>
            </div>
          </form>

          <aside className={panelClass}>
            <h2 className="mb-1.5 font-serif text-[22px] font-medium text-[var(--kifaru-primary)]">Password rules</h2>
            <p className="mb-5 text-[12.5px] text-[var(--kifaru-body)]">A stronger password helps protect your bookings and receipts.</p>
            <ul className="m-0 flex list-none flex-col gap-3 p-0">
              {["Use at least 8 characters.", "Mix uppercase letters, numbers, or symbols.", "Avoid reusing passwords from other accounts.", "Keep your login private, even from travel companions."].map((rule) => (
                <li className="flex items-start gap-2.5 font-mono text-[12.5px] text-[var(--kifaru-body)]" key={rule}>
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--kifaru-accent)]" />
                  {rule}
                </li>
              ))}
            </ul>
          </aside>
        </section>
      )}

      {activeTab === "edit" && (
        <section className="grid grid-cols-[minmax(0,1fr)_minmax(280px,0.55fr)] items-start gap-5 max-md:grid-cols-1">
          <form className="grid gap-4 rounded-lg border border-black/10 bg-white/70 p-6 shadow-sm">
            <div>
              <h2 className="mb-1.5 font-serif text-[22px] font-medium text-[var(--kifaru-primary)]">Edit profile</h2>
              <p className="mb-5 text-[12.5px] text-[var(--kifaru-body)]">Update the details Kifaru uses for bookings and guest support.</p>
            </div>
            <div className="grid grid-cols-2 gap-4 max-sm:grid-cols-1">
              <Field label="First name" value={profile.first_name} />
              <Field label="Last name" value={profile.last_name} />
            </div>
            <Field label="Email" value={profile.email} type="email" />
            <div className="grid grid-cols-2 gap-4 max-sm:grid-cols-1">
              <Field label="Phone" value={profile.phone_number ?? ""} />
              <Field label="WhatsApp" value={profile.whatsapp_number ?? ""} />
            </div>
            <div className="grid grid-cols-2 gap-4 max-sm:grid-cols-1">
              <Field label="Country" value={profile.country_of_residence ?? ""} />
              <Field label="Preferred language" value={profile.preferred_language ?? ""} />
            </div>
            <label className="flex flex-col gap-2">
              <span className="font-mono text-[11.5px] uppercase tracking-[0.08em] text-[var(--kifaru-body)]">Stay preferences</span>
              <textarea className={`${inputClass} min-h-28 resize-y`} defaultValue={preferences.map(([key, value]) => `${key}: ${String(value)}`).join("\n")} />
            </label>
            <div className="flex flex-wrap justify-end gap-2.5 pt-1 max-sm:justify-stretch">
              <button className="rounded-lg border border-black/10 bg-transparent px-4 py-2.5 text-sm text-[var(--kifaru-body)] max-sm:w-full" type="button">Cancel</button>
              <button className="rounded-lg border-0 bg-[var(--kifaru-accent)] px-4 py-2.5 text-sm font-bold text-[#201404] max-sm:w-full" type="submit">Save profile</button>
            </div>
          </form>

          <aside className={panelClass}>
            <p className="mb-2 font-mono text-xs uppercase tracking-[0.12em] text-[var(--kifaru-accent)]">Profile quality</p>
            <h2 className="mb-2 font-serif text-[22px] font-medium text-[var(--kifaru-primary)]">Keep details current</h2>
            <p className="text-[12.5px] leading-relaxed text-[var(--kifaru-body)]">Accurate contact details help Kifaru send booking confirmations, check-in notes, and concierge updates to the right place.</p>
          </aside>
        </section>
      )}
    </main>
  );
}
