"use client";

import { LoadingSkeleton } from "@/components/ui/loading-skeleton";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { useProperties, usePropertyDetails, useReviews } from "@/hooks/useProperty";
import type { Property, PricingOption } from "@/types/property.types";
import type { PropertyReview } from "@/types/review.types";
import { FALLBACK_IMAGE_SRC, resolveImageSrc as imageSrc } from "@/hooks/resolveImage";
import { formatLabel } from "./utils";
import PropertyBookingModal from "./bookingmodal";
import HeroCarousel from "./herosection";
import AboutSection from "./aboutsection";
import PropertyHighlights from "./highlightssection";
import StayDetails from "./staydetailssection";
import AmenitiesSection from "./amenitiessection";
import GallerySection from "./gallerysection";
import ReviewsSection from "./reviewssection";
import PackagesSection from "./packagessection";
import BookingSection from "./bookingsection";
import ExploreMore from "./exploresection";
import { saveBookingPackage } from "./selected-package";

type PropertyDetailsPageProps = {
  property: Property;
  reviews: PropertyReview[];
  relatedProperties: Property[];
};

export default function PropertyDetailsPage() {
  const { slug } = useParams<{ slug: string }>();
  const { data: properties } = useProperties();
  const { data: property, isLoading, isError, error, refetch } = usePropertyDetails(slug);
  const { useGetReviews } = useReviews();
  const { data: reviews } = useGetReviews();
  const reviewList = useMemo(() => (reviews?.results ?? []).filter((review) => review.property === property?.id), [reviews, property?.id]);

  useEffect(() => { window.scrollTo(0, 0); }, [slug]);

  if (isLoading) return <LoadingSkeleton label="Loading property" />;
  if (isError) return <main className="py-20 text-center" role="alert"><p>{error?.message || "Something went wrong"}</p><button type="button" onClick={() => void refetch()} className="mt-4 rounded-md border px-5 py-2">Try again</button></main>;
  if (!property) return <main className="py-20 text-center">Property not found</main>;

  return <PropertyDetailsContent key={slug} property={property} reviews={reviewList} relatedProperties={(properties?.results ?? []).filter((item) => item.id !== property.id)} />;
}

function buildAvailableDates(days = 90) {
  const dates: string[] = [];
  const today = new Date();

  for (let index = 1; index <= days; index += 1) {
    const date = new Date(today);
    date.setDate(today.getDate() + index);
    dates.push(date.toISOString().slice(0, 10));
  }

  return dates;
}

function PropertyDetailsContent({
  property,
  reviews,
  relatedProperties,
}: PropertyDetailsPageProps) {
  const router = useRouter();
  const [bookingOpen, setBookingOpen] = useState(false);
  const [selectedPackage, setSelectedPackage] = useState<PricingOption | null>(null);
  const availableDates = useMemo(() => buildAvailableDates(), []);
  const accommodationOptions = useMemo(
    () =>
      (property.pricing_options ?? []).map((option) => ({
        value: option.accommodation_type,
        label: formatLabel(option.accommodation_type),
      })),
    [property.pricing_options],
  );

  const handleReservePackage = (option: PricingOption) => {
    const slug = property.slug ?? String(property.id);
    saveBookingPackage(slug, option, property.pricing_options.indexOf(option));
    router.push(`/property/${encodeURIComponent(slug)}/booking`);
  };

  return (
    <main className="min-h-screen bg-white">
      <HeroCarousel property={property} onBook={() => { setSelectedPackage(null); setBookingOpen(true); }} />
      <AboutSection property={property} />
      <PropertyHighlights highlights={property.highlights} />
      <StayDetails property={property} />
      <AmenitiesSection amenities={property.amenities} />
      <GallerySection gallery={property.property_images ?? []} />
      <ReviewsSection reviews={reviews} />
      {property.pricing_options?.length > 0 && <PackagesSection property={property} onReserve={handleReservePackage} />}
      <BookingSection property={property} />
      <ExploreMore properties={relatedProperties} currentPropertyId={property.id} />
      {bookingOpen ? (
        <PropertyBookingModal
          open={bookingOpen}
          onClose={() => setBookingOpen(false)}
          onConfirm={() => setBookingOpen(false)}
          property={{
            id: property.id,
            maxGuests: property.max_guests,
            title: property.name,
            image: imageSrc(property.background_image) ?? FALLBACK_IMAGE_SRC,
            description: property.tagline || property.description,
          }}
          packageId={selectedPackage?.id}
          initialAccommodation={selectedPackage?.accommodation_type}
          initialNights={selectedPackage?.min_nights ?? property.min_nights}
          accommodationOptions={accommodationOptions}
          availableDates={availableDates}
          bookedDates={[]}
        />
      ) : null}
    </main>
  );
}
