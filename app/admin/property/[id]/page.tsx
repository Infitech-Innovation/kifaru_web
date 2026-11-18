"use client";

import { Suspense, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  BedDouble,
  Building2,
  Edit3,
  Home,
  Image as ImageIcon,
  Mail,
  Phone,
  Plus,
  Sparkles,
  Star,
  Trash2,
  Users,
} from "lucide-react";

import { useDeleteProperty, usePropertyDetails } from "@/hooks/useProperty";
import PropertyPricingDialog from "@/features/admin/property/property-pricing-dialog";
import PropertyContactDialog from "@/features/admin/property/property-contact-dialog";
import PropertyFeatureDialog from "@/features/admin/property/property-feature-dialog";
import { FEATURE_TYPES } from "@/types/category.types";

const detailTabs = ["Overview", "Pricing", "Features", "Gallery", "Contacts"] as const;
type DetailTab = (typeof detailTabs)[number];

const imageSrc = (image: File | string | null) =>
  typeof image === "string" ? image : null;

function formatCurrency(value: string | null) {
  return value ? `EUR ${Number(value).toLocaleString("en-US")}` : "-";
}

function InfoCard({
  title,
  description,
  action,
  children,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-lg border border-[#e7dfd1] bg-white p-5 shadow-sm sm:p-7">
      <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-[var(--kifaru-primary)]">{title}</h2>
          {description ? (
            <p className="mt-2 text-sm leading-6 text-[var(--kifaru-body)]">{description}</p>
          ) : null}
        </div>
        {action}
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
          {detailTabs.map((tab) => (
            <div
              key={tab}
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
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isPricingDialogOpen, setIsPricingDialogOpen] = useState(false);
  const [isContactDialogOpen, setIsContactDialogOpen] = useState(false);
  const [isFeatureDialogOpen, setIsFeatureDialogOpen] = useState(false);
  const params = useParams();
  const routeSlug = Array.isArray(params.id) ? params.id[0] : params.id;
  const propertySlug = routeSlug ?? "";
  const propertyQuery = usePropertyDetails(propertySlug);
  const deleteProperty = useDeleteProperty();
  const property = propertyQuery.data;

  if (propertyQuery.isLoading) {
    return <PropertyProfileSkeleton />;
  }

  if (!property) {
    return (
      <section className="admin-page mx-auto max-w-7xl space-y-5 pb-8">
        <Link
          href="/admin/property"
          className="text-sm font-medium text-[var(--kifaru-accent)] hover:underline"
        >
          Back to properties
        </Link>
        <div
          role="alert"
          className="rounded-lg border border-[#e7dfd1] bg-white p-6 shadow-sm"
        >
          <h1 className="text-lg font-semibold text-[var(--kifaru-primary)]">
            Unable to load property
          </h1>
          <p className="mt-2 text-sm text-[var(--kifaru-body)]">
            {propertyQuery.error?.message ?? `No property was found for "${propertySlug}".`}
          </p>
          <button
            type="button"
            onClick={() => {
              void propertyQuery.refetch();
            }}
            className="mt-4 rounded-md border border-[#d8ccb4] px-4 py-2 text-sm font-semibold text-[var(--kifaru-accent)] hover:bg-[var(--kifaru-background)]"
          >
            Try again
          </button>
        </div>
      </section>
    );
  }

  const loadedProperty = property;
  const contacts = loadedProperty.contacts ?? [];
  const pricingOptions = loadedProperty.pricing_options ?? [];
  const features = loadedProperty.features ?? [];
  const propertyImages = loadedProperty.property_images ?? [];
  const primaryContact = contacts[0];
  const propertySlugDisplay = loadedProperty.slug || "Slug not set";

  function handleDeleteProperty() {
    deleteProperty.mutate(loadedProperty.slug ?? loadedProperty.id, {
      onSuccess: () => router.push("/admin/property"),
    });
  }

  return (
    <section className="admin-page mx-auto max-w-7xl pb-8 text-[var(--kifaru-primary)]">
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
                {propertySlugDisplay}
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
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <Link
            href={`/admin/property/${property.slug ?? property.id}/edit`}
            className="inline-flex h-10 items-center gap-2 rounded-md border border-[#d8ccb4] bg-white px-4 text-sm font-semibold text-[var(--kifaru-accent)] transition hover:bg-[var(--kifaru-background)]"
          >
            <Edit3 className="h-4 w-4" />
            Edit property
          </Link>
          <button
            type="button"
            onClick={() => setIsDeleteDialogOpen(true)}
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
                    <Field label="Property slug" value={propertySlugDisplay} />
                    <Field label="Property name" value={property.name} />
                    <Field
                      label="Category"
                      value={<span className="capitalize">{property.property_category.replace(/_/g, " ")}</span>}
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
                href={`/admin/property/${property.slug ?? property.id}/edit`}
                className="inline-flex h-10 items-center justify-center gap-2 self-start rounded-md border border-[#d8ccb4] px-4 text-sm font-semibold text-[var(--kifaru-accent)] transition hover:bg-[var(--kifaru-background)] sm:self-center"
              >
                <Edit3 className="h-4 w-4" />
                Edit rates
              </Link>
            </section>

            <InfoCard title="Pricing options" description="Configured accommodation and stay rates" action={
              <button type="button" onClick={() => setIsPricingDialogOpen(true)} className="inline-flex h-9 items-center gap-2 rounded-lg bg-[var(--kifaru-primary)] px-3 text-sm font-semibold text-white transition hover:opacity-90">
                <Plus size={16} aria-hidden="true" /> Add pricing
              </button>
            }>
              {isPricingDialogOpen && <PropertyPricingDialog propertySlug={property.slug || propertySlug} propertyName={property.name} onClose={() => setIsPricingDialogOpen(false)} />}
              {pricingOptions.length > 0 ? (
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
                      {pricingOptions.map((option) => (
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

        {activeTab === "Features" ? (
          <InfoCard title="Property features" description="Highlights, facilities, and services available at this property" action={
            <button type="button" onClick={() => setIsFeatureDialogOpen(true)} className="inline-flex h-9 items-center gap-2 rounded-lg bg-[var(--kifaru-primary)] px-3 text-sm font-semibold text-white transition hover:opacity-90">
              <Plus size={16} aria-hidden="true" /> Add feature
            </button>
          }>
            {isFeatureDialogOpen && <PropertyFeatureDialog propertySlug={property.slug || propertySlug} propertyName={property.name} onClose={() => setIsFeatureDialogOpen(false)} />}
            {features.length > 0 ? (
              <ul className="grid gap-4 md:grid-cols-2">
                {features.map((feature, index) => (
                  <li key={feature.id ?? `${feature.feature_type}-${feature.name}-${index}`} className="min-w-0 rounded-lg border border-[#eee4d3] bg-[var(--kifaru-background)] p-5">
                    <div className="flex items-start gap-3">
                      <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-white text-[var(--kifaru-accent)]"><Sparkles size={20} aria-hidden="true" /></span>
                      <div className="min-w-0 flex-1">
                        <span className="inline-flex rounded-full bg-white px-2 py-0.5 text-[11px] font-medium text-[var(--kifaru-body)]">{FEATURE_TYPES.find((type) => type.value === feature.feature_type)?.label ?? feature.feature_type}</span>
                        <h3 className="mt-2 break-words font-semibold text-[var(--kifaru-primary)]">{feature.name}</h3>
                        <p className="mt-2 whitespace-pre-line break-words text-sm leading-6 text-[var(--kifaru-body)]">{feature.description || "No description provided."}</p>
                        {feature.icon && <p className="mt-3 break-all text-xs text-[var(--kifaru-body)]">Icon: {feature.icon}</p>}
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="rounded-lg border border-dashed border-[#e7dfd1] bg-[var(--kifaru-background)] px-5 py-10 text-center">
                <Sparkles size={24} className="mx-auto mb-3 text-[var(--kifaru-accent)]" aria-hidden="true" />
                <p className="text-sm font-semibold">No features added yet</p>
                <p className="mt-1 text-sm text-[var(--kifaru-body)]">Add the facilities and experiences that make this property special.</p>
              </div>
            )}
          </InfoCard>
        ) : null}

        {activeTab === "Gallery" ? (
          <InfoCard
            title="Property gallery"
            description={`${propertyImages.length} images attached to this property`}
          >
            {propertyImages.length > 0 ? (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {propertyImages.map((image) => {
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
                  href={`/admin/property/${property.slug ?? property.id}/edit`}
                  className="mt-4 text-sm font-semibold text-[var(--kifaru-accent)] hover:underline"
                >
                  Edit property
                </Link>
              </div>
            )}
          </InfoCard>
        ) : null}

        {activeTab === "Contacts" ? (
          <InfoCard title="Property contacts" description="People responsible for this property" action={
            <button type="button" onClick={() => setIsContactDialogOpen(true)} className="inline-flex h-9 items-center gap-2 rounded-lg bg-[var(--kifaru-primary)] px-3 text-sm font-semibold text-white transition hover:opacity-90">
              <Plus size={16} aria-hidden="true" /> Add contact
            </button>
          }>
            {isContactDialogOpen && <PropertyContactDialog propertySlug={property.slug || propertySlug} propertyName={property.name} onClose={() => setIsContactDialogOpen(false)} />}
            {contacts.length > 0 ? (
              <div className="grid gap-4 md:grid-cols-2">
                {contacts.map((contact) => (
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

      <AlertDialog
        open={isDeleteDialogOpen}
        onOpenChange={(open) => {
          if (!open && !deleteProperty.isPending) setIsDeleteDialogOpen(false);
        }}
      >
        <AlertDialogContent className="admin-content w-[calc(100%-2rem)] max-w-md gap-0 overflow-hidden rounded-xl border border-[#e9e7df] bg-white p-0 text-[#29382f] shadow-[0_24px_70px_rgba(27,39,30,0.2)]">
          <AlertDialogHeader className="gap-1 p-6 text-left">
            <AlertDialogTitle className="text-lg font-semibold tracking-[-0.025em] text-[#29382f]">
              Delete {loadedProperty.name}?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-sm leading-5 text-[#758077]">
              This will permanently delete this property and its associated data. This action cannot
              be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="mx-0 mb-0 flex-col-reverse rounded-none border-t border-[#eff0eb] bg-[#fbfbf9] p-4 sm:flex-row">
            <AlertDialogCancel
              disabled={deleteProperty.isPending}
              className="border-[#e1e4dc] text-[#526056] hover:bg-[#f1f3ee]"
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              disabled={deleteProperty.isPending}
              onClick={() => void handleDeleteProperty()}
              className="bg-red-600 text-white hover:bg-red-700 focus-visible:ring-red-600/30"
            >
              <Trash2 className="size-4" aria-hidden="true" />
              {deleteProperty.isPending ? "Deleting..." : "Delete property"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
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
