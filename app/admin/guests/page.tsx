"use client";

import { mockUsers } from "@/data/profile";
import { ChevronDown, Search } from "lucide-react";
import { useMemo, useState } from "react";

const guests = mockUsers.slice(0, 6);
const statusFilters = ["All", "Active", "Inactive", "Verified", "Unverified"] as const;
type StatusFilter = (typeof statusFilters)[number];

function getGuestInitials(firstName: string, lastName: string) {
  return `${firstName[0] ?? ""}${lastName[0] ?? ""}`.toUpperCase();
}

function getPropertyCount(assignedProperties: unknown[]) {
  return assignedProperties.length;
}

export default function AdminGuestsPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("All");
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
        ...guest.assigned_properties.map(String),
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return searchableText.includes(query);
    });
  }, [searchQuery, statusFilter]);

  return (
    <section className="mx-auto max-w-7xl">
      <div className="mb-4">
        <p className="mb-2 font-mono text-xs uppercase tracking-[0.12em] text-[var(--kifaru-accent)]">Admin</p>
        <h1 className="m-0 font-serif text-3xl font-medium text-[var(--kifaru-primary)]">Guests</h1>
        <p className="mt-1 text-sm text-[var(--kifaru-body)]">Manage guest records and stay history.</p>
      </div>

      <div className="mb-4 flex items-center justify-end">
        <div className="flex w-full max-w-[540px] items-center gap-2.5 max-sm:flex-col max-sm:items-stretch">
          <label className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-slate-500" strokeWidth={2} />
            <input
              type="search"
              placeholder="Search owners"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              className="h-12 w-full rounded-[64px] border border-slate-200 bg-white pl-11 pr-4 text-base text-slate-700 outline-none transition placeholder:text-slate-500 focus:border-[var(--kifaru-accent)] focus:ring-4 focus:ring-[var(--kifaru-accent)]/10"
            />
          </label>

          <label className="relative shrink-0 max-sm:w-full">
            <select
              aria-label="Filter guests by status"
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value as StatusFilter)}
              className="h-12 w-[150px] appearance-none rounded-[64px] border border-slate-200 bg-white py-0 pl-4 pr-10 text-sm font-semibold text-slate-800 outline-none transition hover:border-slate-300 hover:bg-slate-50 focus:border-[var(--kifaru-accent)] focus:ring-4 focus:ring-[var(--kifaru-accent)]/10 max-sm:w-full"
            >
              {statusFilters.map((label) => (
                <option key={label} value={label}>
                  {label === "All" ? "Status" : label}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-700" strokeWidth={2.2} />
          </label>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4 max-xl:grid-cols-2 max-md:grid-cols-1">
        {filteredGuests.map((guest) => {
          const fullName = `${guest.first_name} ${guest.last_name}`;
          const propertyCount = getPropertyCount(guest.assigned_properties);

          return (
            <article
              key={guest.id}
              className="relative overflow-hidden rounded-[12px] border border-[#e2ded4] bg-[#fffdf8] p-4 shadow-[0_12px_28px_rgba(42,31,20,0.06)] transition hover:-translate-y-1 hover:border-[var(--kifaru-accent)]/35 hover:shadow-[0_18px_38px_rgba(42,31,20,0.1)]"
            >
              <div className="absolute inset-x-0 top-0 h-1 bg-[linear-gradient(90deg,var(--kifaru-accent),#d8b978,#7d8b64)]" />

              <div className="mb-3 flex items-start justify-between gap-4">
                <div className="grid h-11 w-11 place-items-center rounded-full bg-[#edf3eb] text-sm font-bold text-[var(--kifaru-primary)] ring-4 ring-white">
                  {getGuestInitials(guest.first_name, guest.last_name)}
                </div>
                <span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${guest.is_active ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-100" : "bg-rose-50 text-rose-700 ring-1 ring-rose-100"}`}>
                  {guest.is_active ? "Active" : "Inactive"}
                </span>
              </div>

              <div>
                <h2 className="text-base font-semibold leading-tight text-slate-950">{fullName}</h2>
                <p className="mt-0.5 text-xs leading-5 text-slate-500">{guest.phone_number ?? "No phone number"}</p>
                <p className="truncate text-[11px] leading-4 text-slate-400">{guest.email}</p>
              </div>

              <div className="mt-3 rounded-[12px] bg-white/75 p-2.5 ring-1 ring-black/[0.04]">
                <div className="grid grid-cols-2 gap-2 text-[11px]">
                  <div>
                     <p className="text-slate-500">No. of Bookings</p>
                    <p className="text-sm font-semibold text-slate-950">{propertyCount}</p>
                  </div>
                  <div>
                    <p className="text-slate-500">Language</p>
                    <p className="text-sm font-semibold uppercase text-slate-950">{guest.preferred_language ?? "N/A"}</p>
                  </div>
                </div>

                <div className="mt-2 border-t border-slate-200/70 pt-2">
                  <p className="text-[11px] text-slate-500">Country</p>
                  <p className="text-xs font-semibold text-slate-950">{guest.country_of_residence ?? "Not provided"}</p>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {filteredGuests.length === 0 && (
        <div className="rounded-[18px] border border-dashed border-slate-300 bg-white/70 p-8 text-center">
          <p className="text-sm font-semibold text-slate-700">No guests found</p>
          <p className="mt-1 text-xs text-slate-500">Try searching by name, email, country, language, property, or status.</p>
        </div>
      )}
    </section>
  );
}
