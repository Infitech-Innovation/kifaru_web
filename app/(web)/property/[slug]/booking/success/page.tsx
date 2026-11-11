import BookingSuccess from "@/features/web/propertydetails/booking-success";

export default async function BookingSuccessRoute({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <BookingSuccess slug={slug} />;
}
