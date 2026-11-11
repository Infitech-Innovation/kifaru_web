import PropertyBookingPage from "@/features/web/propertydetails/booking-page";

export default async function BookingRoute({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  return (
    <PropertyBookingPage
      slug={slug}
    />
  );
}
