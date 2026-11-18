"use client";

import { LoadingSkeleton } from "@/components/ui/loading-skeleton";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { PROPERTY_BOOKING, usePropertyBookings, usePropertyDetails } from "@/hooks/useProperty";
import { FALLBACK_IMAGE_SRC, resolveImageSrc } from "@/hooks/resolveImage";
import { bookingApi } from "@/services/booking.endpoints";
import PropertyBookingModal, { type PropertyBookingModalProps } from "./bookingmodal";
import { formatLabel } from "./utils";
import { buildBookingCalendar } from "./booking-calendar";
import { useBookingPackage } from "./selected-package";
import { bookingApiError } from "./booking-api-error";
import { saveBookingReceipt } from "./booking-receipt";

export default function PropertyBookingPage({ slug }: {
  slug: string;
}) {
  const selection = useBookingPackage(slug);
  const [selectionType, selectionValue] = selection?.split(":") ?? [];
  const packageId = selectionType === "id" ? selectionValue : undefined;
  const optionIndex = selectionType === "index" ? selectionValue : undefined;
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data: property, isLoading, isError, refetch } = usePropertyDetails(slug);
  const calendar = usePropertyBookings(property?.id ?? "");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string>();
  const [bookingCreated, setBookingCreated] = useState(false);
  const createdBookingId = useRef<number | null>(null);
  const pending = useRef(false);
  const propertyHref = `/property/${encodeURIComponent(slug)}`;
  const selectedPackage = packageId !== undefined
    ? property?.pricing_options?.find((option) => String(option.id) === packageId)
    : optionIndex !== undefined && /^\d+$/.test(optionIndex)
      ? property?.pricing_options?.[Number(optionIndex)]
      : undefined;

  const { availableDates, bookedDates } = useMemo(
    () => buildBookingCalendar(calendar.data),
    [calendar.data],
  );

  const confirmBooking: PropertyBookingModalProps["onConfirm"] = async (booking) => {
    if (pending.current || createdBookingId.current !== null) return;
    pending.current = true;
    setIsSubmitting(true);
    setErrorMessage(undefined);
    try {
      const result = await bookingApi.create({
          property: booking.property,
          accommodation_type: booking.accommodation,
          check_in: booking.check_in,
          check_out: booking.check_out,
          number_of_guests: booking.guests.adults + booking.guests.children,
          number_of_adults: booking.guests.adults,
          number_of_children: booking.guests.children,
          full_name: booking.info.name,
          email: booking.info.email,
          phone: booking.info.phone,
          id_passport_number: booking.info.idNumber,
          dog_included: booking.guests.pets > 0,
          jacuzzi_reservation: false,
          ...(booking.promo_code ? { promo_code: booking.promo_code } : {}),
      });
      createdBookingId.current = result.id;
      saveBookingReceipt({ id: result.id, slug, propertyName: property?.name ?? "Your Kifaru stay", checkIn: booking.check_in, checkOut: booking.check_out, guests: booking.guests.adults + booking.guests.children });
      setBookingCreated(true);
      void queryClient.invalidateQueries({ queryKey: [PROPERTY_BOOKING, booking.property] });
      router.replace(`/property/${encodeURIComponent(slug)}/booking/success`);
    } catch (error) {
      setErrorMessage(bookingApiError(error, "We couldn't create your booking. Please check your details and try again."));
    } finally {
      pending.current = false;
      setIsSubmitting(false);
    }
  };

  if (bookingCreated) return <main className="grid min-h-[65vh] place-items-center" role="status">Booking created. Opening your confirmation...</main>;

  if (selection === undefined || isLoading || (property && calendar.isLoading)) {
    return <LoadingSkeleton label="Loading booking" variant="form" />;
  }

  if (isError || calendar.isError) {
    return <main className="py-24 text-center" role="alert"><p>Unable to load booking details.</p><button type="button" className="mt-4 rounded-md border px-5 py-2" onClick={() => { void refetch(); void calendar.refetch(); }}>Try again</button></main>;
  }

  if (!property || !selectedPackage) {
    return <main className="py-24 text-center"><p>This package is unavailable. Please select a package from the property page.</p><Link href={propertyHref} className="mt-4 inline-block underline">Back to property</Link></main>;
  }

  return (
    <main className="min-h-screen bg-[var(--kifaru-surface)] px-4 py-12 md:px-8 has-[.booking-preview]:p-0">
      <PropertyBookingModal
        key={`${property.id}-${packageId ?? optionIndex}`}
        variant="page"
        open
        onClose={() => router.push(propertyHref)}
        onConfirm={confirmBooking}
        isSubmitting={isSubmitting}
        errorMessage={errorMessage}
        property={{ id: property.id, maxGuests: property.max_guests, title: property.name, image: resolveImageSrc(property.background_image) ?? FALLBACK_IMAGE_SRC, description: property.tagline || property.description }}
        packageId={selectedPackage.id}
        initialAccommodation={selectedPackage.accommodation_type}
        initialNights={Math.max(1, selectedPackage.min_nights || 1, property.min_nights || 1)}
        accommodationOptions={[{ value: selectedPackage.accommodation_type, label: formatLabel(selectedPackage.accommodation_type) }]}
        availableDates={availableDates}
        bookedDates={bookedDates}
      />
    </main>
  );
}
