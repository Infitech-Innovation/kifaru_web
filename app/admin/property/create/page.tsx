import { AdminPageHeader, BackToProperties, PropertyForm } from "@/features/admin/property/property-admin-ui";

export default function CreatePropertyPage() {
  return (
    <section>
      <AdminPageHeader title="Add Property" description="Create a Kifaru property listing and assign its property type from the shared types.">
        <BackToProperties />
      </AdminPageHeader>
      <PropertyForm mode="create" />
    </section>
  );
}
