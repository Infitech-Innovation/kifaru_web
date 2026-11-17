"use client";

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { AlertCircle, CheckCircle2, Loader2, Mail, ShieldCheck } from "lucide-react";
import { useForgetPassword, useGetProfile, useUpdateProfile } from "@/hooks/useAuth";
import { useProfileBookings } from "@/hooks/useProfileBookings";
import { useAuthStore } from "@/store/useAuthStore";
import { STATUS_META } from "@/data/bookings";
import { buildProfileUpdate, profileError, summarizeProfileBookings } from "./profile-data";
import "./profile.css";

type ProfileTab = "overview" | "security" | "edit";
const panelClass = "rounded-xl border border-black/10 bg-white p-5 shadow-sm";
const buttonClass = "inline-flex min-h-9 items-center justify-center gap-2 rounded-lg bg-[var(--kifaru-primary)] px-4 py-2 text-[13px] font-medium text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50";

function formatDate(value?: string | null) {
  if (!value || !Number.isFinite(Date.parse(value))) return "Not available";
  return new Date(value).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}

function ProfileRow({ label, children }: { label: string; children: ReactNode }) {
  return <div className="flex flex-wrap justify-between gap-x-5 gap-y-1 border-b border-black/10 py-3 last:border-b-0 last:pb-0">
    <span className="text-xs text-[var(--kifaru-body)]">{label}</span>
    <span className="min-w-0 break-words text-right text-[13px] font-medium">{children || "Not provided"}</span>
  </div>;
}

function Field({ label, name, value, type = "text", required = false }: { label: string; name: string; value?: string; type?: string; required?: boolean }) {
  return <label className="flex min-w-0 flex-col gap-1.5 text-xs font-medium">
    {label}<input name={name} type={type} required={required} defaultValue={value ?? ""} className="h-10 w-full rounded-lg border border-black/15 bg-white px-3 text-[13px] outline-none focus:border-[var(--kifaru-accent)] focus:ring-1 focus:ring-[var(--kifaru-accent)]" />
  </label>;
}

function Feedback({ error, children }: { error?: boolean; children: ReactNode }) {
  const Icon = error ? AlertCircle : CheckCircle2;
  return <div role={error ? "alert" : "status"} className={`flex items-start gap-2 rounded-lg p-3 text-xs leading-5 ${error ? "bg-red-50 text-red-800" : "bg-emerald-50 text-emerald-800"}`}><Icon size={16} className="mt-0.5 shrink-0" aria-hidden="true" /><p>{children}</p></div>;
}

