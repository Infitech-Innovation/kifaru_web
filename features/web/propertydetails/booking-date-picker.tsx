"use client";

import { useMemo, useState } from "react";
import { DayButton, DayPicker, type DateRange, type DayButtonProps } from "react-day-picker";
import { differenceInCalendarDays, format, parseISO, startOfDay } from "date-fns";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import dayPickerStyles from "react-day-picker/style.module.css";
import { Button } from "@/components/ui/button";
import styles from "./booking-date-picker.module.css";
import { validateBookingDates } from "./booking-validation";

function AppointmentDay({ day, modifiers, ...props }: DayButtonProps) {
  return (
    <DayButton
      {...props}
      day={day}
      modifiers={modifiers}
      type="button"
      className={styles.day}
      data-selected={!!(modifiers.range_start || modifiers.range_end)}
      data-middle={!!modifiers.range_middle}
    >
      <span>{day.date.getDate()}</span>
      {!modifiers.disabled && !modifiers.outside && <span className={styles.dot} />}
    </DayButton>
  );
}

export default function BookingDatePicker({
  checkIn,
  checkOut,
  availableDates,
  bookedDates,
  minNights,
  onChange,
  onContinue,
  onCancel,
}: {
  checkIn: string | null;
  checkOut: string | null;
  availableDates: string[];
  bookedDates: string[];
  minNights: number;
  onChange: (checkIn: string | null, checkOut: string | null, nights: number) => void;
  onContinue: () => void;
  onCancel: () => void;
}) {
  const [continueAttempted, setContinueAttempted] = useState(false);
  const today = startOfDay(new Date());
  const available = useMemo(() => new Set(availableDates), [availableDates]);
  const blocked = useMemo(() => new Set(bookedDates), [bookedDates]);
  const range: DateRange | undefined = checkIn
    ? { from: parseISO(checkIn), to: checkOut ? parseISO(checkOut) : undefined }
    : undefined;
  const { valid: datesValid, error: dateError } = validateBookingDates(checkIn, checkOut, minNights, availableDates, bookedDates);
  const dateMessage = dateError || (availableDates.length === 0
    ? "No dates are currently available for this property."
    : !checkIn
      ? "Select a check-in date and a checkout date to continue."
      : !checkOut
        ? "Select a checkout date to continue."
        : "");
  const showDateError = !!dateMessage && (continueAttempted || (!!checkIn && !!checkOut));
  const summary = (date: Date | undefined) => date ? format(date, "MMM d, yyyy") : "Select date";

  const selectRange = (next: DateRange | undefined) => {
    onChange(
      next?.from ? format(next.from, "yyyy-MM-dd") : null,
      next?.to ? format(next.to, "yyyy-MM-dd") : null,
      next?.from && next.to ? differenceInCalendarDays(next.to, next.from) : 0,
    );
  };

  return (
    <div className="w-full max-w-2xl">
      <div className="mb-5 grid grid-cols-2 divide-x divide-slate-200 rounded-xl border border-slate-200 bg-white py-4">
        <div className="px-4"><p className="text-xs uppercase tracking-wider text-slate-400">Check in</p><p className="mt-1 text-sm font-medium text-[#172338]">{summary(range?.from)}</p></div>
        <div className="px-4"><p className="text-xs uppercase tracking-wider text-slate-400">Check out</p><p className="mt-1 text-sm font-medium text-[#172338]">{summary(range?.to)}</p></div>
      </div>
      <div className="rounded-xl border border-slate-100 p-3 sm:p-5">
        <DayPicker
          mode="range"
          min={1}
          defaultMonth={range?.from ?? today}
          startMonth={today}
          selected={range}
          onSelect={selectRange}
          showOutsideDays
          disabled={(date) => date < today || !available.has(format(date, "yyyy-MM-dd")) || blocked.has(format(date, "yyyy-MM-dd"))}
          classNames={{
            ...dayPickerStyles,
            months: `${dayPickerStyles.months} ${styles.months}`,
            month: styles.month,
          }}
          className={styles.calendar}
          components={{
            DayButton: AppointmentDay,
            Chevron: ({ orientation }) => orientation === "left" ? <ChevronLeft size={16} /> : <ChevronRight size={16} />,
          }}
        />
        <p className="mt-4 flex items-center gap-2 text-xs text-slate-500"><span className="h-1.5 w-1.5 rounded-full bg-[#a9895f]" />Available dates</p>
      </div>
      {showDateError && <p id="booking-date-error" className="mt-4 text-sm text-red-600" role="alert">{dateMessage}</p>}
      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <Button type="button" variant="outline" onClick={onCancel} className="h-12 flex-1 rounded-lg">Cancel booking</Button>
        <Button type="button" aria-describedby={showDateError ? "booking-date-error" : undefined} onClick={() => { setContinueAttempted(true); if (datesValid) onContinue(); }} className="h-12 flex-1 rounded-lg bg-[#172338] text-white hover:bg-[#233150]">Next <ArrowRight className="h-4 w-4" /></Button>
      </div>
    </div>
  );
}
