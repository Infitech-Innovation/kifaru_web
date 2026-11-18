"use client";

import { LoadingSkeleton } from "@/components/ui/loading-skeleton";
import {
  CalendarCheck,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock3,
  MapPin,
  Users,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { STATUS_META } from "@/data/bookings";
import { useAdminBookings } from "@/hooks/useAdminBookings";
import type { Booking } from "@/types/booking.types";

const EMPTY_BOOKINGS: Booking[] = [];

const dayFormatter = new Intl.DateTimeFormat("en-US", { weekday: "short" });
const monthFormatter = new Intl.DateTimeFormat("en-US", {
  month: "long",
  year: "numeric",
});
const longDateFormatter = new Intl.DateTimeFormat("en-US", {
  weekday: "long",
  month: "long",
  day: "numeric",
  year: "numeric",
});
const timeFormatter = new Intl.DateTimeFormat("en-US", {
  hour: "numeric",
  minute: "2-digit",
});

const statusClass: Record<Booking["status"], string> = {
  pending: "border-[#f2e1bb] bg-[#fbf4e5] text-[#906c2e]",
  confirmed: "border-[#d7e5d7] bg-[#edf4ec] text-[#4e7455]",
  completed: "border-[#e1e5e9] bg-[#f1f3f5] text-[#687482]",
  cancelled: "border-[#f0d8d2] bg-[#fbefec] text-[#9b5042]",
};

const statusDotClass: Record<Booking["status"], string> = {
  pending: "bg-[#c9974a]",
  confirmed: "bg-[#5c8b76]",
  completed: "bg-[#7c8b99]",
  cancelled: "bg-[#b5573a]",
};

type CalendarFilter = "all" | Booking["status"];

const calendarFilters: { label: string; value: CalendarFilter }[] = [
  { label: "All stays", value: "all" },
  { label: "Confirmed", value: "confirmed" },
  { label: "Pending", value: "pending" },
  { label: "Completed", value: "completed" },
];

function parseDate(value: string) {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function dateKey(date: Date) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}

function isSameMonth(date: Date, month: Date) {
  return (
    date.getFullYear() === month.getFullYear() &&
    date.getMonth() === month.getMonth()
  );
}

function isSameDay(date1: Date, date2: Date) {
  return (
    date1.getFullYear() === date2.getFullYear() &&
    date1.getMonth() === date2.getMonth() &&
    date1.getDate() === date2.getDate()
  );
}

function startOfMonth(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

function moveByMonths(date: Date, offset: number) {
  const targetMonth = new Date(date.getFullYear(), date.getMonth() + offset, 1);
  const lastDay = new Date(
    targetMonth.getFullYear(),
    targetMonth.getMonth() + 1,
    0,
  ).getDate();
  const nextDate = new Date(date);
  nextDate.setFullYear(
    targetMonth.getFullYear(),
    targetMonth.getMonth(),
    Math.min(date.getDate(), lastDay),
  );
  return nextDate;
}

function eachBookedNight(booking: Booking) {
  const dates: string[] = [];
  const cursor = parseDate(booking.check_in);
  const checkout = parseDate(booking.check_out);

  while (cursor < checkout) {
    dates.push(dateKey(cursor));
    cursor.setDate(cursor.getDate() + 1);
  }

  return dates;
}

function getMonthDays(month: Date) {
  const firstDay = new Date(month.getFullYear(), month.getMonth(), 1);
  const start = new Date(firstDay);
  start.setDate(firstDay.getDate() - firstDay.getDay());

  return Array.from({ length: 42 }, (_, index) => {
    const date = new Date(start);
    date.setDate(start.getDate() + index);
    return date;
  });
}

function overlapsMonth(booking: Booking, month: Date) {
  const monthStart = new Date(month.getFullYear(), month.getMonth(), 1);
  const monthEnd = new Date(month.getFullYear(), month.getMonth() + 1, 1);
  const checkIn = parseDate(booking.check_in);
  const checkOut = parseDate(booking.check_out);

  return checkIn < monthEnd && checkOut > monthStart;
}

function formatGuestCount(booking: Booking) {
  const count = booking.number_of_guests ?? (booking.number_of_adults !== undefined
    ? booking.number_of_adults + (booking.number_of_children ?? 0) : undefined);
  if (count === undefined) return "Guest count unavailable";
  return `${count} guest${count === 1 ? "" : "s"}`;
}

export default function AdminCalendarPage() {
  const { data, isPending, isError, isFetching, refetch } = useAdminBookings({ refetchInterval: 30_000 });
  const bookings = data ?? EMPTY_BOOKINGS;
  const [now, setNow] = useState(() => new Date());
  const [visibleMonth, setVisibleMonth] = useState(() =>
    startOfMonth(new Date()),
  );
  const [selectedDate, setSelectedDate] = useState(() => new Date());
  const [filter, setFilter] = useState<CalendarFilter>("all");
  const previousToday = useRef(new Date());

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      const currentDate = new Date();
      const previousDate = previousToday.current;

      if (!isSameDay(previousDate, currentDate)) {
        setSelectedDate((date) =>
          isSameDay(date, previousDate) ? currentDate : date,
        );
        setVisibleMonth((month) =>
          isSameMonth(month, previousDate) ? startOfMonth(currentDate) : month,
        );
        previousToday.current = currentDate;
      }

      setNow(currentDate);
    }, 30_000);
    return () => window.clearInterval(intervalId);
  }, []);

  const today = now;
  const monthDays = useMemo(() => getMonthDays(visibleMonth), [visibleMonth]);
  const allMonthBookings = useMemo(
    () =>
      bookings.filter((booking) => booking.status !== "cancelled" && overlapsMonth(booking, visibleMonth)).sort(
        (a, b) =>
          parseDate(a.check_in).getTime() - parseDate(b.check_in).getTime(),
      ),
    [bookings, visibleMonth],
  );
  const monthBookings = useMemo(
    () =>
      filter === "all"
        ? allMonthBookings
        : allMonthBookings.filter((booking) => booking.status === filter),
    [allMonthBookings, filter],
  );

  const bookedByDate = useMemo(() => {
    const map = new Map<string, Booking[]>();

    for (const booking of bookings) {
      if (booking.status === "cancelled") continue;
      if (filter !== "all" && booking.status !== filter) continue;

      for (const key of eachBookedNight(booking)) {
        map.set(key, [...(map.get(key) ?? []), booking]);
      }
    }

    return map;
  }, [bookings, filter]);

  const selectedDateBookings = bookedByDate.get(dateKey(selectedDate)) ?? [];
  const activeMonthBookedNights = monthDays.filter((date) => {
    if (!isSameMonth(date, visibleMonth)) return false;
    const key = dateKey(date);
    return bookings.some(
      (booking) =>
        booking.status !== "cancelled" && eachBookedNight(booking).includes(key),
    );
  }).length;
  const confirmedBookings = allMonthBookings.filter(
    (booking) => booking.status === "confirmed",
  ).length;
  const pendingBookings = allMonthBookings.filter(
    (booking) => booking.status === "pending",
  ).length;

  function changeMonth(offset: number) {
    setVisibleMonth((month) => startOfMonth(moveByMonths(month, offset)));
    setSelectedDate((date) => moveByMonths(date, offset));
  }

  function showToday() {
    const currentDate = new Date();
    setNow(currentDate);
    setVisibleMonth(startOfMonth(currentDate));
    setSelectedDate(currentDate);
  }

  if (isPending || isError) {
    return (
      <section className="admin-page mx-auto w-full max-w-[1440px] space-y-5 pb-10 text-[#29382f]">
        <h1 className="text-[28px] font-semibold tracking-tight">Booking calendar</h1>
        {isPending ? <LoadingSkeleton label="Loading booking calendar" variant="chart" /> : <div role="alert" className="rounded-lg border border-[#e9e7df] bg-white p-10 text-center text-sm text-[#758077]">
          <p>Unable to load live bookings. Please try again.</p>
          {isError && <button type="button" disabled={isFetching} onClick={() => void refetch()} className="mt-4 rounded-md border border-[#e9e7df] px-4 py-2 font-semibold text-[#526b59] disabled:opacity-50">{isFetching ? "Retrying..." : "Retry"}</button>}
        </div>}
      </section>
    );
  }

  return (
    <section className="admin-page mx-auto w-full max-w-[1440px] space-y-6 pb-10 text-[#29382f] sm:space-y-7">
      <header className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="mb-1.5 text-xs font-medium text-[#78847a]">
            Admin <span className="mx-1.5 text-[#b8bdb5]">/</span> Operations
          </p>
          <h1 className="text-[28px] font-semibold leading-tight tracking-[-0.04em] sm:text-[32px]">
            Booking calendar
          </h1>
          <p className="mt-1.5 max-w-xl text-sm leading-5 text-[#758077]">
            See occupancy at a glance and review stays by date.
          </p>
        </div>

        <div className="flex w-full items-center justify-between gap-2 rounded-lg border border-[#e9e7df] bg-white p-1.5 shadow-[0_1px_2px_rgba(34,48,37,0.03)] sm:w-auto sm:justify-start">
          <button
            type="button"
            aria-label="Previous month"
            onClick={() => changeMonth(-1)}
            className="grid size-9 shrink-0 place-items-center rounded-md text-[#647268] transition hover:bg-[#f3f5f1] hover:text-[#344239] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#52725d]"
          >
            <ChevronLeft className="size-4" aria-hidden="true" />
          </button>
          <p className="min-w-36 text-center text-sm font-semibold text-[#344239] sm:min-w-40">
            {monthFormatter.format(visibleMonth)}
          </p>
          <button
            type="button"
            aria-label="Next month"
            onClick={() => changeMonth(1)}
            className="grid size-9 shrink-0 place-items-center rounded-md text-[#647268] transition hover:bg-[#f3f5f1] hover:text-[#344239] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#52725d]"
          >
            <ChevronRight className="size-4" aria-hidden="true" />
          </button>
          <span className="mx-0.5 h-6 w-px bg-[#ecece6]" aria-hidden="true" />
          <button
            type="button"
            onClick={showToday}
            className="h-9 shrink-0 rounded-md px-3 text-xs font-semibold text-[#526b59] transition hover:bg-[#f3f5f1] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#52725d]"
          >
            Today · {timeFormatter.format(now)}
          </button>
        </div>
      </header>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#758077]">
        <p role="status">{isFetching ? "Refreshing bookings..." : "Live bookings · refreshes every 30 seconds"}</p>
        <button type="button" disabled={isFetching} onClick={() => void refetch()} className="rounded-md border border-[#e9e7df] bg-white px-3 py-2 font-semibold text-[#526b59] transition hover:bg-[#f3f5f1] disabled:opacity-50">Refresh bookings</button>
      </div>

      <section aria-label="Monthly booking summary" className="grid gap-3 sm:grid-cols-3">
        <article className="flex items-center gap-3.5 rounded-lg border border-[#e9e7df] bg-white p-4 shadow-[0_1px_2px_rgba(34,48,37,0.03)] sm:p-5">
          <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-[#f1f3ee] text-[#64725e]">
            <CalendarCheck className="size-5" aria-hidden="true" />
          </span>
          <div>
            <p className="text-xs font-medium text-[#7b857c]">Occupied nights</p>
            <p className="mt-0.5 text-xl font-semibold tracking-[-0.03em] text-[#344239]">{activeMonthBookedNights}</p>
          </div>
        </article>
        <article className="flex items-center gap-3.5 rounded-lg border border-[#e9e7df] bg-white p-4 shadow-[0_1px_2px_rgba(34,48,37,0.03)] sm:p-5">
          <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-[#edf2eb] text-[#52705a]">
            <Users className="size-5" aria-hidden="true" />
          </span>
          <div>
            <p className="text-xs font-medium text-[#7b857c]">Confirmed stays</p>
            <p className="mt-0.5 text-xl font-semibold tracking-[-0.03em] text-[#344239]">{confirmedBookings}</p>
          </div>
        </article>
        <article className="flex items-center gap-3.5 rounded-lg border border-[#e9e7df] bg-white p-4 shadow-[0_1px_2px_rgba(34,48,37,0.03)] sm:p-5">
          <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-[#fbf4e5] text-[#b0802a]">
            <Clock3 className="size-5" aria-hidden="true" />
          </span>
          <div>
            <p className="text-xs font-medium text-[#7b857c]">Pending requests</p>
            <p className="mt-0.5 text-xl font-semibold tracking-[-0.03em] text-[#344239]">{pendingBookings}</p>
          </div>
        </article>
      </section>

      <div className="grid min-w-0 items-start gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
        <section aria-label="Booking calendar" className="min-w-0 overflow-hidden rounded-lg border border-[#e9e7df] bg-white shadow-[0_1px_2px_rgba(34,48,37,0.03)]">
          <div className="flex flex-col gap-4 border-b border-[#eff0eb] p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
            <div>
              <h2 className="text-base font-semibold tracking-[-0.02em] text-[#344239]">
                {monthFormatter.format(visibleMonth)}
              </h2>
              <p className="mt-1 text-xs text-[#879087]">
                Select a date to view the stays in progress.
              </p>
            </div>
            <div className="flex flex-wrap gap-x-3 gap-y-2" aria-label="Booking status legend">
              {calendarFilters.slice(1).map((item) => (
                <span key={item.value} className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#778178]">
                  <span className={`size-2 rounded-full ${statusDotClass[item.value as Booking["status"]]}`} aria-hidden="true" />
                  {item.label}
                </span>
              ))}
            </div>
          </div>

          <div
            role="tablist"
            aria-label="Filter calendar by status"
            className="flex gap-1.5 overflow-x-auto border-b border-[#eff0eb] px-3 py-2.5 sm:px-5"
          >
            {calendarFilters.map((item) => {
              const active = filter === item.value;
              const count =
                item.value === "all"
                  ? allMonthBookings.length
                  : allMonthBookings.filter((booking) => booking.status === item.value).length;

              return (
                <button
                  key={item.value}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(item.value)}
                  className={`inline-flex h-8 shrink-0 items-center gap-1.5 rounded-md px-2.5 text-[11px] font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#52725d] sm:px-3 sm:text-xs ${
                    active
                      ? "bg-[#edf2eb] text-[#3f6048]"
                      : "text-[#778178] hover:bg-[#f7f8f5] hover:text-[#45564a]"
                  }`}
                >
                  {item.label}
                  <span className={`rounded-full px-1.5 py-0.5 text-[10px] tabular-nums ${active ? "bg-white/80 text-[#526b59]" : "bg-[#f2f4f0] text-[#879087]"}`}>
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-7 border-b border-[#eff0eb] bg-[#fbfbf9]">
            {monthDays.slice(0, 7).map((date) => (
              <div
                key={dayFormatter.format(date)}
                className="py-2.5 text-center text-[10px] font-semibold uppercase tracking-[0.08em] text-[#879087] sm:py-3 sm:text-[11px]"
              >
                <span className="sm:hidden">{dayFormatter.format(date).slice(0, 1)}</span>
                <span className="hidden sm:inline">{dayFormatter.format(date)}</span>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7">
            {monthDays.map((date, index) => {
              const key = dateKey(date);
              const bookings = bookedByDate.get(key) ?? [];
              const inMonth = isSameMonth(date, visibleMonth);
              const isSelected = dateKey(selectedDate) === key;
              const isCurrentToday = isSameDay(date, today);

              return (
                <button
                  type="button"
                  key={key}
                  aria-label={`${longDateFormatter.format(date)}, ${bookings.length} occupied stays${isSelected ? ", selected" : ""}`}
                  aria-pressed={isSelected}
                  onClick={() => {
                    setSelectedDate(date);
                    if (!inMonth) setVisibleMonth(startOfMonth(date));
                  }}
                  className={`group relative min-h-[76px] border-b border-r border-[#eff0eb] p-1.5 text-left transition last:border-r-0 focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#52725d] sm:min-h-[108px] sm:p-2 ${
                    isSelected
                      ? "bg-[#f4f7f1]"
                      : inMonth
                        ? "bg-white hover:bg-[#fafbf8]"
                        : "bg-[#fbfbf9] text-[#b6bcb5] hover:bg-[#f6f7f4]"
                  } ${index % 7 === 6 ? "border-r-0" : ""}`}
                >
                  <div className="mb-1 flex items-center justify-between">
                    <span
                      className={`grid size-6 place-items-center rounded-full text-[11px] font-semibold tabular-nums sm:size-7 sm:text-xs ${
                        isCurrentToday
                          ? "bg-[#385b43] text-white"
                          : isSelected
                            ? "bg-[#e6ede3] text-[#3f6048]"
                            : inMonth
                              ? "text-[#45534a]"
                              : "text-[#b6bcb5]"
                      }`}
                    >
                      {date.getDate()}
                    </span>
                    {bookings.length > 0 && (
                      <span className="hidden text-[10px] font-medium tabular-nums text-[#92998f] sm:inline">
                        {bookings.length}
                      </span>
                    )}
                  </div>

                  <div className="hidden flex-col gap-1 sm:flex">
                    {bookings.slice(0, 2).map((booking) => (
                      <span
                        key={`${booking.id}-${key}`}
                        className={`truncate rounded px-1.5 py-1 text-[10px] font-medium leading-none ${statusClass[booking.status]}`}
                        title={`${booking.property_name} - ${booking.full_name}`}
                      >
                        {booking.property_name}
                      </span>
                    ))}
                    {bookings.length > 2 && (
                      <span className="px-1 text-[10px] font-semibold text-[#879087]">
                        +{bookings.length - 2} more
                      </span>
                    )}
                  </div>
                  {bookings.length > 0 && (
                    <div className="mt-1 flex flex-wrap gap-1 sm:hidden" aria-hidden="true">
                      {bookings.slice(0, 4).map((booking) => (
                        <span
                          key={`${booking.id}-${key}`}
                          className={`size-1.5 rounded-full ${statusDotClass[booking.status]}`}
                        />
                      ))}
                      {bookings.length > 4 && (
                        <span className="text-[8px] font-semibold leading-[6px] text-[#879087]">
                          +{bookings.length - 4}
                        </span>
                      )}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#eff0eb] px-4 py-3 text-[11px] text-[#879087] sm:px-5">
            <span>{monthBookings.length} bookings overlap this month</span>
            <span className="inline-flex items-center gap-1.5">
              <span className="size-2 rounded-full bg-[#385b43]" aria-hidden="true" />
              Today
            </span>
          </div>
        </section>

        <aside className="grid min-w-0 gap-5 xl:sticky xl:top-5">
          <section aria-label="Selected day stays" className="overflow-hidden rounded-lg border border-[#e9e7df] bg-white shadow-[0_1px_2px_rgba(34,48,37,0.03)]">
            <div className="border-b border-[#eff0eb] p-4 sm:p-5">
              <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#879087]">Selected day</p>
              <h2 className="mt-1.5 text-lg font-semibold tracking-[-0.02em] text-[#344239]">
                {longDateFormatter.format(selectedDate)}
              </h2>
              <p className="mt-1 text-xs text-[#879087]">
                {selectedDateBookings.length} occupied {selectedDateBookings.length === 1 ? "stay" : "stays"}
              </p>
            </div>
            <div className="space-y-3 p-4 sm:p-5">
              {selectedDateBookings.length > 0 ? (
                selectedDateBookings.map((booking) => (
                  <article
                    key={`selected-${booking.id}`}
                    className="rounded-lg border border-[#ecece6] bg-[#fcfcfa] p-3.5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="truncate text-sm font-semibold text-[#344239]">{booking.property_name}</h3>
                        <p className="mt-1 flex items-center gap-1.5 truncate text-xs text-[#879087]">
                          <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
                          {booking.property_location}
                        </p>
                      </div>
                      <span className={`shrink-0 rounded-full border px-2 py-1 text-[10px] font-semibold ${statusClass[booking.status]}`}>
                        {STATUS_META[booking.status].label}
                      </span>
                    </div>
                    <div className="mt-3 flex items-center justify-between gap-3 border-t border-[#eff0eb] pt-3 text-xs">
                      <span className="truncate font-medium text-[#526056]">{booking.full_name}</span>
                      <span className="shrink-0 text-[#879087]">{formatGuestCount(booking)}</span>
                    </div>
                    <p className="mt-1 font-mono text-[10px] text-[#92998f]">{booking.booking_reference}</p>
                  </article>
                ))
              ) : (
                <div className="flex flex-col items-center px-4 py-6 text-center">
                  <span className="grid size-10 place-items-center rounded-full bg-[#f1f3ee] text-[#718071]">
                    <CalendarDays className="size-4" aria-hidden="true" />
                  </span>
                  <p className="mt-2 text-xs font-semibold text-[#526056]">No occupied stays</p>
                  <p className="mt-1 text-[11px] leading-4 text-[#92998f]">Select another date to inspect its bookings.</p>
                </div>
              )}
            </div>
          </section>

        </aside>
      </div>
    </section>
  );
}
