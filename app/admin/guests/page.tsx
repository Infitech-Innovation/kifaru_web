"use client";

import { useAdminUsers, useDeleteUser } from "@/hooks/useAuth";
import { useAuthStore } from "@/store/useAuthStore";
import {
  Building2,
  ChevronDown,
  MapPin,
  Mail,
  Phone,
  Search,
  ShieldCheck,
  Sparkles,
  Trash2,
  UserCheck,
  Users,
} from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { useMemo, useState } from "react";

const statusFilters = ["All", "Active", "Inactive", "Verified", "Unverified"] as const;
type StatusFilter = (typeof statusFilters)[number];

function getGuestInitials(firstName: string, lastName: string) {
  return `${firstName?.[0] ?? ""}${lastName?.[0] ?? ""}`.toUpperCase();
}

function getPropertyCount(assignedProperties: unknown[] = []) {
  return assignedProperties.length;
}

export default function AdminGuestsPage() {
  const queryClient = useQueryClient();
  const { data, isLoading, isError } = useAdminUsers();
  const deleteUserMutation = useDeleteUser();
  const currentUser = useAuthStore((state) => state.user);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("All");

  const guests = useMemo(() => data?.results ?? [], [data?.results]);

  async function handleDeleteGuest(guestId: number) {
    if (!currentUser || guestId === currentUser.id) {
      return;
    }

    const confirmed = window.confirm("Remove this user from the platform?");
    if (!confirmed) {
      return;
    }

    try {
      await deleteUserMutation.mutateAsync(guestId);
      await queryClient.invalidateQueries({ queryKey: ["admin-users"] });
    } catch {
      window.alert("Unable to delete this user right now.");
    }
  }

  const summary = useMemo(() => {
    const total = guests.length;
    const active = guests.filter((guest) => guest.is_active).length;
    const verified = guests.filter((guest) => guest.is_verified).length;
    const returning = guests.filter((guest) => guest.is_returning_guest).length;

    return { total, active, verified, returning };
  }, [guests]);

  const filteredGuests = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return guests.filter((guest) => {
      const matchesStatus =
        statusFilter === "All" ||
        (statusFilter === "Active" && guest.is_active) ||
        (statusFilter === "Inactive" && !guest.is_active) ||
        (statusFilter === "Verified" && guest.is_verified) ||
        (statusFilter === "Unverified" && !guest.is_verified);

      if (!matchesStatus) {
        return false;
      }

      if (!query) {
        return true;
      }

      const searchableText = [
        guest.first_name,
        guest.last_name,
        guest.email,
        guest.phone_number,
        guest.whatsapp_number,
        guest.preferred_language,
        guest.country_of_residence,
        guest.role,
        guest.is_active ? "active" : "inactive",
        guest.is_verified ? "verified" : "unverified",
        guest.is_returning_guest ? "returning" : "first-time",
        ...(guest.assigned_properties ?? []).map(String),
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return searchableText.includes(query);
    });
  }, [guests, searchQuery, statusFilter]);

  return (
    <section className="mx-auto max-w-7xl pb-8">
      <div className="mb-6 overflow-hidden rounded-[28px] border border-[#eadfc5] bg-[linear-gradient(135deg,#fffaf1_0%,#f7f3ea_42%,#edf4ee_100%)] p-5 shadow-[0_14px_30px_rgba(38,28,18,0.06)]">
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="mb-2 font-mono text-xs uppercase tracking-[0.12em] text-[var(--kifaru-accent)]">Admin</p>
            <h1 className="m-0 font-serif text-4xl font-medium text-[var(--kifaru-primary)]">Guest Directory</h1>
            <p className="mt-2 text-sm text-[var(--kifaru-body)]">Live guest records from the backend.</p>
          </div>

          <div className="inline-flex items-center gap-2 rounded-full border border-[var(--kifaru-accent)]/25 bg-white/70 px-3 py-2 text-xs font-medium text-[var(--kifaru-primary)] backdrop-blur-sm">
            <Sparkles className="h-3.5 w-3.5 text-[var(--kifaru-accent)]" />
            Updated in real time
          </div>
        </div>
      </div>

      <div className="mb-6 grid gap-4 md:grid-cols-4">
        {[
          { label: "Total Guests", value: summary.total, icon: Users, tone: "bg-[#f2f6ee] text-[#20392a]" },
          { label: "Active", value: summary.active, icon: UserCheck, tone: "bg-[#edf8ef] text-[#1e5e3a]" },
          { label: "Verified", value: summary.verified, icon: ShieldCheck, tone: "bg-[#eef4ff] text-[#214c7b]" },
          { label: "Returning", value: summary.returning, icon: Building2, tone: "bg-[#fff7e8] text-[#7a5200]" },
        ].map(({ label, value, icon: Icon, tone }) => (
          <article key={label} className="rounded-2xl border border-[#e9e1d4] bg-white p-4 shadow-[0_10px_24px_rgba(34,33,24,0.05)]">
            <div className="mb-3 flex items-center justify-between">
              <span className={`grid h-10 w-10 place-items-center rounded-xl ${tone}`}>
                <Icon className="h-4 w-4" />
              </span>
              <span className="text-[11px] font-medium uppercase tracking-[0.12em] text-slate-400">Live</span>
            </div>
            <p className="text-2xl font-semibold text-slate-900">{value}</p>
            <p className="mt-1 text-xs text-slate-500">{label}</p>
          </article>
        ))}
      </div>

      <div className="mb-6 rounded-2xl border border-[#e8e2d7] bg-white p-4 shadow-[0_12px_28px_rgba(24,20,11,0.04)]">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex w-full max-w-xl items-center gap-3 rounded-full border border-slate-200 bg-slate-50 px-3 py-2.5">
            <Search className="h-4 w-4 text-slate-500" />
            <input
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search guests by name, email, country, language..."
              aria-label="Search guests"
              className="w-full border-0 bg-transparent text-sm text-slate-700 outline-none placeholder:text-slate-400"
            />
          </div>

          <div className="flex items-center gap-3">
            <div className="rounded-full bg-[#f7f5f1] px-3 py-1.5 text-xs font-medium text-slate-600">
              {filteredGuests.length} results
            </div>

            <label className="relative">
              <select
                aria-label="Filter guests by status"
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value as StatusFilter)}
                className="h-11 appearance-none rounded-full border border-slate-200 bg-white px-4 pr-9 text-sm font-medium text-slate-700 outline-none transition focus:border-[var(--kifaru-accent)] focus:ring-4 focus:ring-[var(--kifaru-accent)]/10"
              >
                {statusFilters.map((label) => (
                  <option key={label} value={label}>
                    {label === "All" ? "All statuses" : label}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" strokeWidth={2.2} />
            </label>
          </div>
        </div>
      </div>

      {isLoading && (
        <div className="rounded-2xl border border-slate-200 bg-white/80 p-8 text-sm text-slate-600 shadow-sm">
          Loading guest records…
        </div>
      )}

      {isError && !isLoading && (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-sm text-red-700 shadow-sm">
          Unable to load guest records from the backend.
        </div>
      )}

      {!isLoading && !isError && (
        <>
          <div className="grid gap-4 xl:grid-cols-3 lg:grid-cols-2">
            {filteredGuests.map((guest) => {
              const fullName = `${guest.first_name} ${guest.last_name}`;
              const propertyCount = getPropertyCount(guest.assigned_properties ?? []);
              const roleLabel = guest.role === "admin" ? "Admin" : "Guest";

              return (
                <article
                  key={guest.id}
                  className="overflow-hidden rounded-[22px] border border-[#e9e3d8] bg-[#fffdf9] shadow-[0_16px_34px_rgba(42,31,20,0.06)] transition duration-200 hover:-translate-y-1 hover:border-[var(--kifaru-accent)]/40 hover:shadow-[0_18px_38px_rgba(42,31,20,0.1)]"
                >
                  <div className="h-1.5 bg-[linear-gradient(90deg,var(--kifaru-accent),#d9be73,#7f9f7d)]" />

                  <div className="p-4">
                    <div className="mb-4 flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="grid h-12 w-12 place-items-center rounded-full bg-[#edf3eb] text-sm font-bold text-[var(--kifaru-primary)] ring-4 ring-white">
                          {getGuestInitials(guest.first_name, guest.last_name)}
                        </div>
                        <div>
                          <h2 className="text-base font-semibold text-slate-900">{fullName}</h2>
                          <p className="text-[11px] uppercase tracking-[0.12em] text-slate-400">{roleLabel}</p>
                        </div>
                      </div>

                      <span
                        className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                          guest.is_active
                            ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-100"
                            : "bg-rose-50 text-rose-700 ring-1 ring-rose-100"
                        }`}
                      >
                        {guest.is_active ? "Active" : "Inactive"}
                      </span>
                    </div>

                    <div className="space-y-2.5 rounded-2xl bg-white p-3 ring-1 ring-slate-100">
                      <div className="flex items-center gap-2 text-xs text-slate-600">
                        <Mail className="h-3.5 w-3.5 text-slate-400" />
                        <span className="truncate">{guest.email}</span>
                      </div>

                      <div className="flex items-center gap-2 text-xs text-slate-600">
                        <Phone className="h-3.5 w-3.5 text-slate-400" />
                        <span>{guest.phone_number ?? "No phone number"}</span>
                      </div>

                      <div className="flex items-center gap-2 text-xs text-slate-600">
                        <MapPin className="h-3.5 w-3.5 text-slate-400" />
                        <span>{guest.country_of_residence ?? "Not provided"}</span>
                      </div>
                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-3 text-[11px]">
                      <div className="rounded-xl bg-[#f8f7f4] p-2.5">
                        <p className="text-slate-500">Bookings</p>
                        <p className="mt-1 text-base font-semibold text-slate-900">{propertyCount}</p>
                      </div>
                      <div className="rounded-xl bg-[#f8f7f4] p-2.5">
                        <p className="text-slate-500">Language</p>
                        <p className="mt-1 text-base font-semibold uppercase text-slate-900">{guest.preferred_language ?? "N/A"}</p>
                      </div>
                    </div>

                    <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-200 pt-3">
                      <div className="flex items-center gap-2 text-[11px] text-slate-500">
                        <ShieldCheck className="h-3.5 w-3.5 text-[var(--kifaru-accent)]" />
                        {guest.is_verified ? "Verified" : "Unverified"}
                      </div>

                      <div className="flex items-center gap-2">
                        <div className="rounded-full bg-[#f4f0ea] px-2.5 py-1 text-[10px] font-medium text-slate-600">
                          {guest.is_returning_guest ? "Returning" : "New"}
                        </div>

                        {currentUser && guest.id !== currentUser.id && (
                          <button
                            type="button"
                            aria-label={`Delete ${fullName}`}
                            disabled={deleteUserMutation.isPending}
                            onClick={() => handleDeleteGuest(guest.id)}
                            className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-2.5 py-1 text-[10px] font-semibold text-red-700 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-60"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Delete
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {filteredGuests.length === 0 && (
            <div className="rounded-[22px] border border-dashed border-slate-300 bg-white/80 p-10 text-center shadow-sm">
              <p className="text-base font-semibold text-slate-800">No guests found</p>
              <p className="mt-2 text-sm text-slate-500">Try a different keyword or status filter.</p>
            </div>
          )}
        </>
      )}
    </section>
  );
}
