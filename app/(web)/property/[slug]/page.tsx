import PropertyDetailsPage from "@/features/web/propertydetails/propertydetails-page";
import { pageMetadata } from "@/lib/seo";
import { getSeoProperty } from "@/lib/seo-properties";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const property = await getSeoProperty(slug);
  if (!property) return pageMetadata("Retreat Details", "Explore this Kifaru Impact Retreat property and plan your stay.", `/property/${encodeURIComponent(slug)}`);
  const location = [property.location, property.country].filter(Boolean).join(", ");
  const description = (property.tagline || property.description || `Explore ${property.name}${location ? ` in ${location}` : ""} and plan your stay with Kifaru Impact Retreat.`).replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim().slice(0, 160);
  return pageMetadata(property.name, description, `/property/${encodeURIComponent(property.slug || slug)}`);
}

export default function PropertyDetailsRoute() {
  return <PropertyDetailsPage />;
}