export default function ViewProfile({ context = "guest", initialTab = "overview" }: { context?: "admin" | "guest"; initialTab?: ProfileTab }) {
  const profileQuery = useGetProfile();
  const profile = profileQuery.data;
  const update = useUpdateProfile();
  const resetPassword = useForgetPassword();
  const bookingsQuery = useProfileBookings(profile?.id, context !== "admin");
  const [activeTab, setActiveTab] = useState<ProfileTab>(initialTab);
  const [saveError, setSaveError] = useState<string>();
  const [saved, setSaved] = useState(false);
  const saving = useRef(false);
  const requestingReset = useRef(false);
  const setUser = useAuthStore((state) => state.setUser);

  useEffect(() => { if (profile) setUser(profile); }, [profile, setUser]);

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!profile || update.isPending || saving.current) return;
    saving.current = true;
    setSaveError(undefined);
    setSaved(false);
    try {
      const payload = buildProfileUpdate(new FormData(event.currentTarget), profile.special_preferences);
      await update.mutateAsync(payload);
      setSaved(true);
      setActiveTab("overview");
    } catch (error) {
      setSaveError(profileError(error, "We couldn't save your profile. Please try again."));
    } finally { saving.current = false; }
  }

  async function sendResetEmail() {
    if (!profile?.email || resetPassword.isPending || requestingReset.current) return;
    requestingReset.current = true;
    try { await resetPassword.mutateAsync({ email: profile.email }); }
    catch { /* Show the mutation error below. */ }
    finally { requestingReset.current = false; }
  }

  if (profileQuery.isPending) return <section className="account-profile mx-auto max-w-[1040px] p-5" role="status">Loading your profile...</section>;
  if (profileQuery.isError || !profile) return <section className="account-profile mx-auto max-w-[1040px] space-y-4 p-5">
    <h1>My profile</h1><Feedback error>Unable to load your live profile. Please try again.</Feedback>
    <button type="button" className={buttonClass} onClick={() => void profileQuery.refetch()} disabled={profileQuery.isFetching}>Retry profile</button>
  </section>;

  const fullName = `${profile.first_name ?? ""} ${profile.last_name ?? ""}`.trim() || profile.email;
  const role = profile.role?.replaceAll("_", " ") || "Not available";
  const summary = summarizeProfileBookings(bookingsQuery.data ?? []);
  const latest = summary.latest;
  const tabs = [{ key: "overview", label: "Overview" }, { key: "edit", label: "Edit profile" }, { key: "security", label: "Security" }] as const;

  return <section className={`account-profile mx-auto w-full max-w-[1040px] space-y-5 ${context === "admin" ? "pb-8" : "px-4 py-8 sm:px-7"}`}>
    <header>
      <p className="mb-1 text-xs font-medium text-[var(--kifaru-accent)]">{context === "admin" ? "Account settings" : "Your account"}</p>
      <h1>My profile</h1>
      <p className="mt-2 text-[13px] text-[var(--kifaru-body)]">Manage your account details, contact information, and security.</p>
    </header>
    <div role="tablist" aria-label="Profile sections" className="flex flex-wrap gap-1 rounded-xl border border-black/10 bg-white p-1.5">
      {tabs.map((tab) => <button key={tab.key} type="button" role="tab" id={`profile-tab-${tab.key}`} aria-controls="profile-panel" aria-selected={activeTab === tab.key} disabled={update.isPending} onClick={() => { setActiveTab(tab.key); setSaveError(undefined); }} className={`rounded-lg px-4 py-2 text-[13px] transition ${activeTab === tab.key ? "bg-[var(--kifaru-primary)] font-medium text-white" : "text-[var(--kifaru-body)] hover:bg-[var(--kifaru-background)]"}`}>{tab.label}</button>)}
    </div>
    {saved && <Feedback>Your profile has been updated.</Feedback>}
    <div id="profile-panel" role="tabpanel" aria-labelledby={`profile-tab-${activeTab}`}>
      {activeTab === "overview" && <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <div className="space-y-5">
          <article className={panelClass}>
            <div className="mb-2 flex flex-wrap items-center gap-3 border-b border-black/10 pb-4">
              <span className="grid size-12 shrink-0 place-items-center rounded-full bg-[var(--kifaru-chip)] text-lg font-semibold text-[var(--kifaru-accent)]">{profile.first_name?.[0]}{profile.last_name?.[0]}</span>
              <div className="min-w-0 flex-1"><h2 className="break-words">{fullName}</h2><p className="mt-1 text-xs capitalize text-[var(--kifaru-body)]">{role}</p></div>
              {profile.is_verified && <span className="flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] text-emerald-700"><ShieldCheck size={13} aria-hidden="true" />Verified</span>}
            </div>
            <ProfileRow label="Email">{profile.email}</ProfileRow>
            <ProfileRow label="Phone">{profile.phone_number}</ProfileRow>
            <ProfileRow label="WhatsApp">{profile.whatsapp_number}</ProfileRow>
            <ProfileRow label="Country">{profile.country_of_residence}</ProfileRow>
            <ProfileRow label="Language">{profile.preferred_language}</ProfileRow>
          </article>
          {context !== "admin" && <section aria-label="Booking summary" className={panelClass}>
            <h2 className="mb-4">Your bookings</h2>
            {bookingsQuery.isPending ? <p role="status" className="text-xs">Loading bookings...</p> : bookingsQuery.isError ? <div className="space-y-3"><Feedback error>Unable to load your bookings.</Feedback><button type="button" onClick={() => void bookingsQuery.refetch()} className="text-xs underline">Retry bookings</button></div> : <div className="grid grid-cols-3 gap-3">{[{ label: "Total bookings", value: summary.total }, { label: "Pending / confirmed", value: summary.upcoming }, { label: "Completed stays", value: summary.completed }].map((item) => <div key={item.label}><p className="text-xl font-semibold">{item.value}</p><p className="mt-1 text-xs text-[var(--kifaru-body)]">{item.label}</p></div>)}</div>}
          </section>}
        </div>
        <aside className="space-y-5">
          <article className={panelClass}><h2 className="mb-2">Account details</h2>
            <ProfileRow label="Role"><span className="capitalize">{role}</span></ProfileRow>
            <ProfileRow label="Status">{profile.is_active === undefined ? "Not available" : profile.is_active ? "Active" : "Inactive"}</ProfileRow>
            <ProfileRow label="Member since">{formatDate(profile.date_joined)}</ProfileRow>
            <ProfileRow label="Last login">{formatDate(profile.last_login)}</ProfileRow>
            {context === "admin" && <ProfileRow label="Assigned properties">{profile.assigned_properties?.length ?? "Not available"}</ProfileRow>}
          </article>
          {context !== "admin" && !bookingsQuery.isPending && !bookingsQuery.isError && <article className={panelClass}><h2 className="mb-3">Latest booking</h2>{latest ? <><p className="text-[13px] font-medium">{latest.property_name}</p><ProfileRow label="Check in">{formatDate(latest.check_in)}</ProfileRow><ProfileRow label="Check out">{formatDate(latest.check_out)}</ProfileRow><ProfileRow label="Status">{STATUS_META[latest.status].label}</ProfileRow><ProfileRow label="Reference">{latest.booking_reference}</ProfileRow></> : <p className="text-xs text-[var(--kifaru-body)]">No bookings yet.</p>}</article>}
        </aside>
      </div>}

      {activeTab === "edit" && <form onSubmit={saveProfile} className={`${panelClass} space-y-4`} aria-busy={update.isPending}>
        <div><h2>Edit profile</h2><p className="mt-1 text-xs text-[var(--kifaru-body)]">Keep your contact and account details up to date.</p></div>
        <fieldset disabled={update.isPending} className="grid gap-4 sm:grid-cols-2">
          <legend className="sr-only">Profile details</legend>
          <Field name="first_name" label="First name" value={profile.first_name} required /><Field name="last_name" label="Last name" value={profile.last_name} required />
          <Field name="email" label="Email address" type="email" value={profile.email} required /><Field name="phone_number" label="Phone number" type="tel" value={profile.phone_number} />
          <Field name="whatsapp_number" label="WhatsApp number" type="tel" value={profile.whatsapp_number} /><Field name="country_of_residence" label="Country of residence" value={profile.country_of_residence} />
          <Field name="preferred_language" label="Preferred language" value={profile.preferred_language} />
          <label className="flex flex-col gap-1.5 text-xs font-medium sm:col-span-2">Stay preferences
            <textarea name="preferences" rows={3} defaultValue={Object.entries(profile.special_preferences ?? {}).map(([key, value]) => `${key}: ${String(value)}`).join("\n")} placeholder="Dietary preference: Vegetarian" aria-describedby="profile-preferences-help" className="w-full resize-y rounded-lg border border-black/15 px-3 py-2 text-[13px] outline-none focus:border-[var(--kifaru-accent)]" />
            <span id="profile-preferences-help" className="font-normal text-[var(--kifaru-body)]">One preference per line, using name: value.</span>
          </label>
        </fieldset>
        {saveError && <Feedback error>{saveError}</Feedback>}
        <div className="flex flex-wrap justify-end gap-2 border-t border-black/10 pt-4"><button type="button" disabled={update.isPending} className="rounded-lg border border-black/15 px-4 py-2 text-[13px]" onClick={() => { setActiveTab("overview"); setSaveError(undefined); }}>Cancel</button><button type="submit" disabled={update.isPending} className={buttonClass}>{update.isPending && <Loader2 size={15} className="animate-spin" aria-hidden="true" />}{update.isPending ? "Saving..." : "Save profile"}</button></div>
      </form>}

      {activeTab === "security" && <article className={`${panelClass} max-w-xl space-y-4`}>
        <div><h2>Password security</h2><p className="mt-2 text-[13px] text-[var(--kifaru-body)]">Request a password reset link at your account email address.</p></div>
        <p className="flex items-center gap-2 break-all text-[13px]"><Mail size={16} className="shrink-0" aria-hidden="true" />{profile.email}</p>
        {resetPassword.isSuccess && <Feedback>{resetPassword.data.message || "Password reset instructions have been sent to your email."}</Feedback>}
        {resetPassword.isError && <Feedback error>{profileError(resetPassword.error, "We couldn't request a password reset. Please try again.")}</Feedback>}
        <button type="button" onClick={() => void sendResetEmail()} disabled={resetPassword.isPending || resetPassword.isSuccess} className={buttonClass}>{resetPassword.isPending && <Loader2 size={15} className="animate-spin" aria-hidden="true" />}{resetPassword.isPending ? "Sending..." : resetPassword.isSuccess ? "Reset link requested" : "Send password reset link"}</button>
      </article>}
    </div>
  </section>;
}
