"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowLeft,
  Building2,
  Calendar,
  Check,
  CreditCard,
  ImagePlus,
  MapPin,
  Ruler,
  Save,
  UserRound,
  type LucideIcon,
} from "lucide-react";
import { Controller, useForm, type SubmitHandler } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { usePropertyDetails, useUpdateProperty } from "@/hooks/useProperty";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { propertyDetails } from "@/data/property-details";
import {
  propertyCategoryOptions,
  propertyFormToPayload,
  propertyFormSchema,
  type PropertyFormInput,
  type PropertyFormValues,
} from "@/schemas/property";

const formatImageValue = (image: File | string | null) =>
  typeof image === "string" ? image : image ? image.name : "No image";

function FormSection({
  title,
  description,
  icon: Icon,
  children,
}: {
  title: string;
  description: string;
  icon: LucideIcon;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-md border border-[#e7dfd1] bg-white shadow-sm">
      <div className="flex items-start gap-4 border-b border-[#f0e8da] px-5 py-5 sm:px-7">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-md bg-[var(--kifaru-chip)] text-[var(--kifaru-accent)]">
          <Icon className="h-5 w-5" />
        </span>
        <div>
          <h2 className="text-base font-semibold text-[var(--kifaru-primary)]">{title}</h2>
          <p className="mt-1 text-sm leading-5 text-[var(--kifaru-body)]">{description}</p>
        </div>
      </div>
      <div className="p-5 sm:p-7">{children}</div>
    </section>
  );
}

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="text-xs font-medium text-red-600">{message}</p>;
}

