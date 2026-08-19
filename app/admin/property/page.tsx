"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import type { ColumnDef, SortingState, VisibilityState } from "@tanstack/react-table";
import { BedDouble, Download, Edit, Eye, Home, MapPin, Plus, Trash2, Upload, Users } from "lucide-react";

import { DataTable, type BulkAction } from "@/components/datatables/data-table";
import { buttonVariants, Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { propertyDetails } from "@/data/property-details";
import { PropertyStatusBadge, PropertyTypeBadge } from "@/features/admin/property/property-admin-ui";
import { PROPERTY_CATEGORIES } from "@/types/category";
import type { Property } from "@/types/property";

type AdminProperty = Property & {
  status: "Published" | "Draft" | "Archived";
  bookings: number;
  occupancy: string;
};

const properties: AdminProperty[] = propertyDetails.map((property, index) => ({
  ...property,
  status: index % 5 === 1 ? "Draft" : index % 7 === 0 ? "Archived" : "Published",
  bookings: 18 + index * 7,
  occupancy: `${64 + index * 3}%`,
}));

export default function AdminPropertyPage() {
  const [search, setSearch] = React.useState("");
  const [typeFilter, setTypeFilter] = React.useState("all");
  const [density, setDensity] = React.useState<"compact" | "comfortable">("comfortable");
  const [sorting, setSorting] = React.useState<SortingState>([]);
  const [columnVisibility, setColumnVisibility] = React.useState<VisibilityState>({});

  const filteredProperties = React.useMemo(() => {
    const query = search.trim().toLowerCase();

    return properties.filter((property) => {
      const matchesSearch =
        !query ||
        property.name.toLowerCase().includes(query) ||
        property.location.toLowerCase().includes(query) ||
        property.country.toLowerCase().includes(query);
      const matchesType = typeFilter === "all" || property.property_category === typeFilter;

      return matchesSearch && matchesType;
    });
  }, [search, typeFilter]);

  const publishedCount = properties.filter((property) => property.status === "Published").length;
  const totalBedrooms = properties.reduce((sum, property) => sum + property.bedrooms, 0);
  const averageOccupancy = Math.round(
    properties.reduce((sum, property) => sum + Number(property.occupancy.replace("%", "")), 0) / properties.length,
  );
  const activeTypeLabel =
    typeFilter === "all"
      ? "All property types"
      : PROPERTY_CATEGORIES.find((category) => category.value === typeFilter)?.label ?? "Property type";

  const columns = React.useMemo<ColumnDef<AdminProperty>[]>(
    () => [
      {
        id: "select",
        size: 36,
        header: "",
        cell: () => null,
        enableSorting: false,
        enableHiding: false,
      },
      {
        accessorKey: "name",
        header: "Property",
        size: 280,
        cell: ({ row }) => (
          <Link href={`/admin/property/${row.original.id}`} className="flex items-center gap-3">
            <div className="relative h-12 w-16 shrink-0 overflow-hidden rounded-md bg-[var(--kifaru-surface)] ring-1 ring-black/10">
              <Image src={String(row.original.background_image ?? "/images/nyali.webp")} alt="" fill sizes="56px" className="object-cover" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold hover:text-[var(--kifaru-nature)]">{row.original.name}</p>
              <p className="truncate text-xs text-[var(--kifaru-body)]">{row.original.slug}</p>
            </div>
          </Link>
        ),
      },
      {
        accessorKey: "location",
        header: "Location",
        cell: ({ row }) => (
          <span className="inline-flex items-center gap-2 text-sm">
            <MapPin className="h-4 w-4 text-[var(--kifaru-body)]" />
            {row.original.location}, {row.original.country}
          </span>
        ),
      },
      {
        accessorKey: "property_category",
        header: "Type",
        cell: ({ row }) => <PropertyTypeBadge value={row.original.property_category} />,
      },
      {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) => <PropertyStatusBadge status={row.original.status} />,
      },
      {
        accessorKey: "bedrooms",
        header: "Rooms",
        cell: ({ row }) => <span className="text-sm font-medium">{row.original.bedrooms}</span>,
      },
      {
        accessorKey: "max_guests",
        header: "Guests",
        cell: ({ row }) => <span className="text-sm font-medium">{row.original.max_guests}</span>,
      },
      {
        accessorKey: "price",
        header: "Nightly",
        cell: ({ row }) => <span className="text-sm font-semibold">USD {row.original.price}</span>,
      },
      {
        accessorKey: "occupancy",
        header: "Occupancy",
        cell: ({ row }) => <span className="text-sm font-medium">{row.original.occupancy}</span>,
      },
      {
        id: "action",
        header: "",
        size: 52,
        cell: () => null,
        enableSorting: false,
        enableHiding: false,
      },
    ],
    [],
  );

  const rowActions = React.useCallback(
    (property: AdminProperty): BulkAction[] => [
      {
        label: "View Details",
        icon: Eye,
        onSelect: () => {
          window.location.href = `/admin/property/${property.id}`;
        },
      },
      {
        label: "Edit",
        icon: Edit,
        onSelect: () => {
          window.location.href = `/admin/property/${property.id}/edit`;
        },
      },
      {
        label: "Archive",
        icon: Trash2,
        variant: "danger",
        onSelect: () => window.alert(`${property.name} archived.`),
      },
    ],
    [],
  );

  return (
    <section className="space-y-7">
      <div className="overflow-hidden rounded-lg border border-black/10 bg-[#1d1b18] text-white shadow-sm">
        <div className="grid gap-0 lg:grid-cols-[1fr_360px]">
          <div className="px-5 py-6 sm:px-7 lg:px-8">
            <div className="mb-5 flex flex-wrap items-center gap-2 text-[0.72rem] font-semibold uppercase tracking-[0.18em] text-[var(--kifaru-accent)]">
              <span>Admin</span>
              <span className="h-px w-8 bg-[var(--kifaru-accent)]/50" />
              <span>Property Portfolio</span>
            </div>
            <div className="flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
              <div>
                <h1 className="font-serif text-4xl font-medium tracking-normal text-white sm:text-5xl">
                  Properties
                </h1>
                <p className="mt-3 max-w-2xl text-sm leading-6 text-white/68">
                  Curate Kifaru stays with a sharper portfolio view: publication state, capacity, pricing, and property types in one refined workspace.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Button variant="outline" size="sm" className="border-white/15 bg-white/5 text-white hover:bg-white/10 hover:text-white" onClick={() => window.alert("Exporting properties to CSV.")}>
                  <Download className="mr-2 h-4 w-4" />
                  CSV
                </Button>
                <Button variant="outline" size="sm" className="border-white/15 bg-white/5 text-white hover:bg-white/10 hover:text-white" onClick={() => window.alert("Exporting properties to Excel.")}>
                  <Upload className="mr-2 h-4 w-4" />
                  Excel
                </Button>
                <Link href="/admin/property/create" className={buttonVariants({ size: "sm", className: "bg-[var(--kifaru-accent)] text-white hover:bg-[var(--kifaru-accent)]/90" })}>
                  <Plus className="mr-2 h-4 w-4" />
                  Add Property
                </Link>
              </div>
            </div>
          </div>
          <div className="relative hidden min-h-60 border-l border-white/10 lg:block">
            <Image
              src="/images/nyali.webp"
              alt=""
              fill
              sizes="360px"
              className="object-cover opacity-80"
              priority
            />
            <div className="absolute inset-0 bg-gradient-to-l from-transparent to-[#1d1b18]/20" />
            <div className="absolute bottom-4 left-4 right-4 rounded-md border border-white/10 bg-black/30 p-3 backdrop-blur-md">
              <p className="text-xs uppercase tracking-[0.16em] text-white/55">Featured type</p>
              <p className="mt-1 text-sm font-medium">{activeTypeLabel}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-3 border-y border-black/10 py-4 sm:grid-cols-2 xl:grid-cols-4">
        <PortfolioMetric label="Total Properties" value={properties.length} />
        <PortfolioMetric label="Published" value={publishedCount} />
        <PortfolioMetric label="Bedrooms" value={totalBedrooms} icon={BedDouble} />
        <PortfolioMetric label="Avg. Occupancy" value={`${averageOccupancy}%`} icon={Users} />
      </div>

      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="grid w-full grid-cols-1 gap-3 md:max-w-2xl md:grid-cols-[1fr_240px]">
          <Input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search properties..."
            aria-label="Search properties"
            className="h-11 bg-white/80"
          />
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="h-11 bg-white/80">
              <SelectValue placeholder="Property type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All property types</SelectItem>
              {PROPERTY_CATEGORIES.map((category) => (
                <SelectItem key={category.value} value={category.value}>
                  {category.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <p className="text-sm text-[var(--kifaru-body)]">
          Showing <span className="font-medium text-[var(--kifaru-primary)]">{filteredProperties.length}</span> of{" "}
          <span className="font-medium text-[var(--kifaru-primary)]">{properties.length}</span>
        </p>
      </div>

      <div className="-mx-2 sm:mx-0">
        <DataTable
          columns={columns}
          data={filteredProperties}
          getRowId={(property) => String(property.id)}
          density={density}
          onDensityChange={setDensity}
          columnVisibility={columnVisibility}
          onColumnVisibilityChange={setColumnVisibility}
          sorting={sorting}
          onSortingChange={setSorting}
          totalRows={filteredProperties.length}
          pageSize={8}
          minWidth="min-w-[1040px]"
          entityName="property"
          rowActions={rowActions}
          bulkActions={[
            {
              label: "Publish",
              icon: Home,
              onSelect: (ids) => window.alert(`${ids.length} properties queued for publishing.`),
            },
            {
              label: "Archive",
              icon: Trash2,
              variant: "danger",
              onSelect: (ids) => window.alert(`${ids.length} properties archived.`),
            },
          ]}
          emptyState={<p className="text-sm text-[var(--kifaru-body)]">No properties match your filters.</p>}
          onRowClick={(property) => {
            window.location.href = `/admin/property/${property.id}`;
          }}
        />
      </div>
    </section>
  );
}

function PortfolioMetric({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: string | number;
  icon?: typeof BedDouble;
}) {
  return (
    <div className="flex items-center justify-between gap-4 px-1 sm:border-r sm:border-black/10 sm:pr-5 sm:last:border-r-0">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--kifaru-body)]">{label}</p>
        <p className="mt-1 text-2xl font-semibold tracking-normal text-[var(--kifaru-primary)]">{value}</p>
      </div>
      {Icon ? (
        <span className="flex h-10 w-10 items-center justify-center rounded-md bg-[var(--kifaru-chip)]/55 text-[var(--kifaru-primary)]">
          <Icon className="h-5 w-5" />
        </span>
      ) : null}
    </div>
  );
}
