"use client";

import type * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, Building2, CheckCircle2, Home, MapPin, Save, Sparkles } from "lucide-react";

import { buttonVariants, Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { PROPERTY_CATEGORIES } from "@/types/category";
import type { Property } from "@/types/property";

export function AdminPageHeader({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
      <div>
        <p className="mb-2 font-mono text-xs uppercase tracking-[0.12em] text-[var(--kifaru-accent)]">
          Admin
        </p>
        <h1 className="m-0 font-serif text-4xl font-medium text-[var(--kifaru-primary)]">
          {title}
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--kifaru-body)]">
          {description}
        </p>
      </div>
      {children ? <div className="flex flex-wrap items-center gap-2">{children}</div> : null}
    </div>
  );
}

export function PropertyStatusBadge({ status }: { status: "Published" | "Draft" | "Archived" }) {
  const styles = {
    Published: "border-emerald-200 bg-emerald-50 text-emerald-700",
    Draft: "border-amber-200 bg-amber-50 text-amber-700",
    Archived: "border-slate-200 bg-slate-50 text-slate-600",
  };

  return (
    <span className={cn("inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium", styles[status])}>
      {status}
    </span>
  );
}

export function PropertyTypeBadge({ value }: { value: Property["property_category"] }) {
  const label = PROPERTY_CATEGORIES.find((category) => category.value === value)?.label ?? value;

  return (
    <span className="inline-flex items-center rounded-full border border-[var(--kifaru-chip)] bg-[var(--kifaru-chip)]/50 px-2.5 py-1 text-xs font-medium text-[var(--kifaru-primary)]">
      {label}
    </span>
  );
}

