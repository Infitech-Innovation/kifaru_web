"use client"

import { useMemo, useState } from "react"
import Image from "next/image"
import { ChevronLeft, ChevronRight, X, Minus, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import type { AccommodationType } from "@/types/category.types"

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

type Step = "date" | "time" | "details" | "preview"

interface GuestCounts {
    adults: number
    children: number
    pets: number
}

interface BookingInfo {
    name: string
    email: string
    phone: string
    idNumber: string
}

type AccommodationOption = {
    value: AccommodationType
    label: string
}

export interface PropertyBookingModalProps {
    open: boolean
    onClose: () => void
    onConfirm: (booking: {
        property: number
        packageId?: number
        check_in: string
        check_out: string
        time: string
        nights: number
        accommodation: AccommodationType
        guests: GuestCounts
        info: BookingInfo
    }) => void
    /** Property shown on the left-hand panel */
    property: {
        id: number
        title: string
        image: string
        description: string
    }
    packageId?: number
    initialAccommodation?: AccommodationType
    initialNights?: number
    accommodationOptions?: AccommodationOption[]
    /** ISO "YYYY-MM-DD" strings that are open for check-in */
    availableDates: string[]
    /** ISO "YYYY-MM-DD" strings that are already booked / blocked */
    bookedDates: string[]
    /** Arrival time options */
    timeSlots?: string[]
}

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

const WEEKDAYS = ["S", "M", "T", "W", "T", "F", "S"]

function toISODate(y: number, m: number, d: number) {
    return `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`
}

function formatLong(iso: string) {
    const [y, m, d] = iso.split("-").map(Number)
    return new Date(y, m - 1, d).toLocaleDateString("en-US", {
        weekday: "long",
        month: "long",
        day: "numeric",
    })
}

function buildMonthGrid(year: number, month: number) {
    const first = new Date(year, month, 1)
    const startOffset = first.getDay()
    const daysInMonth = new Date(year, month + 1, 0).getDate()
    const prevDays = new Date(year, month, 0).getDate()

    const cells: { day: number; iso: string; inMonth: boolean }[] = []

    for (let i = startOffset - 1; i >= 0; i--) {
        const day = prevDays - i
        const d = new Date(year, month - 1, day)
        cells.push({ day, iso: toISODate(d.getFullYear(), d.getMonth(), day), inMonth: false })
    }
    for (let day = 1; day <= daysInMonth; day++) {
        cells.push({ day, iso: toISODate(year, month, day), inMonth: true })
    }
    while (cells.length % 7 !== 0 || cells.length < 42) {
        const idx = cells.length - (startOffset + daysInMonth)
        const d = new Date(year, month + 1, idx + 1)
        cells.push({ day: d.getDate(), iso: toISODate(d.getFullYear(), d.getMonth(), d.getDate()), inMonth: false })
        if (cells.length >= 42) break
    }
    return cells
}

const STEP_ORDER: Step[] = ["date", "time", "details", "preview"]
const STEP_LABEL: Record<Step, string> = {
    date: "Choose dates",
    time: "Choose a time",
    details: "Stay & guest details",
    preview: "Review your booking",
}

const DEFAULT_ACCOMMODATION_OPTIONS: AccommodationOption[] = [
    { value: "master_bedroom", label: "Master bedroom - en-suite" },
    { value: "full_apartment", label: "Full property" },
]

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function PropertyBookingModal({
    open,
    onClose,
    onConfirm,
    property,
    packageId,
    initialAccommodation = "master_bedroom",
    initialNights = 1,
    accommodationOptions = DEFAULT_ACCOMMODATION_OPTIONS,
    availableDates,
    bookedDates,
    timeSlots = ["12 pm", "3 pm", "6 pm"],
}: PropertyBookingModalProps) {
    const today = new Date()
    const [cursor, setCursor] = useState({ y: today.getFullYear(), m: today.getMonth() })
    const [step, setStep] = useState<Step>("date")

    const [selectedDate, setSelectedDate] = useState<string | null>(null)
    const [selectedCheckoutDate, setSelectedCheckoutDate] = useState<string | null>(null)
    const [selectedTime, setSelectedTime] = useState<string | null>(null)
    const [nights, setNights] = useState(initialNights)
    const [accommodation, setAccommodation] = useState<AccommodationType>(initialAccommodation)
    const [guests, setGuests] = useState<GuestCounts>({ adults: 1, children: 0, pets: 0 })
    const [info, setInfo] = useState<BookingInfo>({ name: "", email: "", phone: "", idNumber: "" })

    const availableSet = useMemo(() => new Set(availableDates), [availableDates])
    const bookedSet = useMemo(() => new Set(bookedDates), [bookedDates])
    const monthCells = useMemo(() => buildMonthGrid(cursor.y, cursor.m), [cursor])
    const checkoutDate = selectedCheckoutDate
    const monthLabel = new Date(cursor.y, cursor.m, 1).toLocaleDateString("en-US", {
        month: "long",
        year: "numeric",
    })

    if (!open) return null

    const stepIndex = STEP_ORDER.indexOf(step)

    const goTo = (s: Step) => setStep(s)
    const canContinueDetails =
        info.name.trim() && info.email.trim() && info.phone.trim() && info.idNumber.trim()

    const updateGuest = (key: keyof GuestCounts, delta: number) => {
        setGuests((g) => ({ ...g, [key]: Math.max(key === "adults" ? 1 : 0, g[key] + delta) }))
    }

    const daysBetween = (start: string, end: string) => {
        const [startYear, startMonth, startDay] = start.split("-").map(Number)
        const [endYear, endMonth, endDay] = end.split("-").map(Number)
        const startTime = new Date(startYear, startMonth - 1, startDay).getTime()
        const endTime = new Date(endYear, endMonth - 1, endDay).getTime()
        return Math.round((endTime - startTime) / 86400000)
    }

    const handleDateSelect = (iso: string) => {
        if (!selectedDate || selectedCheckoutDate || iso <= selectedDate) {
            setSelectedDate(iso)
            setSelectedCheckoutDate(null)
            setSelectedTime(null)
            setNights(initialNights)
            return
        }

        const selectedNights = daysBetween(selectedDate, iso)
        if (selectedNights < initialNights) return

        setSelectedCheckoutDate(iso)
        setNights(selectedNights)
        goTo("time")
    }

    const handleConfirm = () => {
        if (!selectedDate || !selectedTime || !checkoutDate) return
        onConfirm({
            property: property.id,
            packageId,
            check_in: selectedDate,
            check_out: checkoutDate,
            time: selectedTime,
            nights,
            accommodation,
            guests,
            info,
        })
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 sm:p-6 md:p-10">
            <div className="absolute inset-0" onClick={onClose} />
            <article
                className="relative z-10 flex h-full max-h-[85vh] w-full max-w-[1240px] flex-col overflow-hidden rounded-xl bg-white shadow-2xl md:flex-row"
                onClick={(e) => e.stopPropagation()}
            >
                {/* ---------------- Left: property panel ---------------- */}
                <div className="flex w-full flex-col bg-white p-8 md:w-[38%] md:p-12">
                    <div className="relative mb-6 h-48 w-full overflow-hidden rounded-lg bg-black md:h-56">
                        <Image src={property.image} alt={property.title} fill className="object-cover" priority />
                    </div>

                    <span className="text-xs font-medium uppercase tracking-[0.2em] text-[#a9895f]">
                        Book your stay
                    </span>
                    <h2 className="mt-2 font-serif text-3xl font-normal tracking-wide text-[#1c2838] md:text-4xl">
                        {property.title}
                    </h2>
                    <p className="mt-4 text-sm font-light leading-relaxed text-slate-500">
                        {property.description}
                    </p>

                    {/* progress trail */}
                    <ol className="mt-8 hidden flex-col gap-3 md:flex">
                        {STEP_ORDER.map((s, i) => (
                            <li key={s} className="flex items-center gap-3">
                                <span
                                    className={cn(
                                        "flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-xs font-medium",
                                        i < stepIndex && "border-[#FAF0D7] bg-[#FAF0D7] text-[#2b251a]",
                                        i === stepIndex && "border-[#172338] bg-[#172338] text-white",
                                        i > stepIndex && "border-slate-200 bg-white text-slate-400",
                                    )}
                                >
                                    {i + 1}
                                </span>
                                <span
                                    className={cn(
                                        "text-sm font-light",
                                        i === stepIndex ? "text-[#172338]" : "text-slate-400",
                                    )}
                                >
                                    {STEP_LABEL[s]}
                                </span>
                            </li>
                        ))}
                    </ol>
                </div>

                {/* ---------------- Right: step panel ---------------- */}
                <div className="relative flex flex-1 flex-col overflow-y-auto border-t border-slate-100 p-8 md:border-l md:border-t-0 md:p-12">
                    <button
                        type="button"
                        onClick={onClose}
                        className="absolute right-6 top-6 text-slate-400 transition hover:text-slate-700"
                        aria-label="Close"
                    >
                        <X className="size-5" />
                    </button>

                    {step !== "date" && (
                        <button
                            type="button"
                            onClick={() => goTo(STEP_ORDER[stepIndex - 1])}
                            className="mb-6 flex items-center gap-1 text-sm font-light text-[#172338]/60 transition hover:text-[#172338]"
                        >
                            <ChevronLeft className="size-4 stroke-[1.5]" />
                            {step === "time" ? "Change dates" : step === "details" ? "Change time" : "Edit details"}
                        </button>
                    )}

                    <div className="mb-6 flex items-center gap-2">
                        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#FAF0D7] text-xs font-medium text-[#2b251a]">
                            {stepIndex + 1}
                        </span>
                        <h3 className="font-serif text-xl font-normal text-[#172338]">{STEP_LABEL[step]}</h3>
                    </div>

                    {/* ---------- Step 1: Date ---------- */}
                    {step === "date" && (
                        <div className="w-full max-w-md rounded-xl border border-slate-100 p-5">
                            <div className="mb-4 flex items-center justify-between">
                                <button
                                    onClick={() => setCursor((c) => ({ y: c.m === 0 ? c.y - 1 : c.y, m: (c.m + 11) % 12 }))}
                                    className="text-slate-400 hover:text-slate-700"
                                    aria-label="Previous month"
                                >
                                    <ChevronLeft className="size-4" />
                                </button>
                                <span className="font-serif text-lg text-[#1c2838]">{monthLabel}</span>
                                <button
                                    onClick={() => setCursor((c) => ({ y: c.m === 11 ? c.y + 1 : c.y, m: (c.m + 1) % 12 }))}
                                    className="text-slate-400 hover:text-slate-700"
                                    aria-label="Next month"
                                >
                                    <ChevronRight className="size-4" />
                                </button>
                            </div>

                            <div className="mb-2 grid grid-cols-7 text-center text-xs font-medium uppercase text-slate-400">
                                {WEEKDAYS.map((w, i) => (
                                    <span key={i}>{w}</span>
                                ))}
                            </div>

                            <div className="mb-4 rounded-lg bg-[#FAF0D7]/50 px-4 py-3 text-xs font-light leading-5 text-slate-600">
                                {selectedDate && !checkoutDate
                                    ? `Now select checkout. Minimum stay is ${initialNights} night${initialNights > 1 ? "s" : ""}.`
                                    : selectedDate && checkoutDate
                                        ? `${formatLong(selectedDate)} - ${formatLong(checkoutDate)}`
                                        : "Select your check-in date, then select your checkout date."}
                            </div>

                            <div className="grid grid-cols-7 gap-1.5">
                                {monthCells.map((cell, i) => {
                                    const isAvailable = cell.inMonth && availableSet.has(cell.iso)
                                    const isBooked = cell.inMonth && bookedSet.has(cell.iso)
                                    const isSelected = selectedDate === cell.iso
                                    const isCheckout = checkoutDate === cell.iso
                                    const selectedNights =
                                        selectedDate && cell.iso > selectedDate ? daysBetween(selectedDate, cell.iso) : 0
                                    const isTooShortCheckout =
                                        selectedDate !== null &&
                                        checkoutDate === null &&
                                        cell.iso > selectedDate &&
                                        selectedNights < initialNights
                                    const isInRange =
                                        selectedDate !== null &&
                                        checkoutDate !== null &&
                                        cell.iso > selectedDate &&
                                        cell.iso < checkoutDate
                                    const disabled = !cell.inMonth || !isAvailable || isBooked || isTooShortCheckout

                                    return (
                                        <button
                                            key={cell.iso + i}
                                            disabled={disabled}
                                            onClick={() => handleDateSelect(cell.iso)}
                                            className={cn(
                                                "relative flex aspect-square flex-col items-center justify-center rounded-md text-sm transition",
                                                !cell.inMonth && "text-slate-200",
                                                cell.inMonth && !isAvailable && !isBooked && "text-slate-300",
                                                isBooked && "cursor-not-allowed text-slate-300 line-through",
                                                isTooShortCheckout && "cursor-not-allowed bg-slate-50 text-slate-300",
                                                isInRange && "bg-[#FAF0D7]/40 text-[#2b251a]",
                                                isCheckout && "border border-[#a9895f] bg-white font-medium text-[#2b251a]",
                                                isAvailable && !isSelected && !isInRange && !isCheckout && "bg-[#FAF0D7]/70 font-medium text-[#2b251a] hover:bg-[#FAF0D7]",
                                                isSelected && "bg-[#172338] font-medium text-white",
                                            )}
                                        >
                                            {cell.day}
                                            {isAvailable && !isSelected && (
                                                <span className="mt-0.5 h-1 w-1 rounded-full bg-[#a9895f]" />
                                            )}
                                        </button>
                                    )
                                })}
                            </div>

                            <div className="mt-4 flex items-center gap-4 text-xs font-light text-slate-500">
                                <span className="flex items-center gap-1.5">
                                    <span className="h-2.5 w-2.5 rounded-full bg-[#FAF0D7] ring-1 ring-[#a9895f]" /> Available
                                </span>
                                <span className="flex items-center gap-1.5">
                                    <span className="h-2.5 w-2.5 rounded-full bg-[#172338]" /> Check-in
                                </span>
                                <span className="flex items-center gap-1.5">
                                    <span className="h-2.5 w-2.5 rounded-full border border-[#a9895f]" /> Checkout
                                </span>
                            </div>
                        </div>
                    )}

                    {/* ---------- Step 2: Time ---------- */}
                    {step === "time" && selectedDate && checkoutDate && (
                        <div className="w-full max-w-md">
                            <div className="mb-6 rounded-lg bg-[#FAF0D7]/60 px-5 py-4">
                                <span className="text-xs font-medium uppercase tracking-wide text-[#8a6f4a]">Stay dates</span>
                                <p className="mt-1 font-serif text-lg text-[#1c2838]">
                                    {formatLong(selectedDate)} - {formatLong(checkoutDate)}
                                </p>
                                <p className="mt-1 text-xs font-light text-slate-500">
                                    {nights} night{nights > 1 ? "s" : ""}
                                </p>
                            </div>

                            <p className="mb-3 text-sm font-light text-slate-500">Arrival time</p>
                            <div className="flex flex-wrap gap-3">
                                {timeSlots.map((t) => (
                                    <button
                                        key={t}
                                        onClick={() => {
                                            setSelectedTime(t)
                                            goTo("details")
                                        }}
                                        className={cn(
                                            "rounded-full border px-6 py-2.5 text-sm font-normal transition",
                                            selectedTime === t
                                                ? "border-[#172338] bg-[#172338] text-white"
                                                : "border-slate-200 bg-white text-slate-700 hover:border-[#a9895f]",
                                        )}
                                    >
                                        {t}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* ---------- Step 3: Details ---------- */}
                    {step === "details" && selectedDate && checkoutDate && selectedTime && (
                        <div className="w-full max-w-lg">
                            <div className="mb-6 rounded-lg bg-[#FAF0D7]/60 px-5 py-4">
                                <span className="text-xs font-medium uppercase tracking-wide text-[#8a6f4a]">Selected</span>
                                <p className="mt-1 font-serif text-lg text-[#1c2838]">
                                    {formatLong(selectedDate)} - {formatLong(checkoutDate)} at {selectedTime}
                                </p>
                            </div>

                            {/* Accommodation type */}
                            <label className="mb-1.5 block text-sm font-normal text-[#172338]">
                                Accommodation type <span className="text-[#a9895f]">*</span>
                            </label>
                            <select
                                value={accommodation}
                                onChange={(e) => setAccommodation(e.target.value as AccommodationType)}
                                className="mb-5 w-full rounded-lg border border-slate-200 px-4 py-2.5 text-sm text-slate-700 focus:border-[#a9895f] focus:outline-none"
                            >
                                {accommodationOptions.map((option) => (
                                    <option key={option.value} value={option.value}>
                                        {option.label}
                                    </option>
                                ))}
                            </select>

                            <div className="mb-5 grid gap-3 sm:grid-cols-3">
                                <div className="rounded-lg border border-slate-200 px-4 py-3">
                                    <p className="text-xs font-medium uppercase tracking-wide text-slate-400">Check-in</p>
                                    <p className="mt-1 text-sm text-[#172338]">{formatLong(selectedDate)}</p>
                                </div>
                                <div className="rounded-lg border border-slate-200 px-4 py-3">
                                    <p className="text-xs font-medium uppercase tracking-wide text-slate-400">Checkout</p>
                                    <p className="mt-1 text-sm text-[#172338]">{formatLong(checkoutDate)}</p>
                                </div>
                                <div className="rounded-lg border border-slate-200 px-4 py-3">
                                    <p className="text-xs font-medium uppercase tracking-wide text-slate-400">Nights</p>
                                    <p className="mt-1 text-sm text-[#172338]">{nights}</p>
                                </div>
                            </div>

                            {/* Guests */}
                            <p className="mb-2 text-sm font-normal text-[#172338]">Guests</p>
                            <div className="mb-6 flex flex-col gap-3 rounded-lg border border-slate-200 p-4">
                                {([
                                    ["adults", "Adults", "Ages 13+"],
                                    ["children", "Children", "Ages 2–12"],
                                    ["pets", "Pets", "Bringing an animal?"],
                                ] as [keyof GuestCounts, string, string][]).map(([key, label, hint]) => (
                                    <div key={key} className="flex items-center justify-between">
                                        <div>
                                            <p className="text-sm text-slate-700">{label}</p>
                                            <p className="text-xs font-light text-slate-400">{hint}</p>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <button
                                                type="button"
                                                onClick={() => updateGuest(key, -1)}
                                                className="flex size-7 items-center justify-center rounded-full border border-slate-200 text-slate-500 hover:border-[#a9895f]"
                                            >
                                                <Minus className="size-3.5" />
                                            </button>
                                            <span className="w-4 text-center text-sm text-slate-700">{guests[key]}</span>
                                            <button
                                                type="button"
                                                onClick={() => updateGuest(key, 1)}
                                                className="flex size-7 items-center justify-center rounded-full border border-slate-200 text-slate-500 hover:border-[#a9895f]"
                                            >
                                                <Plus className="size-3.5" />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {/* Booking info */}
                            <p className="mb-2 text-sm font-normal text-[#172338]">Your details</p>
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <input
                                    placeholder="Full name *"
                                    value={info.name}
                                    onChange={(e) => setInfo((f) => ({ ...f, name: e.target.value }))}
                                    className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm focus:border-[#a9895f] focus:outline-none"
                                />
                                <input
                                    placeholder="Email *"
                                    type="email"
                                    value={info.email}
                                    onChange={(e) => setInfo((f) => ({ ...f, email: e.target.value }))}
                                    className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm focus:border-[#a9895f] focus:outline-none"
                                />
                                <input
                                    placeholder="Phone *"
                                    value={info.phone}
                                    onChange={(e) => setInfo((f) => ({ ...f, phone: e.target.value }))}
                                    className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm focus:border-[#a9895f] focus:outline-none"
                                />
                                <input
                                    placeholder="ID / Passport number *"
                                    value={info.idNumber}
                                    onChange={(e) => setInfo((f) => ({ ...f, idNumber: e.target.value }))}
                                    className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm focus:border-[#a9895f] focus:outline-none"
                                />
                            </div>

                            <Button
                                type="button"
                                disabled={!canContinueDetails}
                                onClick={() => goTo("preview")}
                                className={cn(
                                    "mt-6 h-12 w-full rounded-lg text-sm font-normal transition",
                                    canContinueDetails
                                        ? "bg-[#FAF0D7] text-[#2b251a] hover:bg-[#F5E5C0]"
                                        : "cursor-not-allowed bg-slate-100 text-slate-400",
                                )}
                            >
                                Review booking
                            </Button>
                        </div>
                    )}

                    {/* ---------- Step 4: Preview ---------- */}
                    {step === "preview" && selectedDate && selectedTime && checkoutDate && (
                        <div className="w-full max-w-lg">
                            <div className="divide-y divide-slate-100 rounded-lg border border-slate-200">
                                <PreviewRow label="Property" value={property.title} onEdit={() => goTo("details")} />
                                <PreviewRow label="Check-in" value={`${formatLong(selectedDate)} - ${selectedTime}`} onEdit={() => goTo("date")} />
                                <PreviewRow label="Checkout" value={formatLong(checkoutDate)} onEdit={() => goTo("date")} />
                                <PreviewRow label="Length of stay" value={`${nights} night${nights > 1 ? "s" : ""}`} onEdit={() => goTo("details")} />
                                <PreviewRow
                                    label="Accommodation"
                                    value={accommodationOptions.find((option) => option.value === accommodation)?.label ?? accommodation}
                                    onEdit={() => goTo("details")}
                                />
                                <PreviewRow
                                    label="Guests"
                                    value={`${guests.adults} adult${guests.adults > 1 ? "s" : ""}${guests.children ? `, ${guests.children} child${guests.children > 1 ? "ren" : ""}` : ""}${guests.pets ? `, ${guests.pets} pet${guests.pets > 1 ? "s" : ""}` : ""}`}
                                    onEdit={() => goTo("details")}
                                />
                                <PreviewRow label="Guest name" value={info.name} onEdit={() => goTo("details")} />
                                <PreviewRow label="Email" value={info.email} onEdit={() => goTo("details")} />
                                <PreviewRow label="Phone" value={info.phone} onEdit={() => goTo("details")} />
                                <PreviewRow label="ID / Passport" value={info.idNumber} onEdit={() => goTo("details")} />
                            </div>

                            <div className="mt-8 flex flex-col gap-3">
                                <Button
                                    type="button"
                                    onClick={handleConfirm}
                                    className="inline-flex h-12 w-full items-center justify-center rounded-lg bg-[#172338] text-sm font-normal text-white transition hover:bg-[#233150]"
                                >
                                    Confirm & Proceed to Payment
                                </Button>
                                <button
                                    type="button"
                                    onClick={() => goTo("details")}
                                    className="text-center text-sm font-light text-slate-500 transition hover:text-slate-800"
                                >
                                    Back to edit
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </article>
        </div>
    )
}

/* ------------------------------------------------------------------ */
/*  Small subcomponents                                                */
/* ------------------------------------------------------------------ */

function PreviewRow({ label, value, onEdit }: { label: string; value: string; onEdit: () => void }) {
    return (
        <div className="flex items-center justify-between gap-4 px-5 py-3.5">
            <div>
                <p className="text-xs font-medium uppercase tracking-wide text-slate-400">{label}</p>
                <p className="mt-0.5 text-sm text-[#172338]">{value || "—"}</p>
            </div>
            <button type="button" onClick={onEdit} className="shrink-0 text-xs font-light text-[#a9895f] underline-offset-2 hover:underline">
                Edit
            </button>
        </div>
    )
}
