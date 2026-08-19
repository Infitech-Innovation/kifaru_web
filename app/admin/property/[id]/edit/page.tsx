import { notFound } from "next/navigation";

import { propertyDetails } from "@/data/property-details";
import { AdminPageHeader, BackToProperties, PropertyForm } from "@/features/admin/property/property-admin-ui";

export default async function EditPropertyPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const property = propertyDetails.find((item) => String(item.id) === id);

  if (!property) notFound();

  return (
    <section>
      <AdminPageHeader title={`Edit ${property.name}`} description="Update property content, type, capacity, and publishing setup.">
        <BackToProperties label="Back to Details" href={`/admin/property/${property.id}`} />
      </AdminPageHeader>
      <PropertyForm mode="edit" property={property} />
    </section>
  );
}