function PropertyEditSkeleton() {
  return (
    <section
      role="status"
      aria-label="Loading property editor"
      className="mx-auto max-w-7xl space-y-6 pb-10"
    >
      <div aria-hidden="true">
        <div className="mb-6 h-4 w-56 animate-pulse rounded-md bg-slate-100 motion-reduce:animate-none" />
        <div className="mb-6 flex items-center gap-4 border-b border-[#e7dfd1] pb-6">
          <div className="h-14 w-14 shrink-0 animate-pulse rounded-md bg-slate-100 motion-reduce:animate-none" />
          <div className="w-full max-w-lg space-y-3">
            <div className="h-4 w-32 animate-pulse rounded-md bg-slate-100 motion-reduce:animate-none" />
            <div className="h-8 w-3/4 animate-pulse rounded-md bg-slate-100 motion-reduce:animate-none" />
            <div className="h-4 w-1/2 animate-pulse rounded-md bg-slate-100 motion-reduce:animate-none" />
          </div>
        </div>
        <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
          <div className="space-y-6">
            {Array.from({ length: 5 }, (_, index) => (
              <div
                key={index}
                className="space-y-5 rounded-md border border-[#e7dfd1] bg-white p-5 shadow-sm sm:p-7"
              >
                <div className="flex items-center gap-3 border-b border-[#f0e8da] pb-4">
                  <div className="h-10 w-10 animate-pulse rounded-md bg-slate-100 motion-reduce:animate-none" />
                  <div className="space-y-2">
                    <div className="h-4 w-36 animate-pulse rounded-md bg-slate-100 motion-reduce:animate-none" />
                    <div className="h-3 w-56 animate-pulse rounded-md bg-slate-100 motion-reduce:animate-none" />
                  </div>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  {Array.from({ length: index === 0 ? 6 : 4 }, (_, fieldIndex) => (
                    <div key={fieldIndex} className="space-y-2">
                      <div className="h-3 w-24 animate-pulse rounded-md bg-slate-100 motion-reduce:animate-none" />
                      <div className="h-11 animate-pulse rounded-md bg-slate-100 motion-reduce:animate-none" />
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <div className="space-y-5 rounded-md border border-[#e7dfd1] bg-white p-5 shadow-sm sm:p-6">
            <div className="h-6 w-40 animate-pulse rounded-md bg-slate-100 motion-reduce:animate-none" />
            <div className="h-4 w-28 animate-pulse rounded-md bg-slate-100 motion-reduce:animate-none" />
            <div className="grid grid-cols-2 gap-3">
              {Array.from({ length: 6 }, (_, index) => (
                <div
                  key={index}
                  className="h-16 animate-pulse rounded-md bg-slate-100 motion-reduce:animate-none"
                />
              ))}
            </div>
            <div className="h-10 animate-pulse rounded-md bg-slate-100 motion-reduce:animate-none" />
            <div className="h-10 animate-pulse rounded-md bg-slate-100 motion-reduce:animate-none" />
            <div className="h-11 animate-pulse rounded-md bg-slate-100 motion-reduce:animate-none" />
          </div>
        </div>
      </div>
    </section>
  );
}

const fieldClass = "space-y-2";
const formControlClass =
  "[&_[data-slot=input]]:h-11 [&_[data-slot=input]]:rounded-md [&_[data-slot=input]]:border-0 [&_[data-slot=input]]:bg-[#172338]/[0.045] [&_[data-slot=input]]:px-3.5 [&_[data-slot=input]]:text-sm [&_[data-slot=input]]:text-[#172338] [&_[data-slot=input]]:outline-none [&_[data-slot=input]]:transition-colors [&_[data-slot=input]::placeholder]:text-[#172338]/35 [&_[data-slot=input]]:focus-visible:bg-[#A9793E]/[0.08] [&_[data-slot=input]]:focus-visible:ring-2 [&_[data-slot=input]]:focus-visible:ring-[#A9793E]/40 [&_[data-slot=select-trigger]]:h-11 [&_[data-slot=select-trigger]]:w-full [&_[data-slot=select-trigger]]:rounded-md [&_[data-slot=select-trigger]]:border-0 [&_[data-slot=select-trigger]]:bg-[#172338]/[0.045] [&_[data-slot=select-trigger]]:px-3.5 [&_[data-slot=select-trigger]]:text-sm [&_[data-slot=select-trigger]]:text-[#172338] [&_[data-slot=select-trigger]]:outline-none [&_[data-slot=select-trigger]]:transition-colors [&_[data-slot=select-trigger]]:focus-visible:bg-[#A9793E]/[0.08] [&_[data-slot=select-trigger]]:focus-visible:ring-2 [&_[data-slot=select-trigger]]:focus-visible:ring-[#A9793E]/40 [&_[data-slot=textarea]]:min-h-28 [&_[data-slot=textarea]]:rounded-md [&_[data-slot=textarea]]:border-0 [&_[data-slot=textarea]]:bg-[#172338]/[0.045] [&_[data-slot=textarea]]:px-3.5 [&_[data-slot=textarea]]:py-3 [&_[data-slot=textarea]]:text-sm [&_[data-slot=textarea]]:text-[#172338] [&_[data-slot=textarea]]:outline-none [&_[data-slot=textarea]]:transition-colors [&_[data-slot=textarea]::placeholder]:text-[#172338]/35 [&_[data-slot=textarea]]:focus-visible:bg-[#A9793E]/[0.08] [&_[data-slot=textarea]]:focus-visible:ring-2 [&_[data-slot=textarea]]:focus-visible:ring-[#A9793E]/40";

export default function EditPropertyPage() {
  const router = useRouter();
  const params = useParams();
  const propertyId = Array.isArray(params.id) ? params.id[0] : String(params.id);
  const propertyQuery = usePropertyDetails(propertyId);
  const updateProperty = useUpdateProperty();
  const fallbackProperty =
    propertyDetails.find((item) => String(item.id) === propertyId) || propertyDetails[0];
  const property = propertyQuery.data ?? fallbackProperty;
  const contact = property.contacts[0];
  const propertyCode = `KIF-${String(property.id).padStart(3, "0")}`;
  const {
    control,
    handleSubmit,
    register,
    reset,
    formState: { errors },
  } = useForm<PropertyFormInput, unknown, PropertyFormValues>({
    resolver: zodResolver(propertyFormSchema),
    defaultValues: {
      name: property.name,
      slug: property.slug ?? String(property.id),
      category: property.property_category,
      status: property.background_image ? "active" : "pending",
      nightly_rate: Number(property.price),
      tagline: property.tagline,
      description: property.description,
      country: property.country,
      location: property.location,
      address: property.location_description,
      check_in: property.check_in_time,
      check_out: property.check_out_time,
      prepayment_percentage: property.prepayment_percentage,
      cancellation_days: property.cancellation_days,
      area: property.square_meters ?? 0,
      guests: property.max_guests ?? 0,
      bedrooms: property.bedrooms,
      bathrooms: property.bathrooms,
      min_nights: property.min_nights,
      terrace: property.terrace_size ?? 0,
      wifi: property.wifi_password,
      contact_name: contact?.name ?? "",
      contact_email: contact?.email ?? "",
      contact_phone: contact?.phone ?? "",
      contact_whatsapp: contact?.whatsapp ?? "",
      instant_booking: true,
      whatsapp_enabled: Boolean(contact?.whatsapp),
    },
  });
  const [backgroundImage, setBackgroundImage] = useState<File | null>(null);
  const [galleryImages, setGalleryImages] = useState<File[]>([]);
  const currentBackgroundImage =
    typeof property.background_image === "string" ? property.background_image : null;
  const backgroundPreviewUrl = useMemo(
    () => (backgroundImage ? URL.createObjectURL(backgroundImage) : null),
    [backgroundImage],
  );
  const galleryPreviewUrls = useMemo(
    () => galleryImages.map((file) => URL.createObjectURL(file)),
    [galleryImages],
  );

  useEffect(() => {
    return () => {
      if (backgroundPreviewUrl) URL.revokeObjectURL(backgroundPreviewUrl);
    };
  }, [backgroundPreviewUrl]);

  useEffect(() => {
    return () => {
      galleryPreviewUrls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [galleryPreviewUrls]);

  useEffect(() => {
    if (!propertyQuery.data) return;

    const nextContact = propertyQuery.data.contacts[0];
    reset({
      name: propertyQuery.data.name,
      slug: propertyQuery.data.slug ?? String(propertyQuery.data.id),
      category: propertyQuery.data.property_category,
      status: propertyQuery.data.background_image ? "active" : "pending",
      nightly_rate: Number(propertyQuery.data.price),
      tagline: propertyQuery.data.tagline,
      description: propertyQuery.data.description,
      country: propertyQuery.data.country,
      location: propertyQuery.data.location,
      address: propertyQuery.data.location_description,
      check_in: propertyQuery.data.check_in_time,
      check_out: propertyQuery.data.check_out_time,
      prepayment_percentage: propertyQuery.data.prepayment_percentage,
      cancellation_days: propertyQuery.data.cancellation_days,
      area: propertyQuery.data.square_meters ?? 0,
      guests: propertyQuery.data.max_guests ?? 0,
      bedrooms: propertyQuery.data.bedrooms,
      bathrooms: propertyQuery.data.bathrooms,
      min_nights: propertyQuery.data.min_nights,
      terrace: propertyQuery.data.terrace_size ?? 0,
      wifi: propertyQuery.data.wifi_password,
      contact_name: nextContact?.name ?? "",
      contact_email: nextContact?.email ?? "",
      contact_phone: nextContact?.phone ?? "",
      contact_whatsapp: nextContact?.whatsapp ?? "",
      instant_booking: true,
      whatsapp_enabled: Boolean(nextContact?.whatsapp),
    });
  }, [propertyQuery.data, reset]);

  const onSubmit: SubmitHandler<PropertyFormValues> = async (values) => {
    await updateProperty.mutateAsync({
      slug: propertyId,
      property: propertyFormToPayload(values, {
        backgroundImage,
        galleryImages,
      }),
    });
    router.push(`/admin/property/${propertyId}`);
  };

  if (propertyQuery.isLoading) {
    return <PropertyEditSkeleton />;
  }

  return (
    <section className="mx-auto max-w-7xl pb-10 text-[var(--kifaru-primary)]">
      <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-2 text-sm">
        <Link href="/admin/property" className="font-medium text-[var(--kifaru-accent)] hover:underline">
          Properties
        </Link>
        <span className="text-[#d8ccb4]">/</span>
        <Link
          href={`/admin/property/${property.id}`}
          className="max-w-[200px] truncate font-medium text-[var(--kifaru-accent)] hover:underline"
        >
          {property.name}
        </Link>
        <span className="text-[#d8ccb4]">/</span>
        <span className="text-[var(--kifaru-body)]">Edit</span>
      </nav>

      <header className="mb-6 flex flex-col gap-5 border-b border-[#e7dfd1] pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-4">
          <div className="grid h-14 w-14 shrink-0 place-items-center rounded-md bg-[var(--kifaru-chip)] text-[var(--kifaru-accent)]">
            <Building2 className="h-7 w-7" />
          </div>
          <div className="min-w-0">
            <p className="mb-1 text-xs font-bold uppercase tracking-[0.14em] text-[var(--kifaru-accent)]">
              {propertyCode} <span className="px-1 text-[#d8ccb4]">/</span> Property management
            </p>
            <h1 className="truncate font-serif text-3xl font-semibold text-[var(--kifaru-primary)] sm:text-4xl">
              Edit {property.name}
            </h1>
            <p className="mt-2 text-sm leading-5 text-[var(--kifaru-body)]">
              Update listing details, imagery, contacts, and stay setup.
            </p>
          </div>
        </div>
        <Link
          href={`/admin/property/${property.id}`}
          className="inline-flex h-10 shrink-0 items-center justify-center gap-2 self-start rounded-md border border-[#d8ccb4] bg-white px-4 text-sm font-semibold text-[var(--kifaru-primary)] transition hover:bg-[var(--kifaru-background)] sm:self-center"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to profile
        </Link>
      </header>

      <form
        id="edit-property-form"
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className={`grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_340px] ${formControlClass}`}
      >
        <div className="space-y-6">
          <FormSection
            title="Property details"
            description="Update the property identity, category, status, and listing copy."
            icon={Building2}
          >
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="property-name">Property name</Label>
                <Input id="property-name" placeholder="Property name" {...register("name")} />
                <FieldError message={errors.name?.message} />
              </div>
              <div className={fieldClass}>
                <Label htmlFor="property-slug">Property slug</Label>
                <Input id="property-slug" placeholder="property-name" {...register("slug")} />
                <FieldError message={errors.slug?.message} />
              </div>
              <div className={fieldClass}>
                <Label>Category</Label>
                <Controller
                  control={control}
                  name="category"
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger>
                        <SelectValue placeholder="Choose a category" />
                      </SelectTrigger>
                      <SelectContent>
                        {propertyCategoryOptions.map((category) => (
                          <SelectItem key={category} value={category}>
                            {category.replace(/_/g, " ")}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
                <FieldError message={errors.category?.message} />
              </div>
              <div className={fieldClass}>
                <Label>Property status</Label>
                <Controller
                  control={control}
                  name="status"
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger>
                        <SelectValue placeholder="Choose a status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="active">Active</SelectItem>
                        <SelectItem value="pending">Pending</SelectItem>
                        <SelectItem value="closed">Closed</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                />
                <FieldError message={errors.status?.message} />
              </div>
              <div className={fieldClass}>
                <Label htmlFor="tagline">Tagline</Label>
                <Input id="tagline" placeholder="A short introduction" {...register("tagline")} />
                <FieldError message={errors.tagline?.message} />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  rows={5}
                  placeholder="Describe the property and what makes it special."
                  {...register("description")}
                />
                <FieldError message={errors.description?.message} />
              </div>
            </div>
          </FormSection>

          <FormSection
            title="Location and arrival"
            description="Manage the destination, address, and check-in details."
            icon={MapPin}
          >
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <div className={fieldClass}>
                <Label htmlFor="country">Country</Label>
                <Input id="country" {...register("country")} />
                <FieldError message={errors.country?.message} />
              </div>
              <div className={fieldClass}>
                <Label htmlFor="location">City or area</Label>
                <Input id="location" placeholder="Location" {...register("location")} />
                <FieldError message={errors.location?.message} />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="address">Address or location description</Label>
                <Input id="address" placeholder="Street address or directions" {...register("address")} />
                <FieldError message={errors.address?.message} />
              </div>
              <div className={fieldClass}>
                <Label htmlFor="check-in">Check-in time</Label>
                <Input id="check-in" type="time" {...register("check_in")} />
                <FieldError message={errors.check_in?.message} />
              </div>
              <div className={fieldClass}>
                <Label htmlFor="check-out">Check-out time</Label>
                <Input id="check-out" type="time" {...register("check_out")} />
                <FieldError message={errors.check_out?.message} />
              </div>
            </div>
          </FormSection>

          <FormSection
            title="Pricing and stay rules"
            description="Set the base rate, payment terms, and accommodation pricing."
            icon={CreditCard}
          >
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
              <div className={fieldClass}>
                <Label htmlFor="nightly-rate">Nightly rate (EUR)</Label>
                <Input id="nightly-rate" type="number" min="0" step="any" {...register("nightly_rate")} />
                <FieldError message={errors.nightly_rate?.message} />
              </div>
              <div className={fieldClass}>
                <Label htmlFor="prepayment">Prepayment (%)</Label>
                <Input id="prepayment" type="number" min="0" max="100" {...register("prepayment_percentage")} />
                <FieldError message={errors.prepayment_percentage?.message} />
              </div>
              <div className={fieldClass}>
                <Label htmlFor="cancellation">Cancellation notice (days)</Label>
                <Input id="cancellation" type="number" min="0" {...register("cancellation_days")} />
                <FieldError message={errors.cancellation_days?.message} />
              </div>
            </div>

            <div className="mt-7 border-t border-[#f0e8da] pt-6">
              <div className="mb-4">
                <h3 className="text-sm font-semibold text-[var(--kifaru-primary)]">Pricing options</h3>
                <p className="mt-1 text-xs leading-5 text-[var(--kifaru-body)]">
                  Configured rates for each accommodation type.
                </p>
              </div>
              {property.pricing_options.length > 0 ? (
                <div className="space-y-4">
                  {property.pricing_options.map((option, index) => (
                    <div
                      key={option.id ?? `${option.accommodation_type}-${option.stay_type}`}
                      className="rounded-md border border-[#eee4d3] bg-[var(--kifaru-background)] p-4"
                    >
                      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                        <p className="text-sm font-semibold capitalize text-[var(--kifaru-primary)]">
                          {option.accommodation_type.replace(/_/g, " ")}
                        </p>
                        <span className="rounded-md bg-[var(--kifaru-chip)] px-2.5 py-1 text-xs font-semibold capitalize text-[var(--kifaru-primary)]">
                          {option.stay_type.replace(/_/g, " ")}
                        </span>
                      </div>
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
                        <div className={fieldClass}>
                          <Label htmlFor={`pricing-guests-${index}`}>Guests</Label>
                          <Input id={`pricing-guests-${index}`} type="number" min="0" defaultValue={option.number_of_guests} />
                        </div>
                        <div className={fieldClass}>
                          <Label htmlFor={`pricing-min-${index}`}>Minimum nights</Label>
                          <Input id={`pricing-min-${index}`} type="number" min="1" defaultValue={option.min_nights} />
                        </div>
                        <div className={fieldClass}>
                          <Label htmlFor={`pricing-nightly-${index}`}>Nightly rate</Label>
                          <Input id={`pricing-nightly-${index}`} type="number" min="0" defaultValue={option.price_per_night ?? property.price} />
                        </div>
                        <div className={fieldClass}>
                          <Label htmlFor={`pricing-weekly-${index}`}>Weekly rate</Label>
                          <Input id={`pricing-weekly-${index}`} type="number" min="0" defaultValue={option.weekly_price ?? ""} />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="rounded-md bg-[var(--kifaru-background)] p-4 text-sm text-[var(--kifaru-body)]">
                  No accommodation-specific pricing options are configured.
                </p>
              )}
            </div>
          </FormSection>

          <FormSection
            title="Property photos"
            description="Replace the cover image or select new gallery images."
            icon={ImagePlus}
          >
            <div className="overflow-hidden rounded-md border border-[#eee4d3] bg-[var(--kifaru-background)]">
              <div className="grid grid-cols-1 divide-y divide-[#eee4d3] md:grid-cols-2 md:divide-x md:divide-y-0">
              <div className={`${fieldClass} p-4 sm:p-5`}>
                <Label htmlFor="background-image">Cover image</Label>
                <Input
                  id="background-image"
                  name="background_image"
                  type="file"
                  accept="image/*"
                  className="h-auto min-h-11 cursor-pointer rounded-md border-dashed border-slate-300 bg-slate-50 px-3 py-2 text-xs file:mr-3 file:rounded-md file:bg-white file:px-3 file:py-1.5 file:text-xs file:font-semibold"
                  onChange={(event) => setBackgroundImage(event.target.files?.[0] ?? null)}
                />
                <p className="truncate text-xs text-[var(--kifaru-body)]">
                  {backgroundImage ? backgroundImage.name : `Current: ${formatImageValue(property.background_image)}`}
                </p>
                {(backgroundPreviewUrl || currentBackgroundImage) ? (
                  <div className="relative aspect-video overflow-hidden rounded-md border border-[#eee4d3] bg-[var(--kifaru-background)]">
                    <Image
                      src={backgroundPreviewUrl ?? currentBackgroundImage ?? ""}
                      alt={`${property.name} cover preview`}
                      fill
                      sizes="(min-width: 768px) 50vw, 100vw"
                      className="object-cover"
                      unoptimized={Boolean(backgroundPreviewUrl)}
                    />
                  </div>
                ) : (
                  <div className="flex aspect-video items-center justify-center rounded-md border border-dashed border-[#d8ccb4] bg-[var(--kifaru-background)] text-sm text-[var(--kifaru-body)]">
                    No cover image selected
                  </div>
                )}
              </div>

              <div className={`${fieldClass} p-4 sm:p-5`}>
                <Label htmlFor="property-images">Gallery images</Label>
                <Input
                  id="property-images"
                  name="property_images"
                  type="file"
                  accept="image/*"
                  multiple
                  className="h-auto min-h-11 cursor-pointer rounded-md border-dashed border-slate-300 bg-slate-50 px-3 py-2 text-xs file:mr-3 file:rounded-md file:bg-white file:px-3 file:py-1.5 file:text-xs file:font-semibold"
                  onChange={(event) => setGalleryImages(Array.from(event.target.files ?? []))}
                />
                <p className="text-xs text-[var(--kifaru-body)]">
                  {galleryImages.length > 0
                    ? `${galleryImages.length} new image${galleryImages.length === 1 ? "" : "s"} selected`
                    : `${property.property_images.length} current gallery images`}
                </p>
                {(galleryImages.length > 0 || property.property_images.length > 0) ? (
                  <div className="grid grid-cols-2 gap-3">
                    {galleryImages.length > 0
                      ? galleryImages.map((file, index) => (
                          <div
                            key={`${file.name}-${file.lastModified}`}
                            className="overflow-hidden rounded-md border border-[#eee4d3] bg-white"
                          >
                            <div className="relative aspect-[4/3] bg-[var(--kifaru-background)]">
                              <Image
                                src={galleryPreviewUrls[index]}
                                alt={`Selected gallery preview ${index + 1}`}
                                fill
                                sizes="(min-width: 1024px) 20vw, 50vw"
                                className="object-cover"
                                unoptimized
                              />
                            </div>
                            <p className="truncate px-3 py-2 text-xs text-[var(--kifaru-body)]">{file.name}</p>
                          </div>
                        ))
                      : property.property_images.map((image) => (
                          <div
                            key={image.id ?? image.order}
                            className="overflow-hidden rounded-md border border-[#eee4d3] bg-white"
                          >
                            {typeof image.image === "string" ? (
                              <div className="relative aspect-[4/3] bg-[var(--kifaru-background)]">
                                <Image
                                  src={image.image}
                                  alt={`${property.name} ${image.category} preview`}
                                  fill
                                  sizes="(min-width: 1024px) 20vw, 50vw"
                                  className="object-cover"
                                />
                              </div>
                            ) : (
                              <div className="flex aspect-[4/3] items-center justify-center bg-[var(--kifaru-background)] text-xs text-[var(--kifaru-body)]">
                                No preview
                              </div>
                            )}
                            <div className="px-3 py-2">
                              <p className="truncate text-xs font-semibold capitalize text-[var(--kifaru-primary)]">
                                {image.category.replace(/_/g, " ")}
                              </p>
                              <p className="mt-1 truncate text-xs text-[var(--kifaru-body)]">
                                {formatImageValue(image.image)}
                              </p>
                            </div>
                          </div>
                        ))}
                  </div>
                ) : (
                  <div className="flex aspect-video items-center justify-center rounded-md border border-dashed border-[#d8ccb4] bg-[var(--kifaru-background)] text-sm text-[var(--kifaru-body)]">
                    No gallery images yet
                  </div>
                )}
              </div>
              </div>
            </div>
          </FormSection>

          <FormSection
            title="Property contact"
            description="Update the primary reservations and guest contact details."
            icon={UserRound}
          >
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <div className={fieldClass}>
                <Label htmlFor="contact-name">Contact name</Label>
                <Input id="contact-name" {...register("contact_name")} />
                <FieldError message={errors.contact_name?.message} />
              </div>
              <div className={fieldClass}>
                <Label htmlFor="contact-email">Email</Label>
                <Input id="contact-email" type="email" {...register("contact_email")} />
                <FieldError message={errors.contact_email?.message} />
              </div>
              <div className={fieldClass}>
                <Label htmlFor="contact-phone">Phone</Label>
                <Input id="contact-phone" type="tel" {...register("contact_phone")} />
                <FieldError message={errors.contact_phone?.message} />
              </div>
              <div className={fieldClass}>
                <Label htmlFor="contact-whatsapp">WhatsApp</Label>
                <Input id="contact-whatsapp" type="tel" {...register("contact_whatsapp")} />
                <FieldError message={errors.contact_whatsapp?.message} />
              </div>
            </div>
          </FormSection>
        </div>

        <aside className="space-y-6 xl:sticky xl:top-6">
          <section className="rounded-md border border-[#e7dfd1] bg-white p-5 shadow-sm sm:p-6">
            <div className="mb-5">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--kifaru-accent)]">
                Editing property
              </p>
              <h2 className="mt-2 truncate font-serif text-xl font-semibold text-[var(--kifaru-primary)]">
                {property.name}
              </h2>
              <p className="mt-1 text-sm text-[var(--kifaru-body)]">{propertyCode}</p>
            </div>

            <div className="mb-5 grid grid-cols-2 gap-3">
              <div className="rounded-md border border-[#eee4d3] bg-[var(--kifaru-background)] p-3">
                <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-[var(--kifaru-body)]">
                  <Calendar className="h-3.5 w-3.5" />
                  Stay times
                </div>
                <p className="text-sm font-semibold text-[var(--kifaru-primary)]">
                  {property.check_in_time} / {property.check_out_time}
                </p>
              </div>
              <div className="rounded-md border border-[#eee4d3] bg-[var(--kifaru-background)] p-3">
                <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-[var(--kifaru-body)]">
                  <Ruler className="h-3.5 w-3.5" />
                  Indoor area
                </div>
                <p className="text-sm font-semibold text-[var(--kifaru-primary)]">
                  {property.square_meters ?? 0} m²
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className={fieldClass}>
                  <Label htmlFor="guests">Guests</Label>
                  <Input id="guests" type="number" min="0" {...register("guests")} />
                  <FieldError message={errors.guests?.message} />
                </div>
                <div className={fieldClass}>
                  <Label htmlFor="bedrooms">Bedrooms</Label>
                  <Input id="bedrooms" type="number" min="0" {...register("bedrooms")} />
                  <FieldError message={errors.bedrooms?.message} />
                </div>
                <div className={fieldClass}>
                  <Label htmlFor="bathrooms">Bathrooms</Label>
                  <Input id="bathrooms" type="number" min="0" {...register("bathrooms")} />
                  <FieldError message={errors.bathrooms?.message} />
                </div>
                <div className={fieldClass}>
                  <Label htmlFor="min-nights">Minimum nights</Label>
                  <Input id="min-nights" type="number" min="1" {...register("min_nights")} />
                  <FieldError message={errors.min_nights?.message} />
                </div>
                <div className={fieldClass}>
                  <Label htmlFor="area">Area (m²)</Label>
                  <Input id="area" type="number" min="0" step="any" {...register("area")} />
                  <FieldError message={errors.area?.message} />
                </div>
                <div className={fieldClass}>
                  <Label htmlFor="terrace">Terrace (m²)</Label>
                  <Input id="terrace" type="number" min="0" step="any" {...register("terrace")} />
                  <FieldError message={errors.terrace?.message} />
                </div>
              </div>

              <div className={fieldClass}>
                <Label htmlFor="wifi">Wi-Fi access details</Label>
                <Input id="wifi" {...register("wifi")} />
                <FieldError message={errors.wifi?.message} />
              </div>

              <div className="flex items-center justify-between gap-4 rounded-md border border-[#eee4d3] bg-[var(--kifaru-background)] p-3">
                <div>
                  <Label htmlFor="instant-booking">Instant booking</Label>
                  <p className="mt-1 text-xs text-[var(--kifaru-body)]">Allow confirmed bookings automatically</p>
                </div>
                <Controller
                  control={control}
                  name="instant_booking"
                  render={({ field }) => (
                    <Switch id="instant-booking" checked={field.value} onCheckedChange={field.onChange} />
                  )}
                />
              </div>

              <div className="flex items-center justify-between gap-4 rounded-md border border-[#eee4d3] bg-[var(--kifaru-background)] p-3">
                <div>
                  <Label htmlFor="whatsapp-enabled">WhatsApp</Label>
                  <p className="mt-1 text-xs text-[var(--kifaru-body)]">Enable guest messaging</p>
                </div>
                <Controller
                  control={control}
                  name="whatsapp_enabled"
                  render={({ field }) => (
                    <Switch id="whatsapp-enabled" checked={field.value} onCheckedChange={field.onChange} />
                  )}
                />
              </div>

              <div className="rounded-md border border-[#eee4d3] bg-[var(--kifaru-background)] p-3">
                <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-[var(--kifaru-primary)]">
                  <Check className="h-4 w-4 text-[var(--kifaru-nature)]" />
                  Update details
                </div>
                <p className="text-xs leading-5 text-[var(--kifaru-body)]">
                  Your changes will be saved to this property record.
                </p>
              </div>

              <div className="flex flex-col gap-2 pt-1">
                <Button type="submit" disabled={updateProperty.isPending} className="h-11">
                  <Save className="h-4 w-4" />
                  {updateProperty.isPending ? "Saving changes..." : "Save changes"}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => router.push(`/admin/property/${property.id}`)}
                  className="h-11"
                >
                  Cancel
                </Button>
              </div>
            </div>
          </section>
        </aside>
      </form>
    </section>
  );
}
