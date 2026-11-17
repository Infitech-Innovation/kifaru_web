"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  BedDouble,
  Building2,
  ChevronDown,
  Edit,
  Eye,
  Home,
  MapPin,
  Plus,
  Search,
  Star,
  Trash2,
  Users,
  type LucideIcon,
} from "lucide-react";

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
import { useDeleteProperty, useProperties } from "@/hooks/useProperty";
import { cn } from "@/lib/utils";
import type { Property } from "@/types/property.types";
import type { PropertyCategory } from "@/types/category.types";

const propertyCategoryOptions = ["all", "retreat", "beachfront", "urban", "coworking"] as const;
type PropertyCategoryFilter = (typeof propertyCategoryOptions)[number];

const categoryLabel: Record<PropertyCategoryFilter, string> = {
  all: "All categories",
  retreat: "Retreat",
  beachfront: "Beachfront",
  urban: "Urban",
  coworking: "Co-working",
};

const categoryTone: Record<PropertyCategory, string> = {
  retreat: "bg-emerald-50 text-emerald-700 ring-emerald-100",
  beachfront: "bg-sky-50 text-sky-700 ring-sky-100",
  urban: "bg-slate-100 text-slate-700 ring-slate-200",
  coworking: "bg-amber-50 text-amber-700 ring-amber-100",
};

function getPropertyImage(property: Property) {
  const image = property.background_image ?? property.property_images[0]?.image;
  return typeof image === "string" ? image : null;
}

function formatCurrency(value: string) {
  return `EUR ${Number(value).toLocaleString("en-US")}`;
}

