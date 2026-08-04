"use client";

import {
    CalendarCheck,
    CalendarDays,
    ChevronLeft,
    ChevronRight,
    Circle,
    Clock,
    MapPin,
    Users,
} from "lucide-react";
import { useMemo, useState } from "react";
import { BOOKINGS, STATUS_META, type Booking } from "@/data/bookings";

const dayFormatter = new Intl.DateTimeFormat("en-US", { weekday: "short" });
const monthFormatter = new Intl.DateTimeFormat("en-US", {
    month: "long",
    year: "numeric",
});
const compactDateFormatter = new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
});

const statusClass: Record<Booking["status"], string> = {
    pending: "bg-amber-100/80 text-amber-900 border border-amber-200/50",
    confirmed: "bg-emerald-100/80 text-emerald-900 border border-emerald-200/50",
    completed: "bg-slate-100 text-slate-700 border border-slate-200",
    cancelled: "bg-rose-100/80 text-rose-900 border border-rose-200/50",
};

type CalendarFilter = "all" | Booking["status"];

const calendarFilters: { label: string; value: CalendarFilter }[] = [
    { label: "All", value: "all" },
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

export default function AdminCalendarPage() {
    const [visibleMonth, setVisibleMonth] = useState(
        () => new Date(2026, 7, 1),
    );
    const [selectedDate, setSelectedDate] = useState(() => new Date(2026, 7, 2));
    const [filter, setFilter] = useState<CalendarFilter>("all");

    const today = useMemo(() => new Date(2026, 7, 2), []);
    const monthDays = useMemo(() => getMonthDays(visibleMonth), [visibleMonth]);
    const monthBookings = useMemo(
        () =>
            BOOKINGS.filter((booking) => overlapsMonth(booking, visibleMonth))
                .filter((booking) => filter === "all" || booking.status === filter)
                .sort(
                    (a, b) =>
                        parseDate(a.check_in).getTime() - parseDate(b.check_in).getTime(),
                ),
        [filter, visibleMonth],
    );

    const bookedByDate = useMemo(() => {
        const map = new Map<string, Booking[]>();

        for (const booking of BOOKINGS) {
            if (booking.status === "cancelled") continue;
            if (filter !== "all" && booking.status !== filter) continue;

            for (const key of eachBookedNight(booking)) {
                map.set(key, [...(map.get(key) ?? []), booking]);
            }
        }

        return map;
    }, [filter]);

    const selectedDateBookings = bookedByDate.get(dateKey(selectedDate)) ?? [];
    const activeMonthBookedNights = monthDays.filter(
        (date) => isSameMonth(date, visibleMonth) && bookedByDate.has(dateKey(date)),
    ).length;
    const confirmedBookings = monthBookings.filter(
        (booking) => booking.status === "confirmed",
    ).length;
    const pendingBookings = monthBookings.filter(
        (booking) => booking.status === "pending",
    ).length;

    function changeMonth(offset: number) {
        setVisibleMonth(
            (month) => new Date(month.getFullYear(), month.getMonth() + offset, 1),
        );
    }

    function showToday() {
        setVisibleMonth(new Date(today.getFullYear(), today.getMonth(), 1));
        setSelectedDate(today);
    }

    return (
        <section className="mx-auto max-w-7xl font-sans text-slate-900">
            <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
                <div>
                    <p className="mb-2 font-mono text-xs uppercase tracking-[0.12em] text-[var(--kifaru-accent)]">
                        Admin
                    </p>
                    <h1 className="m-0 font-serif text-4xl font-medium text-[var(--kifaru-primary)]">
                        Booking Calendar
                    </h1>
                    <p className="mt-2 text-sm text-[var(--kifaru-body)]">
                        Review occupied nights, arrivals, departures, and pending stays.
                    </p>
                </div>

                <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white p-1 shadow-sm">
                    <button
                        type="button"
                        aria-label="Previous month"
                        onClick={() => changeMonth(-1)}
                        className="grid h-10 w-10 place-items-center rounded-md text-[var(--kifaru-primary)] transition hover:bg-[var(--kifaru-surface)]"
                    >
                        <ChevronLeft className="h-5 w-5" />
                    </button>
                    <div className="min-w-44 text-center font-serif text-xl font-semibold">
                        {monthFormatter.format(visibleMonth)}
                    </div>
                    <button
                        type="button"
                        aria-label="Next month"
                        onClick={() => changeMonth(1)}
                        className="grid h-10 w-10 place-items-center rounded-md text-[var(--kifaru-primary)] transition hover:bg-[var(--kifaru-surface)]"
                    >
                        <ChevronRight className="h-5 w-5" />
                    </button>
                </div>
            </div>

            <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white p-2 shadow-sm">
                <div className="flex flex-wrap gap-1.5">
                    {calendarFilters.map((item) => (
                        <button
                            key={item.value}
                            type="button"
                            onClick={() => setFilter(item.value)}
                            className={[
                                "rounded-md px-3 py-2 text-sm font-semibold transition",
                                filter === item.value
                                    ? "bg-[var(--kifaru-primary)] text-white"
                                    : "text-[var(--kifaru-body)] hover:bg-[var(--kifaru-surface)] hover:text-[var(--kifaru-primary)]",
                            ].join(" ")}
                        >
                            {item.label}
                        </button>
                    ))}
                </div>

                <button
                    type="button"
                    onClick={showToday}
                    className="inline-flex items-center gap-2 rounded-md border border-slate-200 px-3 py-2 text-sm font-semibold text-[var(--kifaru-primary)] transition hover:bg-[var(--kifaru-surface)]"
                >
                    <CalendarDays className="h-4 w-4 text-[var(--kifaru-accent)]" />
                    Today
                </button>
            </div>

            <div className="mb-5 grid gap-3 md:grid-cols-3">
                {[
                    {
                        label: "Booked nights",
                        value: activeMonthBookedNights,
                        icon: CalendarCheck,
                    },
                    { label: "Confirmed stays", value: confirmedBookings, icon: Circle },
                    { label: "Pending requests", value: pendingBookings, icon: Users },
                ].map(({ label, value, icon: Icon }) => (
                    <article
                        key={label}
                        className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm"
                    >
                        <Icon className="h-5 w-5 text-[var(--kifaru-accent)]" />
                        <p className="mt-4 font-serif text-4xl font-semibold text-[var(--kifaru-primary)]">
                            {value}
                        </p>
                        <p className="mt-1 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--kifaru-body)]">
                            {label}
                        </p>
                    </article>
                ))}
            </div>

            <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
                {/* Modern Clean Calendar Grid */}
                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                    {/* Header Bar */}
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-6 py-4 bg-white">
                        <div>
                            <h2 className="font-serif text-xl font-bold text-slate-900">
                                {monthFormatter.format(visibleMonth)}
                            </h2>
                            <p className="mt-0.5 text-xs text-slate-500">
                                Select a day to inspect its occupied stays.
                            </p>
                        </div>
                        <div className="flex flex-wrap gap-3 text-xs text-slate-600">
                            {calendarFilters.slice(1).map((item) => (
                                <span key={item.value} className="inline-flex items-center gap-1.5">
                                    <span
                                        className={[
                                            "h-2.5 w-2.5 rounded-full border",
                                            statusClass[item.value as Booking["status"]],
                                        ].join(" ")}
                                    />
                                    {item.label}
                                </span>
                            ))}
                        </div>
                    </div>

                    {/* Weekday Row */}
                    <div className="grid grid-cols-7 border-b border-slate-200 bg-white">
                        {monthDays.slice(0, 7).map((date) => (
                            <div
                                key={dayFormatter.format(date)}
                                className="py-3 text-center text-xs font-semibold text-slate-500"
                            >
                                {dayFormatter.format(date)}
                            </div>
                        ))}
                    </div>

                    {/* Days Grid */}
                    <div className="grid grid-cols-7 border-b border-slate-200">
                        {monthDays.map((date, idx) => {
                            const key = dateKey(date);
                            const bookings = bookedByDate.get(key) ?? [];
                            const inMonth = isSameMonth(date, visibleMonth);
                            const isSelected = dateKey(selectedDate) === key;
                            const isCurrentToday = isSameDay(date, today);

                            return (
                                <button
                                    type="button"
                                    onClick={() => setSelectedDate(date)}
                                    key={key}
                                    className={[
                                        "group relative min-h-[110px] border-b border-r border-slate-200 p-2 text-left transition",
                                        inMonth ? "bg-white" : "bg-slate-50/60 text-slate-400",
                                        isSelected ? "bg-emerald-50/30" : "hover:bg-slate-50/80",
                                        (idx + 1) % 7 === 0 ? "border-r-0" : "",
                                    ].join(" ")}
                                >
                                    <div className="mb-1 flex items-center justify-between">
                                        <span
                                            className={[
                                                "inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-medium",
                                                isCurrentToday
                                                    ? "bg-slate-900 font-bold text-white"
                                                    : inMonth
                                                        ? "text-slate-900"
                                                        : "text-slate-400",
                                            ].join(" ")}
                                        >
                                            {date.getDate()}
                                        </span>
                                    </div>

                                    {/* Booking Pill Chips */}
                                    <div className="flex flex-col gap-1">
                                        {bookings.slice(0, 2).map((booking) => (
                                            <div
                                                key={`${booking.id}-${key}`}
                                                className={[
                                                    "truncate rounded-md px-2 py-0.5 text-[11px] font-medium leading-tight",
                                                    statusClass[booking.status],
                                                ].join(" ")}
                                                title={`${booking.property_name} - ${booking.full_name}`}
                                            >
                                                {booking.property_name}
                                            </div>
                                        ))}
                                        {bookings.length > 2 && (
                                            <span className="px-1 text-[10px] font-semibold text-slate-400">
                                                +{bookings.length - 2} more
                                            </span>
                                        )}
                                    </div>
                                </button>
                            );
                        })}
                    </div>
                </div>

                <aside className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
                    <div className="mb-5 rounded-lg border border-slate-200 bg-[var(--kifaru-primary)] p-4 text-white">
                        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--kifaru-accent)]">
                            Selected Day
                        </p>
                        <h2 className="mt-2 font-serif text-3xl font-semibold">
                            {compactDateFormatter.format(selectedDate)}
                        </h2>
                        <p className="mt-1 text-sm text-white/65">
                            {selectedDateBookings.length} occupied stays
                        </p>
                    </div>

                    {selectedDateBookings.length > 0 ? (
                        <div className="mb-6 space-y-2">
                            {selectedDateBookings.map((booking) => (
                                <article
                                    key={`selected-${booking.id}`}
                                    className="rounded-lg border border-slate-200 bg-[var(--kifaru-surface)] p-3"
                                >
                                    <p className="font-serif text-lg font-semibold text-[var(--kifaru-primary)]">
                                        {booking.property_name}
                                    </p>
                                    <p className="mt-1 text-xs text-[var(--kifaru-body)]">
                                        {booking.full_name} &middot; {booking.number_of_guests} guests
                                    </p>
                                </article>
                            ))}
                        </div>
                    ) : (
                        <p className="mb-6 rounded-lg border border-dashed border-slate-300 bg-[var(--kifaru-surface)] p-4 text-sm text-[var(--kifaru-body)]">
                            No active bookings on this date.
                        </p>
                    )}

                    <div className="mb-5 flex items-center justify-between gap-3">
                        <div>
                            <h2 className="font-serif text-2xl font-semibold text-[var(--kifaru-primary)]">
                                Month Agenda
                            </h2>
                            <p className="mt-1 text-xs text-[var(--kifaru-body)]">
                                {monthBookings.length} bookings touching this month
                            </p>
                        </div>
                    </div>

                    <div className="space-y-3">
                        {monthBookings.map((booking) => (
                            <article
                                key={booking.id}
                                className="rounded-lg border border-slate-200 bg-[var(--kifaru-surface)] p-4"
                            >
                                <div className="mb-3 flex items-start justify-between gap-3">
                                    <div>
                                        <p className="font-serif text-lg font-semibold leading-tight text-[var(--kifaru-primary)]">
                                            {booking.property_name}
                                        </p>
                                        <p className="mt-1 flex items-center gap-1.5 text-xs text-[var(--kifaru-body)]">
                                            <MapPin className="h-3.5 w-3.5 text-[var(--kifaru-accent)]" />
                                            {booking.property_location}
                                        </p>
                                    </div>
                                    <span
                                        className={[
                                            "rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em]",
                                            statusClass[booking.status],
                                        ].join(" ")}
                                    >
                                        {STATUS_META[booking.status].label}
                                    </span>
                                </div>

                                <div className="grid grid-cols-2 gap-2 border-t border-slate-200 pt-3 text-xs text-[var(--kifaru-body)]">
                                    <span>
                                        <Clock className="mb-1 h-3.5 w-3.5 text-[var(--kifaru-accent)]" />
                                        <strong className="block text-[var(--kifaru-primary)]">
                                            {compactDateFormatter.format(parseDate(booking.check_in))}
                                        </strong>
                                        Check-in
                                    </span>
                                    <span>
                                        <Clock className="mb-1 h-3.5 w-3.5 text-[var(--kifaru-accent)]" />
                                        <strong className="block text-[var(--kifaru-primary)]">
                                            {compactDateFormatter.format(parseDate(booking.check_out))}
                                        </strong>
                                        Check-out
                                    </span>
                                </div>

                                <p className="mt-3 text-sm font-semibold text-[var(--kifaru-primary)]">
                                    {booking.full_name}
                                </p>
                                <p className="mt-1 text-xs text-[var(--kifaru-body)]">
                                    {booking.number_of_guests} guests &middot; {booking.booking_reference}
                                </p>
                            </article>
                        ))}
                    </div>
                </aside>
            </div>
        </section>
    );
}