export function PropertyForm({ property, mode }: { property?: Property; mode: "create" | "edit" }) {
  const isEdit = mode === "edit";
  const fallback = {
    name: "",
    slug: "",
    tagline: "",
    location: "",
    country: "Kenya",
    property_category: "retreat" as Property["property_category"],
    price: "",
    description: "",
    bedrooms: 0,
    bathrooms: 0,
    max_guests: 0,
    min_nights: 1,
    check_in_time: "15:00",
    check_out_time: "11:00",
    prepayment_percentage: 50,
    cancellation_days: 14,
    location_description: "",
    wifi_password: "",
    background_image: "/images/nyali.webp",
  };
  const values = property ?? fallback;

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        window.alert(isEdit ? "Property changes saved." : "Property created.");
      }}
      className="grid grid-cols-1 gap-6 xl:grid-cols-[1fr_360px]"
    >
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--kifaru-chip)]/70 text-[var(--kifaru-primary)]">
                <Building2 className="h-5 w-5" />
              </div>
              <div>
                <CardTitle>Property Details</CardTitle>
                <CardDescription>Core listing identity, type, and guest-facing summary</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="property-name">Property Name</Label>
              <Input id="property-name" defaultValue={values.name} placeholder="e.g. Ocean Kifaru" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="property-slug">Slug</Label>
              <Input id="property-slug" defaultValue={values.slug} placeholder="ocean-kifaru" />
            </div>
            <div className="space-y-2">
              <Label>Property Type</Label>
              <Select defaultValue={values.property_category}>
                <SelectTrigger>
                  <SelectValue placeholder="Select property type" />
                </SelectTrigger>
                <SelectContent>
                  {PROPERTY_CATEGORIES.map((category) => (
                    <SelectItem key={category.value} value={category.value}>
                      {category.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="tagline">Tagline</Label>
              <Input id="tagline" defaultValue={values.tagline} placeholder="A quiet coastal retreat..." />
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="description">Description</Label>
              <Textarea id="description" rows={5} defaultValue={values.description} placeholder="Describe the stay experience" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--kifaru-chip)]/70 text-[var(--kifaru-primary)]">
                <MapPin className="h-5 w-5" />
              </div>
              <div>
                <CardTitle>Location</CardTitle>
                <CardDescription>Address context and destination copy</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="location">Location</Label>
              <Input id="location" defaultValue={values.location} placeholder="Nyali" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="country">Country</Label>
              <Input id="country" defaultValue={values.country} required />
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="location-description">Location Description</Label>
              <Textarea id="location-description" rows={4} defaultValue={values.location_description} />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--kifaru-chip)]/70 text-[var(--kifaru-primary)]">
                <Home className="h-5 w-5" />
              </div>
              <div>
                <CardTitle>Capacity & Rules</CardTitle>
                <CardDescription>Rooms, guests, booking rules, and arrival timing</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <NumberInput id="bedrooms" label="Bedrooms" value={values.bedrooms} />
            <NumberInput id="bathrooms" label="Bathrooms" value={values.bathrooms} />
            <NumberInput id="max-guests" label="Max Guests" value={values.max_guests ?? 0} />
            <NumberInput id="min-nights" label="Min Nights" value={values.min_nights} />
            <div className="space-y-2">
              <Label htmlFor="check-in">Check-in</Label>
              <Input id="check-in" type="time" defaultValue={values.check_in_time} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="check-out">Check-out</Label>
              <Input id="check-out" type="time" defaultValue={values.check_out_time} />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-6">
        <Card className="xl:sticky xl:top-6">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--kifaru-chip)]/70 text-[var(--kifaru-primary)]">
                <Sparkles className="h-5 w-5" />
              </div>
              <div>
                <CardTitle>Publishing Setup</CardTitle>
                <CardDescription>Pricing, hero image, and listing readiness</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="price">Nightly Price</Label>
              <Input id="price" defaultValue={values.price} placeholder="380" />
            </div>
            <NumberInput id="prepayment" label="Prepayment %" value={values.prepayment_percentage} />
            <NumberInput id="cancellation" label="Cancellation Days" value={values.cancellation_days} />
            <div className="space-y-2">
              <Label htmlFor="wifi">Wi-Fi Password</Label>
              <Input id="wifi" defaultValue={values.wifi_password} placeholder="Shared on arrival" />
            </div>
            <div className="overflow-hidden rounded-lg border border-black/10 bg-[var(--kifaru-surface)]">
              <div className="relative aspect-[4/3]">
                <Image
                  src={String(values.background_image ?? "/images/nyali.webp")}
                  alt=""
                  fill
                  className="object-cover"
                  sizes="360px"
                />
              </div>
              <div className="p-3 text-xs text-[var(--kifaru-body)]">
                Hero image preview. Upload wiring can attach to this same field.
              </div>
            </div>
            <div className="rounded-lg border border-[var(--kifaru-chip)] bg-[var(--kifaru-chip)]/30 p-3">
              <div className="mb-2 flex items-center gap-2 text-sm font-medium">
                <CheckCircle2 className="h-4 w-4 text-[var(--kifaru-nature)]" />
                Listing checklist
              </div>
              <div className="space-y-1 text-xs leading-5 text-[var(--kifaru-body)]">
                <p>Property type is selected from the shared type definitions.</p>
                <p>Capacity, pricing, and destination copy are ready for review.</p>
                <p>Public listing can use the same property data shape.</p>
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <Button type="submit" className="h-10">
                <Save className="mr-2 h-4 w-4" />
                {isEdit ? "Save Changes" : "Create Property"}
              </Button>
              <Link href={isEdit && property ? `/admin/property/${property.id}` : "/admin/property"} className={buttonVariants({ variant: "outline", size: "lg", className: "h-10" })}>
                Cancel
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </form>
  );
}

function NumberInput({ id, label, value }: { id: string; label: string; value: number }) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <Input id={id} type="number" min="0" defaultValue={value} />
    </div>
  );
}

export function BackToProperties({
  label = "Back to Properties",
  href = "/admin/property",
}: {
  label?: string;
  href?: string;
}) {
  return (
    <Link href={href} className={buttonVariants({ variant: "outline", size: "sm" })}>
      <ArrowLeft className="mr-2 h-4 w-4" />
      {label}
    </Link>
  );
}