function getSearchText(property: Property) {
  return [
    property.name,
    property.slug,
    property.tagline,
    property.location,
    property.country,
    property.property_category,
    property.price,
    property.contacts[0]?.name,
    property.contacts[0]?.email,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
}

function SummaryTile({
  label,
  value,
  icon: Icon,
  tone,
}: {
  label: string;
  value: string | number;
  icon: LucideIcon;
  tone: string;
}) {
  return (
    <article className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
      <div className="mb-3 flex items-center justify-between gap-3">
        <span className={cn("grid h-9 w-9 place-items-center rounded-md", tone)}>
          <Icon className="h-4 w-4" />
        </span>
        <span className="text-[11px] font-medium uppercase tracking-[0.12em] text-slate-400">
          Current
        </span>
      </div>
      <p className="text-2xl font-semibold text-slate-950">{value}</p>
      <p className="mt-1 text-xs text-slate-500">{label}</p>
    </article>
  );
}

function PropertyCardSkeleton() {
  return (
    <article
      aria-hidden="true"
      className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm"
    >
      <div className="grid min-h-[240px] lg:grid-cols-[300px_minmax(0,1fr)]">
        <div className="min-h-[220px] animate-pulse bg-slate-100 motion-reduce:animate-none" />
        <div className="flex flex-col gap-5 p-4 sm:p-5">
          <div className="flex items-start justify-between gap-4">
            <div className="w-full max-w-sm space-y-3">
              <div className="h-5 w-28 animate-pulse rounded-md bg-slate-100 motion-reduce:animate-none" />
              <div className="h-7 w-3/4 animate-pulse rounded-md bg-slate-100 motion-reduce:animate-none" />
              <div className="h-4 w-1/2 animate-pulse rounded-md bg-slate-100 motion-reduce:animate-none" />
            </div>
            <div className="h-16 w-32 animate-pulse rounded-md bg-slate-100 motion-reduce:animate-none" />
          </div>
          <div className="h-4 w-full animate-pulse rounded-md bg-slate-100 motion-reduce:animate-none" />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {Array.from({ length: 4 }, (_, index) => (
              <div
                key={index}
                className="h-16 animate-pulse rounded-md bg-slate-100 motion-reduce:animate-none"
              />
            ))}
          </div>
          <div className="h-9 w-full animate-pulse rounded-md bg-slate-100 motion-reduce:animate-none" />
        </div>
      </div>
    </article>
  );
}

function PropertyCard({
  property,
  isDeleting,
  onDelete,
}: {
  property: Property;
  isDeleting: boolean;
  onDelete: (property: Property) => void;
}) {
  const image = getPropertyImage(property);
  const contact = property.contacts[0];
  const categoryClass = categoryTone[property.property_category];

  return (
    <article className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm transition-colors duration-200 hover:border-slate-300">
      <div className="grid min-h-[240px] lg:grid-cols-[300px_minmax(0,1fr)]">
        <Link
          href={`/admin/property/${property.slug ?? property.id}`}
          className="relative block min-h-[220px] overflow-hidden bg-slate-100"
          aria-label={`View ${property.name}`}
        >
          {image ? (
            <Image
              src={image}
              alt={property.name}
              fill
              sizes="(min-width: 1024px) 300px, 100vw"
              className="object-cover transition duration-700 hover:scale-105"
            />
          ) : (
            <div className="grid h-full place-items-center text-slate-400">
              <Home className="h-8 w-8" />
            </div>
          )}
          <div className="absolute left-3 top-3 rounded-md bg-black/55 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-sm">
            {property.property_images.length} images
          </div>
        </Link>

        <div className="flex min-w-0 flex-col p-4 sm:p-5">
          <div className="flex flex-col gap-3 xl:flex-row xl:items-start xl:justify-between">
            <div className="min-w-0">
              <div className="mb-2 flex flex-wrap items-center gap-2">
                <span className={cn("rounded-md px-2.5 py-1 text-[11px] font-semibold ring-1", categoryClass)}>
                  {categoryLabel[property.property_category]}
                </span>
                <span className="rounded-md bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-100">
                  Active
                </span>
              </div>

              <Link
                href={`/admin/property/${property.slug ?? property.id}`}
                className="font-serif text-2xl font-semibold text-[var(--kifaru-primary)] transition hover:text-[var(--kifaru-accent)]"
              >
                {property.name}
              </Link>
              <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-500">
                <MapPin className="h-3.5 w-3.5" />
                {property.location}, {property.country}
              </p>
            </div>

            <div className="shrink-0 rounded-md border border-slate-200 bg-slate-50 px-4 py-3 text-left xl:text-right">
              <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-slate-400">
                Nightly rate
              </p>
              <p className="mt-1 text-lg font-bold text-slate-950">{formatCurrency(property.price)}</p>
            </div>
          </div>

          <p className="mt-4 line-clamp-2 text-sm leading-6 text-slate-600">
            {property.tagline}
          </p>

          <div className="mt-5 grid gap-3 sm:grid-cols-4">
            {[
              { label: "Guests", value: property.max_guests ?? 0, icon: Users },
              { label: "Beds", value: property.bedrooms, icon: BedDouble },
              { label: "Baths", value: property.bathrooms, icon: Home },
              { label: "Rating", value: property.average_rating?.toFixed(1) ?? "N/A", icon: Star },
            ].map(({ label, value, icon: Icon }) => (
              <div key={label} className="rounded-md border border-slate-200 bg-slate-50 p-3">
                <div className="mb-2 flex items-center gap-2 text-[11px] text-slate-500">
                  <Icon className="h-3.5 w-3.5 text-[var(--kifaru-accent)]" />
                  {label}
                </div>
                <p className="text-base font-semibold text-slate-950">{value}</p>
              </div>
            ))}
          </div>

          <div className="mt-5 flex flex-col gap-3 border-t border-slate-200 pt-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0 text-xs text-slate-500">
              <span className="font-medium text-slate-700">{contact?.name ?? "Unassigned"}</span>
              <span className="mx-2 text-slate-300">/</span>
              <span className="truncate">{contact?.email ?? "No contact email"}</span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Link
                href={`/admin/property/${property.slug ?? property.id}`}
                className="inline-flex h-8 items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 text-[0.8rem] font-medium text-slate-700 transition hover:bg-slate-50"
              >
                <Eye className="h-3.5 w-3.5" />
                View
              </Link>
              <Link
                href={`/admin/property/${property.slug ?? property.id}/edit`}
                className="inline-flex h-8 items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 text-[0.8rem] font-medium text-slate-700 transition hover:bg-slate-50"
              >
                <Edit className="h-3.5 w-3.5" />
                Edit
              </Link>
              <button
                type="button"
                onClick={() => onDelete(property)}
                disabled={isDeleting}
                className="inline-flex h-8 items-center gap-1.5 rounded-md border border-red-200 bg-red-50 px-3 text-[0.8rem] font-semibold text-red-700 transition hover:bg-red-100"
              >
                <Trash2 className="h-3.5 w-3.5" />
                {isDeleting ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}

export default function PropertyPage() {
  useEffect(() => {
    const previousTitle = document.title;
    document.title = "Property Inventory | Kifaru";

    return () => {
      document.title = previousTitle;
    };
  }, []);

  const propertiesQuery = useProperties();
  const deleteProperty = useDeleteProperty();
  const [propertyToDelete, setPropertyToDelete] = useState<Property | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<PropertyCategoryFilter>("all");
  const properties = useMemo(
    () => propertiesQuery.data?.results ?? [],
    [propertiesQuery.data],
  );

  const summary = useMemo(() => {
    const total = properties.length;
    const avgRate = Math.round(
      total > 0
        ? properties.reduce((sum, property) => sum + Number(property.price), 0) / total
        : 0,
    );
    const avgRating =
      total > 0
        ? properties.reduce((sum, property) => sum + (property.average_rating ?? 0), 0) / total
        : 0;

    return {
      total,
      avgRate,
      totalCapacity: properties.reduce(
        (sum, property) => sum + (property.max_guests ?? 0),
        0,
      ),
      avgRating: avgRating.toFixed(1),
    };
  }, [properties]);

  const filteredProperties = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return properties.filter((property) => {
      const matchesCategory =
        categoryFilter === "all" || property.property_category === categoryFilter;
      const matchesSearch = !query || getSearchText(property).includes(query);

      return matchesCategory && matchesSearch;
    });
  }, [categoryFilter, properties, searchQuery]);

  function handleDeleteProperty(property: Property) {
    setPropertyToDelete(property);
  }

  function confirmDeleteProperty() {
    if (!propertyToDelete) return;

    deleteProperty.mutate(propertyToDelete.slug ?? propertyToDelete.id, {
      onSuccess: () => setPropertyToDelete(null),
    });
  }

  return (
    <section className="admin-page mx-auto max-w-7xl pb-8">
      <div className="mb-6 flex flex-col gap-4 border-b border-slate-200 pb-5 pt-1 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0">
          <h1 className="m-0 font-serif text-3xl font-medium tracking-tight text-[var(--kifaru-primary)] sm:text-4xl">
            Property
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
            Review every Kifaru property, compare rates and capacity, and open the records that need updates.
          </p>
        </div>

        <div className="flex items-center lg:pb-1">
          <Link
            href="/admin/property/addproperty"
            className="inline-flex h-11 items-center gap-2 rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90"
          >
            <Plus className="h-4 w-4" />
            Add Property
          </Link>
        </div>
      </div>

      <div className="mb-6 grid gap-4 md:grid-cols-4">
        <SummaryTile
          label="Total properties"
          value={summary.total}
          icon={Building2}
          tone="bg-[#f2f6ee] text-[#20392a]"
        />
        <SummaryTile
          label="Guest capacity"
          value={summary.totalCapacity}
          icon={Users}
          tone="bg-[#eef4ff] text-[#214c7b]"
        />
        <SummaryTile
          label="Average nightly rate"
          value={formatCurrency(String(summary.avgRate))}
          icon={Home}
          tone="bg-[#fff7e8] text-[#7a5200]"
        />
        <SummaryTile
          label="Average rating"
          value={summary.avgRating}
          icon={Star}
          tone="bg-[#fff5d8] text-[#8a5b00]"
        />
      </div>

      <div className="mb-6 rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex w-full max-w-xl items-center gap-3 rounded-md border border-slate-200 bg-slate-50 px-3 py-2.5">
            <Search className="h-4 w-4 text-slate-500" />
            <input
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search by property, location, contact, category..."
              aria-label="Search properties"
              className="w-full border-0 bg-transparent text-sm text-slate-700 outline-none placeholder:text-slate-400"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="rounded-md bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-600">
              {filteredProperties.length} results
            </div>

            <label className="relative">
              <select
                aria-label="Filter properties by category"
                value={categoryFilter}
                onChange={(event) => setCategoryFilter(event.target.value as PropertyCategoryFilter)}
                className="h-11 appearance-none rounded-md border border-slate-200 bg-white px-4 pr-9 text-sm font-medium text-slate-700 outline-none transition focus:border-[var(--kifaru-accent)] focus:ring-4 focus:ring-[var(--kifaru-accent)]/10"
              >
                {propertyCategoryOptions.map((category) => (
                  <option key={category} value={category}>
                    {categoryLabel[category]}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            </label>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        {propertiesQuery.isLoading ? (
          <div role="status" aria-label="Loading properties" className="space-y-4">
            {Array.from({ length: 3 }, (_, index) => (
              <PropertyCardSkeleton key={index} />
            ))}
          </div>
        ) : null}

        {propertiesQuery.isError ? (
          <div className="rounded-lg border border-red-200 bg-red-50 p-6 text-sm font-medium text-red-700 shadow-sm">
            Failed to load properties.
          </div>
        ) : null}

        {filteredProperties.map((property) => (
          <PropertyCard
            key={property.id}
            property={property}
            isDeleting={deleteProperty.isPending}
            onDelete={handleDeleteProperty}
          />
        ))}
      </div>

      {!propertiesQuery.isLoading && !propertiesQuery.isError && filteredProperties.length === 0 && (
        <div className="rounded-lg border border-dashed border-slate-300 bg-white p-10 text-center shadow-sm">
          <p className="text-base font-semibold text-slate-800">No properties found</p>
          <p className="mt-2 text-sm text-slate-500">Try a different keyword or category filter.</p>
        </div>
      )}

      <AlertDialog
        open={Boolean(propertyToDelete)}
        onOpenChange={(open) => {
          if (!open && !deleteProperty.isPending) setPropertyToDelete(null);
        }}
      >
        <AlertDialogContent className="admin-content w-[calc(100%-2rem)] max-w-md gap-0 overflow-hidden rounded-xl border border-[#e9e7df] bg-white p-0 text-[#29382f] shadow-[0_24px_70px_rgba(27,39,30,0.2)]">
          <AlertDialogHeader className="gap-1 p-6 text-left">
            <AlertDialogTitle className="text-lg font-semibold tracking-[-0.025em] text-[#29382f]">
              Delete {propertyToDelete?.name ?? "property"}?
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
              onClick={confirmDeleteProperty}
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
