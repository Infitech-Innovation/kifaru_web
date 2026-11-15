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

import { propertyDetails } from "@/data/property-details";
import { useDeleteProperty, usePropertyDetails } from "@/hooks/useProperty";

const detailTabs = ["Overview", "Pricing", "Gallery", "Contacts"] as const;
type DetailTab = (typeof detailTabs)[number];

const imageSrc = (image: File | string | null) =>
  typeof image === "string" ? image : null;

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
    <section className="rounded-lg border border-[#e7dfd1] bg-white p-5 shadow-sm sm:p-7">
      <div className="mb-6">
        <h2 className="text-lg font-bold text-[var(--kifaru-primary)]">{title}</h2>
        {description ? (
          <p className="mt-2 text-sm leading-6 text-[var(--kifaru-body)]">{description}</p>
        ) : null}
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
    <div className="min-w-0">
      <p className="text-xs font-medium uppercase tracking-wide text-[var(--kifaru-body)]">{label}</p>
      <div className="mt-2 break-words text-sm font-semibold text-[var(--kifaru-primary)]">
        {value}
      </div>
    </div>
  );
}

function PropertyProfileSkeleton() {
  return (
    <section
      role="status"
      aria-label="Loading property profile"
      className="mx-auto max-w-7xl space-y-6 pb-8"
    >
      <div aria-hidden="true" className="space-y-5">
        <div className="h-4 w-48 animate-pulse rounded-md bg-slate-100 motion-reduce:animate-none" />
        <div className="flex flex-col gap-5 border-b border-[#e7dfd1] pb-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex w-full items-center gap-4">
            <div className="h-14 w-14 shrink-0 animate-pulse rounded-md bg-slate-100 motion-reduce:animate-none sm:h-[68px] sm:w-[68px]" />
            <div className="w-full max-w-lg space-y-3">
              <div className="h-4 w-28 animate-pulse rounded-md bg-slate-100 motion-reduce:animate-none" />
              <div className="h-8 w-3/4 animate-pulse rounded-md bg-slate-100 motion-reduce:animate-none" />
              <div className="h-4 w-1/2 animate-pulse rounded-md bg-slate-100 motion-reduce:animate-none" />
            </div>
          </div>
          <div className="h-10 w-40 animate-pulse rounded-md bg-slate-100 motion-reduce:animate-none" />
        </div>
        <div className="flex gap-6 border-b border-[#e7dfd1] pb-3">
          {Array.from({ length: 4 }, (_, index) => (
            <div
              key={index}
              className="h-5 w-16 animate-pulse rounded-md bg-slate-100 motion-reduce:animate-none"
            />
          ))}
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }, (_, index) => (
            <div
              key={index}
              className="h-20 animate-pulse rounded-md border border-[#e7dfd1] bg-white motion-reduce:animate-none"
            />
          ))}
        </div>
        <div className="grid gap-6 xl:grid-cols-2">
          {Array.from({ length: 2 }, (_, index) => (
            <div
              key={index}
              className="space-y-5 rounded-lg border border-[#e7dfd1] bg-white p-6 shadow-sm"
            >
              <div className="h-6 w-40 animate-pulse rounded-md bg-slate-100 motion-reduce:animate-none" />
              <div className="h-4 w-2/3 animate-pulse rounded-md bg-slate-100 motion-reduce:animate-none" />
              <div className="grid grid-cols-2 gap-5 pt-2">
                {Array.from({ length: 4 }, (_, fieldIndex) => (
                  <div key={fieldIndex} className="space-y-2">
                    <div className="h-3 w-20 animate-pulse rounded-md bg-slate-100 motion-reduce:animate-none" />
                    <div className="h-4 w-28 animate-pulse rounded-md bg-slate-100 motion-reduce:animate-none" />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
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

  if (propertyQuery.isLoading) {
    return <PropertyProfileSkeleton />;
  }

  return (
    <section className="mx-auto max-w-7xl pb-8 text-[var(--kifaru-primary)]">
      <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-3 text-sm">
        <Link
          href="/admin/property"
          className="font-medium text-[var(--kifaru-accent)] transition hover:text-[var(--kifaru-primary)]"
        >
          Properties
        </Link>
        <span className="text-[#d8ccb4]">/</span>
        <span className="truncate text-[var(--kifaru-body)]">{property.name}</span>
      </nav>

      <header className="mb-6 flex flex-col gap-5 border-b border-[#e7dfd1] pb-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex min-w-0 items-center gap-4 sm:gap-5">
          <div className="grid h-14 w-14 shrink-0 place-items-center rounded-lg bg-[var(--kifaru-chip)] text-[var(--kifaru-accent)] sm:h-[68px] sm:w-[68px]">
            <Building2 className="h-7 w-7 sm:h-8 sm:w-8" strokeWidth={2} />
          </div>
          <div className="min-w-0">
            <div className="mb-1 flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold tracking-wide text-[var(--kifaru-accent)]">
                {propertyCode}
              </span>
              <span className="h-1 w-1 rounded-full bg-[#d8ccb4]" />
              <span className="text-xs capitalize text-[var(--kifaru-body)]">
                {property.property_category.replace(/_/g, " ")}
              </span>
            </div>
            <h1 className="truncate font-serif text-3xl font-semibold tracking-tight text-[var(--kifaru-primary)] sm:text-4xl">
              {property.name}
            </h1>
            <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-[var(--kifaru-body)]">
              <span>{property.location}</span>
              <span className="text-[#d8ccb4]">/</span>
              <span>{property.country}</span>
              <span className="ml-1 inline-flex items-center gap-2 rounded-md bg-[#eef3e8] px-2.5 py-1 text-xs font-semibold text-[var(--kifaru-nature)]">
                <span className="h-2 w-2 rounded-full bg-[var(--kifaru-nature)]" />
                {status === "active" ? "Active" : "Pending"}
              </span>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <Link
            href={`/admin/property/${property.id}/edit`}
            className="inline-flex h-10 items-center gap-2 rounded-md border border-[#d8ccb4] bg-white px-4 text-sm font-semibold text-[var(--kifaru-accent)] transition hover:bg-[var(--kifaru-background)]"
          >
            <Edit3 className="h-4 w-4" />
            Edit property
          </Link>
          <button
            type="button"
            onClick={handleDeleteProperty}
            disabled={deleteProperty.isPending}
            className="inline-flex h-10 items-center gap-2 rounded-md border border-[#e8c7bf] bg-white px-4 text-sm font-semibold text-[var(--kifaru-danger)] transition hover:bg-[#fff8f6] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Trash2 className="h-4 w-4" />
            {deleteProperty.isPending ? "Deleting..." : "Delete"}
          </button>
        </div>
      </header>

      <div
        role="tablist"
        aria-label="Property details"
        className="mb-6 flex gap-6 overflow-x-auto border-b border-[#e7dfd1] text-sm font-medium text-[var(--kifaru-body)] sm:gap-8"
      >
        {detailTabs.map((item) => (
          <button
            key={item}
            id={`property-tab-${item.toLowerCase()}`}
            type="button"
            role="tab"
            aria-selected={activeTab === item}
            aria-controls="property-tab-panel"
            onClick={() => setActiveTab(item)}
            className={
              activeTab === item
                ? "shrink-0 border-b-2 border-[var(--kifaru-accent)] pb-3 font-bold text-[var(--kifaru-accent)]"
                : "shrink-0 border-b-2 border-transparent pb-3 transition hover:text-[var(--kifaru-accent)]"
            }
          >
            {item}
          </button>
        ))}
      </div>

      <div
        id="property-tab-panel"
        role="tabpanel"
        aria-labelledby={`property-tab-${activeTab.toLowerCase()}`}
      >
        {activeTab === "Overview" ? (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {[
                { label: "Guest capacity", value: property.max_guests ?? 0, icon: Users },
                { label: "Bedrooms", value: property.bedrooms, icon: BedDouble },
                { label: "Bathrooms", value: property.bathrooms, icon: Home },
                { label: "Guest rating", value: property.average_rating?.toFixed(1) ?? "N/A", icon: Star },
              ].map(({ label, value, icon: Icon }) => (
                <article
                  key={label}
                  className="flex items-center gap-4 rounded-md border border-[#e7dfd1] bg-white p-4 shadow-sm"
                >
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-md bg-[var(--kifaru-chip)] text-[var(--kifaru-accent)]">
                    <Icon className="h-5 w-5" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xl font-bold text-[var(--kifaru-primary)]">{value}</p>
                    <p className="mt-0.5 text-xs text-[var(--kifaru-body)]">{label}</p>
                  </div>
                </article>
              ))}
            </div>

            <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.2fr)_minmax(320px,0.8fr)]">
              <div className="space-y-6">
                <InfoCard title="Property overview" description={property.tagline || "Listing description"}>
                  <p className="text-sm leading-7 text-[var(--kifaru-body)]">
                    {property.description || "No description has been added."}
                  </p>
                </InfoCard>

                <InfoCard title="Property information" description="Listing identity, pricing, and stay details">
                  <div className="grid gap-x-8 gap-y-6 sm:grid-cols-2">
                    <Field label="Property code" value={propertyCode} />
                    <Field label="Property name" value={property.name} />
                    <Field
                      label="Category"
                      value={<span className="capitalize">{property.property_category.replace(/_/g, " ")}</span>}
                    />
                    <Field
                      label="Status"
                      value={
                        <span className="inline-flex items-center gap-2">
                          <span className="h-2 w-2 rounded-full bg-[var(--kifaru-nature)]" />
                          {status === "active" ? "Active" : "Pending"}
                        </span>
                      }
                    />
                    <Field label="Nightly rate" value={formatCurrency(property.price)} />
                    <Field label="Minimum nights" value={property.min_nights} />
                    <Field label="Prepayment" value={`${property.prepayment_percentage}%`} />
                    <Field label="Cancellation notice" value={`${property.cancellation_days} days`} />
                  </div>
                </InfoCard>
              </div>

              <div className="space-y-6">
                <InfoCard title="Location and arrival" description="Destination and guest arrival details">
                  <div className="grid gap-x-6 gap-y-5 sm:grid-cols-2">
                    <Field label="Location" value={property.location || "-"} />
                    <Field label="Country" value={property.country || "-"} />
                    <Field label="Check-in" value={property.check_in_time || "-"} />
                    <Field label="Check-out" value={property.check_out_time || "-"} />
                    <Field label="Primary contact" value={primaryContact?.name ?? "Unassigned"} />
                    <Field label="Wi-Fi access" value={property.wifi_password || "-"} />
                    <div className="sm:col-span-2">
                      <Field label="Address / directions" value={property.location_description || "-"} />
                    </div>
                  </div>
                </InfoCard>

                <InfoCard title="Space details" description="Property size and outdoor areas">
                  <div className="grid gap-x-6 gap-y-5 sm:grid-cols-2">
                    <Field label="Indoor area" value={property.square_meters ? `${property.square_meters} m²` : "-"} />
                    <Field label="Terrace area" value={property.terrace_size ? `${property.terrace_size} m²` : "-"} />
                  </div>
                </InfoCard>
              </div>
            </div>
          </div>
        ) : null}

        {activeTab === "Pricing" ? (
          <div className="space-y-6">
            <section className="flex flex-col gap-4 rounded-md border border-[#e7dfd1] bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-7">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--kifaru-accent)]">
                  Base nightly rate
                </p>
                <p className="mt-2 font-serif text-3xl font-semibold text-[var(--kifaru-primary)]">
                  {formatCurrency(property.price)}
                </p>
                <p className="mt-1 text-sm text-[var(--kifaru-body)]">Minimum stay: {property.min_nights} nights</p>
              </div>
              <Link
                href={`/admin/property/${property.id}/edit`}
                className="inline-flex h-10 items-center justify-center gap-2 self-start rounded-md border border-[#d8ccb4] px-4 text-sm font-semibold text-[var(--kifaru-accent)] transition hover:bg-[var(--kifaru-background)] sm:self-center"
              >
                <Edit3 className="h-4 w-4" />
                Edit rates
              </Link>
            </section>

            <InfoCard title="Pricing options" description="Configured accommodation and stay rates">
              {property.pricing_options.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[620px] text-left text-sm">
                    <thead>
                      <tr className="border-b border-[#eee4d3] text-xs uppercase tracking-wide text-[var(--kifaru-body)]">
                        <th className="pb-3 pr-4 font-semibold">Accommodation</th>
                        <th className="pb-3 pr-4 font-semibold">Stay type</th>
                        <th className="pb-3 pr-4 font-semibold">Guests</th>
                        <th className="pb-3 pr-4 font-semibold">Nightly</th>
                        <th className="pb-3 font-semibold">Weekly</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#f0e8da]">
                      {property.pricing_options.map((option) => (
                        <tr key={option.id ?? `${option.accommodation_type}-${option.stay_type}`}>
                          <td className="py-4 pr-4 font-semibold text-[var(--kifaru-primary)]">
                            {option.accommodation_type}
                          </td>
                          <td className="py-4 pr-4 capitalize text-[var(--kifaru-body)]">
                            {option.stay_type.replace(/_/g, " ")}
                          </td>
                          <td className="py-4 pr-4 text-[var(--kifaru-body)]">{option.number_of_guests}</td>
                          <td className="py-4 pr-4 font-semibold text-[var(--kifaru-primary)]">
                            {formatCurrency(option.price_per_night ?? property.price)}
                          </td>
                          <td className="py-4 text-[var(--kifaru-body)]">{formatCurrency(option.weekly_price)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="rounded-md bg-[var(--kifaru-background)] p-5 text-sm text-[var(--kifaru-body)]">
                  No additional pricing options have been configured.
                </p>
              )}
            </InfoCard>
          </div>
        ) : null}

        {activeTab === "Gallery" ? (
          <InfoCard
            title="Property gallery"
            description={`${property.property_images.length} images attached to this property`}
          >
            {property.property_images.length > 0 ? (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {property.property_images.map((image) => {
                  const imageUrl = imageSrc(image.image);

                  return (
                    <article
                      key={image.id ?? image.order}
                      className="overflow-hidden rounded-md border border-[#eee4d3] bg-white"
                    >
                      <div className="relative aspect-[4/3] bg-[var(--kifaru-background)]">
                        {imageUrl ? (
                          <Image
                            src={imageUrl}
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
                        <p className="font-semibold capitalize text-[var(--kifaru-primary)]">
                          {image.category.replace(/_/g, " ")}
                        </p>
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : (
              <div className="flex flex-col items-center rounded-md border border-dashed border-[#d8ccb4] bg-[var(--kifaru-background)] px-6 py-12 text-center">
                <ImageIcon className="h-8 w-8 text-[var(--kifaru-body)]" />
                <p className="mt-3 text-sm font-semibold text-[var(--kifaru-primary)]">No gallery images yet</p>
                <p className="mt-1 text-sm text-[var(--kifaru-body)]">Add photos to give guests a better view of the property.</p>
                <Link
                  href={`/admin/property/${property.id}/edit`}
                  className="mt-4 text-sm font-semibold text-[var(--kifaru-accent)] hover:underline"
                >
                  Edit property
                </Link>
              </div>
            )}
          </InfoCard>
        ) : null}

        {activeTab === "Contacts" ? (
          <InfoCard title="Property contacts" description="People responsible for this property">
            {property.contacts.length > 0 ? (
              <div className="grid gap-4 md:grid-cols-2">
                {property.contacts.map((contact) => (
                  <article
                    key={contact.id ?? contact.email}
                    className="rounded-md border border-[#eee4d3] bg-[var(--kifaru-background)] p-5"
                  >
                    <div className="flex items-start gap-3">
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-md bg-white text-[var(--kifaru-accent)]">
                        <Building2 className="h-5 w-5" />
                      </span>
                      <div className="min-w-0">
                        <h3 className="truncate font-semibold text-[var(--kifaru-primary)]">{contact.name}</h3>
                        <p className="mt-1 text-sm text-[var(--kifaru-body)]">{contact.role || "Property contact"}</p>
                      </div>
                    </div>
                    <div className="mt-5 space-y-3 border-t border-[#e7dfd1] pt-4 text-sm text-[var(--kifaru-body)]">
                      <p className="flex min-w-0 items-center gap-2">
                        <Mail className="h-4 w-4 shrink-0 text-[var(--kifaru-accent)]" />
                        <span className="truncate">{contact.email || "No email provided"}</span>
                      </p>
                      <p className="flex items-center gap-2">
                        <Phone className="h-4 w-4 shrink-0 text-[var(--kifaru-accent)]" />
                        <span>{contact.phone || "No phone provided"}</span>
                      </p>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <p className="rounded-md bg-[var(--kifaru-background)] p-5 text-sm text-[var(--kifaru-body)]">
                No contacts have been assigned to this property.
              </p>
            )}
          </InfoCard>
        ) : null}
      </div>
    </section>
  );
}

export default function PropertyProfilePage() {
  return (
    <Suspense fallback={<PropertyProfileSkeleton />}>
      <PropertyProfilePageContent />
    </Suspense>
  );
}
