"use client";

import { useMemo, useState } from "react";
import {
  BadgeCheck,
  CalendarDays,
  Globe2,
  Mail,
  MapPin,
  Phone,
  Search,
  Trash2,
  Users,
} from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useAdminUsers, useDeleteUser } from "@/hooks/useAuth";
import { useAuthStore } from "@/store/useAuthStore";
import type { User } from "@/types/user.types";

const EMPTY_GUESTS: User[] = [];

function getGuestName(guest: User) {
  return `${guest.first_name ?? ""} ${guest.last_name ?? ""}`.trim() || guest.email;
}

function getGuestInitials(guest: User) {
  const firstInitial = guest.first_name?.trim().charAt(0) ?? "";
  const lastInitial = guest.last_name?.trim().charAt(0) ?? "";
  return `${firstInitial}${lastInitial}`.toUpperCase() || guest.email.charAt(0).toUpperCase();
}

function formatDate(value?: string) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

export default function AdminGuestsPage() {
  const queryClient = useQueryClient();
  const currentUser = useAuthStore((state) => state.user);
  const deleteUserMutation = useDeleteUser();
  const [searchQuery, setSearchQuery] = useState("");
  const [guestToDelete, setGuestToDelete] = useState<User | null>(null);
  const [deleteError, setDeleteError] = useState("");

  const { data, isLoading, isError, refetch } = useAdminUsers();
  const guests = data?.results ?? EMPTY_GUESTS;
  const filteredGuests = useMemo(() => {
    const query = searchQuery.trim().toLocaleLowerCase();

    return guests.filter((guest) => {
      if (!query) return true;

      const searchableText = [
        guest.first_name,
        guest.last_name,
        guest.email,
        guest.phone_number,
        guest.whatsapp_number,
        guest.country_of_residence,
        guest.preferred_language,
        guest.role,
        guest.is_returning_guest ? "returning" : "new",
      ].filter(Boolean).join(" ").toLocaleLowerCase();

      return searchableText.includes(query);
    });
  }, [guests, searchQuery]);

  async function handleDeleteGuest() {
    if (!guestToDelete || !currentUser || guestToDelete.id === currentUser.id) return;

    setDeleteError("");
    try {
      await deleteUserMutation.mutateAsync(guestToDelete.id);
      setGuestToDelete(null);
      await queryClient.invalidateQueries({ queryKey: ["admin-users"] });
    } catch {
      setGuestToDelete(null);
      setDeleteError("We couldn’t remove this guest. Please try again.");
    }
  }

  return (
    <section className="admin-page mx-auto w-full max-w-[1440px] space-y-6 pb-10 text-[#1c1c1c] sm:space-y-7">
      <header className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="mb-1.5 text-xs font-medium text-[#6b6b6b]">
            Admin <span className="mx-1.5 text-[#6b6b6b]">/</span> People
          </p>
          <h1 className="text-[28px] font-semibold leading-tight tracking-[-0.04em] sm:text-[32px]">
            Guests
          </h1>
          <p className="mt-1.5 max-w-xl text-sm leading-5 text-[#6b6b6b]">
            Guest accounts, contact details, and account status in one place.
          </p>
        </div>
        <label className="relative block w-full md:max-w-[360px]">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#6b6b6b]" aria-hidden="true" />
          <input
            type="search"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Search name, email or country"
            aria-label="Search guests"
            className="h-10 w-full rounded-lg border border-[#e3dbce] bg-white pl-9 pr-3 text-sm text-[#6b6b6b] outline-none transition placeholder:text-[#6b6b6b] focus:border-[#3f4a3c] focus:ring-3 focus:ring-[#3f4a3c]/10"
          />
        </label>
      </header>

      {deleteError && (
        <div role="alert" className="flex items-center justify-between gap-3 rounded-lg border border-[#eed7d1] bg-[#f1ece3] px-4 py-3 text-sm text-[#8f493d]">
          <span>{deleteError}</span>
          <button
            type="button"
            onClick={() => setDeleteError("")}
            className="rounded px-2 py-1 text-xs font-semibold hover:bg-[#f1ece3] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8f493d]"
          >
            Dismiss
          </button>
        </div>
      )}

      <section aria-label="Guest directory" className="space-y-5">
        {isLoading ? (
          <div role="status" aria-label="Loading guests" className="grid gap-4 p-4 sm:grid-cols-2 sm:p-5 2xl:grid-cols-3">
            {Array.from({ length: 6 }, (_, index) => (
              <div key={index} className="h-56 animate-pulse rounded-lg border border-[#e3dbce] bg-[#faf8f5]" />
            ))}
          </div>
        ) : isError ? (
          <div role="alert" className="flex flex-col items-center gap-3 px-5 py-14 text-center">
            <p className="text-sm font-medium text-[#8f493d]">We couldn’t load guest records.</p>
            <button
              type="button"
              onClick={() => void refetch()}
              className="rounded-lg border border-[#e3dbce] px-3.5 py-2 text-xs font-semibold text-[#6b6b6b] transition hover:bg-[#faf8f5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3f4a3c]"
            >
              Try again
            </button>
          </div>
        ) : filteredGuests.length === 0 ? (
          <div className="px-5 py-14 text-center">
            <span className="mx-auto grid size-11 place-items-center rounded-full bg-[#eeeee9] text-[#6b6b6b]">
              <Users className="size-5" aria-hidden="true" />
            </span>
            <h3 className="mt-3 text-sm font-semibold text-[#6b6b6b]">
              {searchQuery ? "No matching accounts" : "No guests yet"}
            </h3>
            <p className="mt-1 text-xs text-[#6b6b6b]">
              {searchQuery
                ? "Try a different search."
                : "Guest accounts will appear here when they register."}
            </p>
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="mt-4 text-xs font-semibold text-[#6b6b6b] underline-offset-2 hover:underline"
              >
                Clear search
              </button>
            )}
          </div>
        ) : (
          <div className="grid gap-4 p-4 sm:grid-cols-2 sm:p-5 2xl:grid-cols-3">
            {filteredGuests.map((guest) => (
              <article
                key={guest.id}
                className="group flex min-w-0 flex-col rounded-lg border border-[#e3dbce] bg-white p-4 transition duration-200 hover:-translate-y-0.5 hover:border-[#e3dbce] hover:shadow-[0_8px_24px_rgba(34,48,37,0.07)] sm:p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="grid size-11 shrink-0 place-items-center rounded-full bg-[#eeeee9] text-sm font-semibold text-[#3f4a3c] ring-4 ring-[#e3dbce]">
                      {getGuestInitials(guest)}
                    </span>
                    <div className="min-w-0">
                      <h3 className="truncate text-[15px] font-semibold leading-5 tracking-[-0.02em] text-[#1c1c1c]">
                        {getGuestName(guest)}
                      </h3>
                      <p className="mt-1 truncate text-[11px] text-[#6b6b6b]">
                        {guest.is_returning_guest ? "Returning guest" : "Guest account"}
                      </p>
                    </div>
                  </div>
                  <span className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-semibold ${guest.is_active ? "bg-[#eeeee9] text-[#3f4a3c]" : "bg-[#f1ece3] text-[#925c50]"}`}>
                    {guest.is_active ? "Active" : "Inactive"}
                  </span>
                </div>

                <div className="mt-5 space-y-3 border-t border-[#e3dbce] pt-4">
                  <div className="flex min-w-0 items-center gap-2.5 text-xs text-[#6b6b6b]">
                    <Mail className="size-3.5 shrink-0 text-[#6b6b6b]" aria-hidden="true" />
                    <span className="truncate">{guest.email}</span>
                  </div>
                  <div className="flex min-w-0 items-center gap-2.5 text-xs text-[#6b6b6b]">
                    <Phone className="size-3.5 shrink-0 text-[#6b6b6b]" aria-hidden="true" />
                    <span className="truncate">{guest.phone_number || "No phone provided"}</span>
                  </div>
                  <div className="flex min-w-0 items-center gap-2.5 text-xs text-[#6b6b6b]">
                    <MapPin className="size-3.5 shrink-0 text-[#6b6b6b]" aria-hidden="true" />
                    <span className="truncate">{guest.country_of_residence || "Location not provided"}</span>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-2">
                  <div className="rounded-md bg-[#faf8f5] px-3 py-2.5">
                    <p className="text-[9px] font-semibold uppercase tracking-[0.1em] text-[#6b6b6b]">Language</p>
                    <p className="mt-1 truncate text-xs font-medium text-[#6b6b6b]">
                      {guest.preferred_language?.toUpperCase() || "Not set"}
                    </p>
                  </div>
                  <div className="rounded-md bg-[#faf8f5] px-3 py-2.5">
                    <p className="text-[9px] font-semibold uppercase tracking-[0.1em] text-[#6b6b6b]">Joined</p>
                    <p className="mt-1 flex items-center gap-1.5 text-xs font-medium text-[#6b6b6b]">
                      <CalendarDays className="size-3.5 text-[#6b6b6b]" aria-hidden="true" />
                      {formatDate(guest.date_joined)}
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex min-h-9 items-center justify-between gap-2 border-t border-[#e3dbce] pt-3">
                  <span className={`inline-flex items-center gap-1.5 text-[11px] font-medium ${guest.is_verified ? "text-[#3f4a3c]" : "text-[#6b6b6b]"}`}>
                    {guest.is_verified
                      ? <BadgeCheck className="size-3.5" aria-hidden="true" />
                      : <Globe2 className="size-3.5" aria-hidden="true" />}
                    {guest.is_verified ? "Verified account" : "Not verified"}
                  </span>
                  {currentUser?.id !== guest.id && (
                    <button
                      type="button"
                      aria-label={`Remove ${getGuestName(guest)}`}
                      disabled={deleteUserMutation.isPending}
                      onClick={() => {
                        setDeleteError("");
                        setGuestToDelete(guest);
                      }}
                      className="inline-flex min-h-8 items-center gap-1.5 rounded-md px-2.5 text-[11px] font-semibold text-[#925c50] transition hover:bg-[#f1ece3] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8f493d] disabled:opacity-50"
                    >
                      <Trash2 className="size-3.5" aria-hidden="true" />
                      Remove
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <AlertDialog
        open={Boolean(guestToDelete)}
        onOpenChange={(open) => {
          if (!open && !deleteUserMutation.isPending) setGuestToDelete(null);
        }}
      >
        <AlertDialogContent className="admin-content w-[calc(100%-2rem)] max-w-lg gap-0 overflow-hidden rounded-xl border border-[#e3dbce] bg-white p-0 text-[#1c1c1c] shadow-[0_24px_70px_rgba(27,39,30,0.2)]">
          <AlertDialogHeader className="gap-0 p-6 text-left">
            {/* <AlertDialogMedia className="mb-4 size-11 rounded-lg bg-[#f1ece3] text-[#9b5042] *:size-5">
              <Trash2 aria-hidden="true" />
            </AlertDialogMedia> */}
            <AlertDialogTitle className="text-lg font-semibold tracking-[-0.025em] text-[#1c1c1c]">
              Remove guest account?
            </AlertDialogTitle>
            <AlertDialogDescription className="mt-1.5 text-sm leading-5 text-[#6b6b6b]">
              This will permanently remove this guest and their account details. This action cannot be undone.
            </AlertDialogDescription>
            {guestToDelete && (
              <div className="mt-5 flex min-w-0 items-center gap-3 rounded-lg border border-[#e3dbce] bg-[#faf8f5] p-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-[#eeeee9] text-xs font-semibold text-[#3f4a3c]">
                  {getGuestInitials(guestToDelete)}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-[#6b6b6b]">
                    {getGuestName(guestToDelete)}
                  </p>
                  <p className="truncate text-xs text-[#6b6b6b]">{guestToDelete.email}</p>
                </div>
              </div>
            )}
          </AlertDialogHeader>
          <AlertDialogFooter className="mx-0 mb-0 flex-col-reverse rounded-none border-t border-[#e3dbce] bg-[#faf8f5] p-4 sm:flex-row">
            <AlertDialogCancel
              disabled={deleteUserMutation.isPending}
              className="border-[#e3dbce] text-[#6b6b6b] hover:bg-[#eeeee9]"
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              disabled={deleteUserMutation.isPending}
              onClick={() => void handleDeleteGuest()}
              className="bg-red-600 text-white hover:bg-red-700 focus-visible:ring-red-600/30"
            >
              <Trash2 className="size-4" aria-hidden="true" />
              {deleteUserMutation.isPending ? "Removing…" : "Remove guest"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
}
