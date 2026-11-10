"use client";

import { Suspense, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  BedDouble,
  Building2,
  Edit3,
  Home,
  Image as ImageIcon,
  Mail,
  Phone,
  Star,
  Trash2,
  Users,
} from "lucide-react";

import { StatusBadge } from "@/components/status-badges";
import { propertyDetails } from "@/data/property-details";
import { useDeleteProperty, usePropertyDetails } from "@/hooks/useProperty";

const detailTabs = ["Overview", "Pricing", "Gallery", "Contacts"] as const;
type DetailTab = (typeof detailTabs)[number];

const imageSrc = (image: File | string | null) =>
  typeof image === "string" ? image : null;

const formatImageValue = (image: File | string | null) =>
  typeof image === "string" ? image : image ? image.name : "No image";

function formatCurrency(value: string | null) {
  return value ? `EUR ${Number(value).toLocaleString("en-US")}` : "-";
}

function InfoCard({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-lg border border-[#e7dfd1] bg-white p-7 shadow-sm">
      <div className="mb-8 flex items-start justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-[var(--kifaru-primary)]">{title}</h2>
          {description ? <p className="mt-3 text-sm text-[var(--kifaru-body)]">{description}</p> : null}
        </div>
        <button
          type="button"
          aria-label={`Edit ${title}`}
          className="grid h-8 w-8 place-items-center rounded-md text-[var(--kifaru-body)] transition hover:bg-[var(--kifaru-background)] hover:text-[var(--kifaru-accent)]"
        >
          <Edit3 className="h-5 w-5" />
        </button>
      </div>
      {children}
    </section>
  );
}

function Field({
  label,
  value,
}: {
  label: string;
  value: React.ReactNode;
}) {
  return (
    <div>
      <p className="text-sm text-[var(--kifaru-body)]">{label}</p>
      <div className="mt-2 text-base font-semibold text-[var(--kifaru-primary)]">{value}</div>
    </div>
  );
}

function PropertyProfilePageContent() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<DetailTab>("Overview");
  const params = useParams();
  const propertyId = Array.isArray(params.id) ? params.id[0] : String(params.id);
  const propertyQuery = usePropertyDetails(propertyId);
  const deleteProperty = useDeleteProperty();
  const property =
    propertyQuery.data ??
    (propertyDetails.find((item) => String(item.id) === propertyId) ||
      propertyDetails[0]);
  const status = property.background_image ? "active" : "pending";
  const primaryContact = property.contacts[0];
  const propertyCode = `KIF-${String(property.id).padStart(3, "0")}`;

  async function handleDeleteProperty() {
    const confirmed = window.confirm(`Delete ${property.name}? This action cannot be undone.`);
    if (!confirmed) return;

    await deleteProperty.mutateAsync(property.slug ?? property.id);
    router.push("/admin/property");
  }

  return (
    <section className="-m-6 min-h-screen bg-[var(--kifaru-surface)] px-6 py-6 text-[var(--kifaru-primary)]">
      <div className="mx-auto max-w-7xl">
        <nav className="mb-8 flex items-center gap-3 text-sm">
          <Link href="/admin/property" className="font-medium text-[var(--kifaru-accent)]">
            Properties
          </Link>
          <span className="text-[var(--kifaru-body)]">/</span>
          <span className="text-[var(--kifaru-body)]">{property.name}</span>
        </nav>

        <header className="mb-8 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex min-w-0 items-center gap-5">
            <div className="grid h-[76px] w-[76px] shrink-0 place-items-center rounded-lg bg-[var(--kifaru-chip)] text-[var(--kifaru-accent)]">
              <Building2 className="h-9 w-9" strokeWidth={2.2} />
            </div>

            <div className="min-w-0">
              <p className="mb-2 text-sm font-bold text-[var(--kifaru-accent)]">{propertyCode}</p>
              <h1 className="m-0 truncate text-3xl font-bold tracking-tight text-[var(--kifaru-primary)] md:text-4xl">
                {property.name}
              </h1>
              <div className="mt-4 flex flex-wrap items-center gap-3 text-sm text-[var(--kifaru-body)]">
                <span className="capitalize">{property.property_category.replace(/_/g, " ")}</span>
                <span className="h-1 w-1 rounded-full bg-[#d8ccb4]" />
                <span>{property.country}</span>
                <span className="h-1 w-1 rounded-full bg-[#d8ccb4]" />
                <span className="inline-flex items-center gap-2 rounded-md bg-[#eef3e8] px-3 py-1 font-semibold text-[var(--kifaru-nature)]">
                  <span className="h-2.5 w-2.5 rounded-full bg-[var(--kifaru-nature)]" />
                  {status === "active" ? "Active" : "Pending"}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href={`/admin/property/${property.id}/edit`}
              className="inline-flex h-14 items-center gap-3 rounded-lg border border-[#d8ccb4] bg-white px-5 text-sm font-bold text-[var(--kifaru-accent)] transition hover:bg-[var(--kifaru-background)]"
            >
              <Edit3 className="h-5 w-5" />
              Edit Property
            </Link>
            <button
              type="button"
              onClick={handleDeleteProperty}
              disabled={deleteProperty.isPending}
              className="inline-flex h-14 items-center gap-3 rounded-lg border border-[#e8c7bf] bg-white px-5 text-sm font-bold text-[var(--kifaru-danger)] transition hover:bg-[#fff8f6]"
            >
              <Trash2 className="h-5 w-5" />
              {deleteProperty.isPending ? "Deleting..." : "Delete"}
            </button>
          </div>
        </header>

        {propertyQuery.isLoading ? (
          <div className="mb-6 rounded-lg border border-[#e7dfd1] bg-white px-4 py-3 text-sm text-[var(--kifaru-body)]">
            Loading latest property data...
          </div>
        ) : null}

        <div className="mb-7 flex gap-8 overflow-x-auto border-b border-[#e7dfd1] text-sm font-medium text-[var(--kifaru-body)]">
          {detailTabs.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setActiveTab(item)}
              className={
                activeTab === item
                  ? "shrink-0 border-b-3 border-[var(--kifaru-accent)] pb-5 font-bold text-[var(--kifaru-accent)]"
                  : "shrink-0 pb-5 transition hover:text-[var(--kifaru-accent)]"
              }
            >
              {item}
            </button>
          ))}
        </div>

        {activeTab === "Overview" && (
          <>
            <div className="grid gap-6 lg:grid-cols-2">
              <InfoCard title="Property information" description="Core listing and stay details">
                <div className="grid grid-cols-1 gap-x-12 gap-y-8 sm:grid-cols-2">
                  <Field label="Property code" value={propertyCode} />
                  <Field label="Property name" value={property.name} />
                  <Field label="Category" value={<span className="capitalize">{property.property_category.replace(/_/g, " ")}</span>} />
                  <Field
                    label="Status"
                    value={
                      <span className="inline-flex items-center gap-2">
                        <span className="h-2.5 w-2.5 rounded-full bg-[var(--kifaru-accent)]" />
                        {status === "active" ? "Active" : "Pending"}
                      </span>
                    }
                  />
                  <Field label="Nightly rate" value={formatCurrency(property.price)} />
                  <Field label="Minimum nights" value={property.min_nights} />
                </div>
              </InfoCard>

              <InfoCard title="Location" description="Destination and guest arrival details">
                <div className="grid grid-cols-1 gap-x-12 gap-y-8 sm:grid-cols-2">
                  <Field label="Location" value={property.location} />
                  <Field label="Country" value={property.country} />
                  <Field label="Check-in" value={property.check_in_time} />
                  <Field label="Check-out" value={property.check_out_time} />
                  <Field label="Contact" value={primaryContact?.name ?? "Unassigned"} />
                  <Field label="Wi-Fi" value={property.wifi_password} />
                </div>
              </InfoCard>
            </div>

            <section className="mt-6 rounded-lg border border-[#e7dfd1] bg-white p-7 shadow-sm">
              <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <h2 className="text-xl font-bold text-[var(--kifaru-primary)]">Current statistics</h2>
                  <p className="mt-3 text-sm text-[var(--kifaru-body)]">Latest property configuration and listing figures</p>
                </div>
                <span className="text-sm text-[var(--kifaru-body)]">As of today</span>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {[
                  { label: "Guests", value: property.max_guests ?? 0, icon: Users },
                  { label: "Bedrooms", value: property.bedrooms, icon: BedDouble },
                  { label: "Bathrooms", value: property.bathrooms, icon: Home },
                  { label: "Rating", value: property.average_rating?.toFixed(1) ?? "N/A", icon: Star },
                ].map(({ label, value, icon: Icon }) => (
                  <div key={label} className="rounded-lg border border-[#eee4d3] bg-[var(--kifaru-background)] p-5">
                    <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--kifaru-chip)] text-[var(--kifaru-accent)]">
                      <Icon className="h-5 w-5" />
                    </div>
                    <p className="text-2xl font-bold text-[var(--kifaru-primary)]">{value}</p>
                    <p className="mt-1 text-sm text-[var(--kifaru-body)]">{label}</p>
                  </div>
                ))}
              </div>
            </section>
          </>
        )}

        {activeTab === "Pricing" && (
          <section className="rounded-lg border border-[#e7dfd1] bg-white p-7 shadow-sm">
            <div className="mb-6">
              <h2 className="text-xl font-bold text-[var(--kifaru-primary)]">Pricing</h2>
              <p className="mt-3 text-sm text-[var(--kifaru-body)]">Configured accommodation and stay rates</p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[620px] text-left text-sm">
                <thead>
                  <tr className="border-b border-[#eee4d3] text-[var(--kifaru-body)]">
                    <th className="pb-3 font-medium">Accommodation</th>
                    <th className="pb-3 font-medium">Stay type</th>
                    <th className="pb-3 font-medium">Guests</th>
                    <th className="pb-3 font-medium">Nightly</th>
                    <th className="pb-3 font-medium">Weekly</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#f0e8da]">
                  {property.pricing_options.map((option) => (
                    <tr key={option.id ?? `${option.accommodation_type}-${option.stay_type}`}>
                      <td className="py-4 font-semibold text-[var(--kifaru-primary)]">{option.accommodation_type}</td>
                      <td className="py-4 text-[var(--kifaru-body)]">{option.stay_type}</td>
                      <td className="py-4 text-[var(--kifaru-body)]">{option.number_of_guests}</td>
                      <td className="py-4 font-semibold text-[var(--kifaru-primary)]">{formatCurrency(option.price_per_night ?? property.price)}</td>
                      <td className="py-4 text-[var(--kifaru-body)]">{formatCurrency(option.weekly_price)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {activeTab === "Gallery" && (
          <section className="rounded-lg border border-[#e7dfd1] bg-white p-7 shadow-sm">
            <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <h2 className="text-xl font-bold text-[var(--kifaru-primary)]">Gallery</h2>
                <p className="mt-3 text-sm text-[var(--kifaru-body)]">{property.property_images.length} images attached to this property</p>
              </div>
              <StatusBadge status="active" />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {property.property_images.map((image) => (
                <div key={image.id ?? image.order} className="overflow-hidden rounded-lg border border-[#eee4d3] bg-white">
                  <div className="relative aspect-[4/3] bg-[var(--kifaru-background)]">
                    {imageSrc(image.image) ? (
                      <Image
                        src={imageSrc(image.image) as string}
                        alt={`${property.name} ${image.category} image`}
                        fill
                        sizes="(min-width: 1280px) 25vw, (min-width: 640px) 50vw, 100vw"
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-[var(--kifaru-body)]">
                        <ImageIcon className="h-8 w-8" />
                      </div>
                    )}
                  </div>
                  <div className="p-4">
                    <p className="font-semibold capitalize text-[var(--kifaru-primary)]">{image.category.replace(/_/g, " ")}</p>
                    <p className="mt-1 truncate text-sm text-[var(--kifaru-body)]">{formatImageValue(image.image)}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {activeTab === "Contacts" && (
          <section className="rounded-lg border border-[#e7dfd1] bg-white p-7 shadow-sm">
            <div className="mb-6">
              <h2 className="text-xl font-bold text-[var(--kifaru-primary)]">Contacts</h2>
              <p className="mt-3 text-sm text-[var(--kifaru-body)]">People responsible for this property</p>
            </div>

            <div className="space-y-5">
              {property.contacts.map((contact) => (
                <div key={contact.id ?? contact.email} className="rounded-lg border border-[#eee4d3] bg-[var(--kifaru-background)] p-4">
                  <p className="font-semibold text-[var(--kifaru-primary)]">{contact.name}</p>
                  <p className="mt-1 text-sm text-[var(--kifaru-body)]">{contact.role}</p>
                  <p className="mt-4 flex items-center gap-2 text-sm text-[var(--kifaru-body)]">
                    <Mail className="h-4 w-4" />
                    {contact.email}
                  </p>
                  <p className="mt-2 flex items-center gap-2 text-sm text-[var(--kifaru-body)]">
                    <Phone className="h-4 w-4" />
                    {contact.phone}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </section>
  );
}

export default function PropertyProfilePage() {
  return (
    <Suspense fallback={<div className="p-6 text-sm text-muted-foreground">Loading property details...</div>}>
      <PropertyProfilePageContent />
    </Suspense>
  );
}

