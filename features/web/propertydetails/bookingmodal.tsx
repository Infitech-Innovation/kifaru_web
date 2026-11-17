"use client"

import { useRef, useState, type FormEvent } from "react"
import { ChevronLeft, X, Minus, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import type { AccommodationType } from "@/types/category.types"
import BookingDatePicker from "./booking-date-picker"
import { useUser } from "@/store/useAuthStore"
import { useCalculateBookingPrice } from "@/hooks/useBookingPrice"
import { bookingDetailsSchema, validateBookingDates } from "./booking-validation"
import { bookingApiError } from "./booking-api-error"
import BookingReview from "./booking-review"

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

type Step = "date" | "details" | "preview"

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
    variant?: "modal" | "page"
    isSubmitting?: boolean
    errorMessage?: string
    open: boolean
    onClose: () => void
    onConfirm: (booking: {
        property: number
        packageId?: number
        promo_code?: string
        check_in: string
        check_out: string
        nights: number
        accommodation: AccommodationType
        guests: GuestCounts
        info: BookingInfo
    }) => void
    /** Property shown on the left-hand panel */
    property: {
        id: number
        maxGuests: number | null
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
}

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

function formatLong(iso: string) {
    const [y, m, d] = iso.split("-").map(Number)
    return new Date(y, m - 1, d).toLocaleDateString("en-US", {
        weekday: "long",
        month: "long",
        day: "numeric",
    })
}

const STEP_ORDER: Step[] = ["date", "details", "preview"]
const STEP_LABEL: Record<Step, string> = {
    date: "Choose dates",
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
    variant = "modal",
    isSubmitting = false,
    errorMessage,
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
}: PropertyBookingModalProps) {
    const [step, setStep] = useState<Step>("date")

    const [selectedDate, setSelectedDate] = useState<string | null>(null)
    const [selectedCheckoutDate, setSelectedCheckoutDate] = useState<string | null>(null)
    const accommodation = initialAccommodation
    const [guests, setGuests] = useState<GuestCounts>({ adults: 1, children: 0, pets: 0 })
    const user = useUser()
    const [infoEdits, setInfo] = useState<Partial<BookingInfo>>({})
    const [touched, setTouched] = useState<Partial<Record<keyof BookingInfo, boolean>>>({})
    const [reviewAttempted, setReviewAttempted] = useState(false)
    const [guestChanged, setGuestChanged] = useState(false)
    const info: BookingInfo = {
        name: user ? `${user.first_name || ""} ${user.last_name || ""}`.trim() : "",
        email: user?.email || "",
        phone: user?.phone_number || "",
        idNumber: "",
        ...infoEdits,
    }
    const headingRef = useRef<HTMLHeadingElement>(null)

    const checkoutDate = selectedCheckoutDate
    const maxGuests = Math.max(1, property.maxGuests ?? 1)
    const totalGuests = guests.adults + guests.children
    const guestLimitReached = totalGuests >= maxGuests
    const dates = validateBookingDates(selectedDate, checkoutDate, Math.max(1, initialNights), availableDates, bookedDates)
    const nights = dates.nights
    const validation = bookingDetailsSchema.safeParse({ ...info, accommodation, adults: guests.adults, children: guests.children })
    const fieldErrors: Record<string, string> = {}
    if (!validation.success) validation.error.issues.forEach((issue) => { fieldErrors[String(issue.path[0])] ??= issue.message })
    if (totalGuests > maxGuests) fieldErrors.adults = `This property accommodates up to ${maxGuests} guests.`
    const detailsValid = validation.success && totalGuests <= maxGuests
    const price = useCalculateBookingPrice(open && dates.valid && detailsValid ? {
        property: property.id,
        check_in: selectedDate!,
        check_out: checkoutDate!,
        accommodation_type: accommodation,
        number_of_guests: totalGuests,
        phone: info.phone.trim(),
    } : undefined)
    const priceReady = detailsValid && dates.valid && !!price.data && !price.isFetching && !price.isError

    if (!open) return null

    const stepIndex = STEP_ORDER.indexOf(step)

    const goTo = (s: Step) => {
        setStep(s)
        requestAnimationFrame(() => headingRef.current?.focus())
    }
    const canContinueDetails = priceReady && !isSubmitting
    const reviewBusy = price.isFetching || isSubmitting

    const handleReview = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        setReviewAttempted(true)
        if (canContinueDetails) goTo("preview")
        else {
            const form = event.currentTarget
            requestAnimationFrame(() => form.querySelector<HTMLInputElement>('input[aria-invalid="true"]')?.focus())
        }
    }

    const updateGuest = (key: "adults" | "children", delta: number) => {
        setGuestChanged(true)
        setGuests((g) => {
            if (delta > 0 && g.adults + g.children >= maxGuests) return g
            return { ...g, [key]: Math.max(key === "adults" ? 1 : 0, g[key] + delta) }
        })
    }

    const handleConfirm = (promoCode?: string) => {
        if (!selectedDate || !checkoutDate || !priceReady || !validation.success || isSubmitting) return
        onConfirm({
            property: property.id,
            packageId,
            ...(promoCode ? { promo_code: promoCode } : {}),
            check_in: selectedDate,
            check_out: checkoutDate,
            nights,
            accommodation,
            guests,
            info: { name: validation.data.name, email: validation.data.email, phone: validation.data.phone, idNumber: validation.data.idNumber },
        })
    }

    const field = (key: keyof BookingInfo, placeholder: string, type = "text", required = true) => {
        const error = (touched[key] || reviewAttempted) ? fieldErrors[key] : undefined
        return (
            <div className="min-w-0">
                <input
                    aria-label={placeholder.replace(" *", "")}
                    placeholder={placeholder}
                    type={type}
                    required={required}
                    maxLength={key === "name" ? 100 : key === "email" ? 255 : key === "phone" ? 20 : 50}
                    autoComplete={{ name: "name", email: "email", phone: "tel", idNumber: "off" }[key]}
                    value={info[key]}
                    onChange={(event) => setInfo((previous) => ({ ...previous, [key]: event.target.value }))}
                    onBlur={() => setTouched((previous) => ({ ...previous, [key]: true }))}
                    aria-invalid={!!error}
                    aria-describedby={error ? `booking-error-${key}` : undefined}
                    className={cn("w-full rounded-lg border px-4 py-2.5 text-sm focus:outline-none", error ? "border-red-600 focus:border-red-600" : "border-slate-200 focus:border-[#a9895f]")}
                />
                {error && <p id={`booking-error-${key}`} className="mt-1 text-xs text-red-600" role="alert">{error}</p>}
            </div>
        )
    }
    const pricingStatus = (
        <div aria-live="polite" className="mt-4 text-sm text-[#172338]">
            {step === "preview" && !detailsValid && <p role="alert" className="text-red-600">Your guest details need attention. Select Edit details to correct the highlighted errors.</p>}
            {price.fetchStatus === "paused" && <p role="alert" className="text-red-600">Price calculation is waiting for a connection. Please reconnect to continue.</p>}
            {price.isFetching && <p role="status">Calculating price...</p>}
            {priceReady && price.data && (
                <div className="flex flex-wrap items-baseline justify-between gap-3 py-3">
                    <span className="text-lg text-slate-600 sm:text-xl">{price.data.total_nights} nights</span>
                    <strong className="font-serif text-3xl font-semibold leading-tight text-[#172338] sm:text-4xl">{new Intl.NumberFormat("en", { style: "currency", currency: "EUR" }).format(Number(price.data.total_amount))}</strong>
                </div>
            )}
            {price.isError && <div role="alert" className="text-red-600"><p>{bookingApiError(price.error, "We couldn't calculate your price. Please try again.")}</p><button type="button" className="mt-2 underline" onClick={() => void price.refetch()}>Retry price</button></div>}
        </div>
    )

    if (step === "preview" && selectedDate && checkoutDate) {
        const reviewError = errorMessage || dates.error || (!detailsValid ? "Your guest details need attention. Go back to your booking to correct them." : undefined)
            || (price.isError ? bookingApiError(price.error, "We couldn't calculate your price. Please try again.") : undefined)
            || (price.fetchStatus === "paused" ? "Please reconnect to refresh the price before continuing." : undefined)
        return <BookingReview
            booking={{ property_name: property.title, destination: property.title, accommodation_type: accommodation, check_in: selectedDate, check_out: checkoutDate, nights, number_of_adults: guests.adults, number_of_children: guests.children, guest: { fullName: info.name.trim(), email: info.email.trim(), phone: info.phone.trim(), idNumber: info.idNumber.trim() }, pricing: price.isError ? undefined : price.data }}
            accommodationLabel={accommodationOptions.find((option) => option.value === accommodation)?.label}
            onBack={() => goTo("details")}
            onConfirm={handleConfirm}
            isPending={isSubmitting}
            isCalculating={price.isFetching}
            canConfirm={priceReady}
            errorMessage={reviewError}
            onRetryPrice={price.isError ? () => { void price.refetch() } : undefined}
        />
    }

    return (
        <div className={variant === "page" ? "mx-auto w-full max-w-[1240px]" : "fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 sm:p-6 md:p-10"}>
            {variant === "modal" && <div className="absolute inset-0" onClick={onClose} />}
            <article
                className={cn("relative flex w-full flex-col overflow-hidden rounded-xl bg-white md:flex-row", variant === "page" ? "border border-slate-200 shadow-sm" : "z-10 h-full max-h-[85vh] max-w-[1240px] shadow-2xl")}
                onClick={(e) => e.stopPropagation()}
            >
                {/* ---------------- Left: property panel ---------------- */}
                <div className="flex w-full flex-col bg-white p-8 md:w-[38%] md:p-12">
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
                    {variant === "modal" && <button
                        type="button"
                        onClick={onClose}
                        className="absolute right-6 top-6 text-slate-400 transition hover:text-slate-700"
                        aria-label="Close"
                    >
                        <X className="size-5" />
                    </button>}

                    {step !== "date" && (
                        <button
                            type="button"
                            onClick={() => goTo(STEP_ORDER[stepIndex - 1])}
                            className="mb-6 flex items-center gap-1 text-sm font-light text-[#172338]/60 transition hover:text-[#172338]"
                        >
                            <ChevronLeft className="size-4 stroke-[1.5]" />
                            {step === "details" ? "Change dates" : "Edit details"}
                        </button>
                    )}

                    <div className="mb-6 flex items-center gap-2">
                        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#FAF0D7] text-xs font-medium text-[#2b251a]">
                            {stepIndex + 1}
                        </span>
                        <h3 ref={headingRef} tabIndex={-1} className="font-serif text-xl font-normal text-[#172338] focus:outline-none">{STEP_LABEL[step]}</h3>
                    </div>

                    {/* ---------- Step 1: Date ---------- */}
                    {step === "date" && (
                        <BookingDatePicker
                            checkIn={selectedDate}
                            checkOut={checkoutDate}
                            availableDates={availableDates}
                            bookedDates={bookedDates}
                            minNights={Math.max(1, initialNights)}
                            onChange={(checkIn, checkOut) => {
                                setSelectedDate(checkIn)
                                setSelectedCheckoutDate(checkOut)
                            }}
                            onContinue={() => goTo("details")}
                            onCancel={onClose}
                        />
                    )}

                    {/* ---------- Step 2: Details ---------- */}
                    {step === "details" && selectedDate && checkoutDate && (
                        <form onSubmit={handleReview} noValidate className="w-full max-w-2xl">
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
                            <p className="mb-3 text-xs text-slate-500">Up to {maxGuests} guest{maxGuests === 1 ? "" : "s"} in total.</p>
                            {guestLimitReached && (guestChanged || reviewAttempted) && <p role="status" className="mb-3 text-xs text-red-600">Maximum of {maxGuests} guest{maxGuests === 1 ? "" : "s"} reached. Remove a guest before adding another.</p>}
                            <div className="mb-6 flex flex-col gap-3 rounded-lg border border-slate-200 p-4">
                                {([
                                    ["adults", "Adults"],
                                    ["children", "Children"],
                                ] as ["adults" | "children", string][]).map(([key, label]) => (
                                    <div key={key} className="flex items-center justify-between">
                                        <div>
                                            <p className="text-sm text-slate-700">{label}</p>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <button
                                                type="button"
                                                aria-label={`Remove ${key === "adults" ? "adult" : "child"}`}
                                                disabled={guests[key] <= (key === "adults" ? 1 : 0)}
                                                onClick={() => updateGuest(key, -1)}
                                                className="flex size-7 items-center justify-center rounded-full border border-slate-200 text-slate-500 enabled:hover:border-[#a9895f] disabled:cursor-not-allowed disabled:opacity-40"
                                            >
                                                <Minus className="size-3.5" />
                                            </button>
                                            <span className="w-4 text-center text-sm text-slate-700">{guests[key]}</span>
                                            <button
                                                type="button"
                                                aria-label={`Add ${key === "adults" ? "adult" : "child"}`}
                                                disabled={guestLimitReached}
                                                onClick={() => updateGuest(key, 1)}
                                                className="flex size-7 items-center justify-center rounded-full border border-slate-200 text-slate-500 enabled:hover:border-[#a9895f] disabled:cursor-not-allowed disabled:opacity-40"
                                            >
                                                <Plus className="size-3.5" />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {/* <fieldset className="mt-1 border-t border-slate-100 pt-3">
                                    <legend className="text-sm text-slate-700">Pets</legend>
                                    <div className="flex flex-wrap items-center justify-between gap-3">
                                        <p className="text-xs font-light text-slate-400">Bringing an animal?</p>
                                        <div className="flex items-center gap-4">
                                            {([{ label: "Yes", value: 1 }, { label: "No", value: 0 }]).map((option) => (
                                                <label key={option.value} className="flex cursor-pointer items-center gap-2 text-sm text-slate-700">
                                                    <input
                                                        type="radio"
                                                        name="booking-pets"
                                                        value={option.value}
                                                        checked={guests.pets === option.value}
                                                        onChange={() => setGuests((previous) => ({ ...previous, pets: option.value }))}
                                                        className="size-4 accent-[#172338]"
                                                    />
                                                    {option.label}
                                                </label>
                                            ))}
                                        </div>
                                    </div>
                                </fieldset> */}

                            {/* Booking info */}
                            <p className="mb-2 text-sm font-normal text-[#172338]">Your details</p>
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                {field("name", "Full name *")}
                                {field("email", "Email *", "email")}
                                {field("phone", "Phone *", "tel")}
                                {field("idNumber", "ID / Passport number", "text", false)}
                            </div>
                            {dates.error && <p className="mt-4 text-sm text-red-600" role="alert">{dates.error}</p>}
                            {fieldErrors.adults && <p className="mt-4 text-sm text-red-600" role="alert">{fieldErrors.adults}</p>}
                            {pricingStatus}

                            <Button
                                type="submit"
                                disabled={reviewBusy}
                                className={cn(
                                    "mt-6 h-12 w-full rounded-lg text-sm font-normal transition",
                                    !reviewBusy
                                        ? "bg-[#FAF0D7] text-[#2b251a] hover:bg-[#F5E5C0]"
                                        : "cursor-not-allowed bg-slate-100 text-slate-400",
                                )}
                            >
                                {price.isFetching ? "Calculating..." : "Review booking"}
                            </Button>
                        </form>
                    )}

                </div>
            </article>
        </div>
    )
}
