import { notFound } from "next/navigation";
import {
  getPropertyBySlug,
  getPropertyReviews,
  propertyDetails,
} from "@/data/property-details";
import PropertyDetailsPage from "@/features/web/propertydetails/propertydetails-page";

type PropertyDetailsRouteProps = {
  params: Promise<{
    slug: string;
  }>;
};

export function generateStaticParams() {
  return propertyDetails.map((property) => ({
    slug: property.slug,
  }));
}

export default async function PropertyDetailsRoute({
  params,
}: PropertyDetailsRouteProps) {
  const { slug } = await params;
  const property = getPropertyBySlug(slug);

  if (!property) {
    notFound();
  }

  const reviews = getPropertyReviews(property.id);
  const relatedProperties = propertyDetails.filter((item) => item.id !== property.id);

  return (
    <PropertyDetailsPage
      property={property}
      reviews={reviews}
      relatedProperties={relatedProperties}
    />
  );
}
