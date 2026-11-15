"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowLeft,
  Banknote,
  BedDouble,
  Building2,
  Check,
  ImagePlus,
  MapPin,
  Save,
  Settings2,
  ShieldCheck,
  Upload,
  UserRound,
  Users,
  Wifi,
  type LucideIcon,
} from "lucide-react";
import { Controller, useForm, type SubmitHandler } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { useCreateProperty } from "@/hooks/useProperty";
import {
  propertyCategoryOptions,
  propertyFormToPayload,
  propertyFormSchema,
  propertyStatusOptions,
  type PropertyFormInput,
  type PropertyFormValues,
} from "@/schemas/property";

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
    <section className="rounded-md border border-slate-200 bg-white shadow-sm">
      <div className="flex items-start gap-4 border-b border-slate-100 px-5 py-5 sm:px-7">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-md bg-[#f3f5ef] text-[var(--kifaru-accent)]">
          <Icon className="h-5 w-5" />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="text-base font-semibold text-slate-900">{title}</h2>
          <p className="mt-1 text-sm leading-5 text-slate-500">{description}</p>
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

function Field({
  label,
  htmlFor,
  hint,
  error,
  children,
}: {
  label: string;
  htmlFor?: string;
  hint?: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={htmlFor} className="text-sm font-medium text-slate-700">
        {label}
      </Label>
      {children}
      {hint ? <p className="text-xs leading-5 text-slate-500">{hint}</p> : null}
      <FieldError message={error} />
    </div>
  );
}

const inputClass =
  "h-11 rounded-md border-slate-200 bg-slate-50/70 px-3.5 text-sm shadow-none placeholder:text-slate-400 focus-visible:border-[var(--kifaru-accent)] focus-visible:bg-white focus-visible:ring-[var(--kifaru-accent)]/20";
const selectTriggerClass =
  "h-11 w-full rounded-md border-slate-200 bg-slate-50/70 px-3.5 text-sm shadow-none focus-visible:border-[var(--kifaru-accent)] focus-visible:bg-white focus-visible:ring-[var(--kifaru-accent)]/20";
const textareaClass =
  "min-h-32 rounded-md border-slate-200 bg-slate-50/70 px-3.5 py-3 text-sm shadow-none placeholder:text-slate-400 focus-visible:border-[var(--kifaru-accent)] focus-visible:bg-white focus-visible:ring-[var(--kifaru-accent)]/20";
const fieldGridClass = "grid gap-x-5 gap-y-5 sm:grid-cols-2";

function formatOption(value: string) {
  return value
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

export default function AddPropertyPage() {
  const router = useRouter();
  const createProperty = useCreateProperty();
  const {
    control,
    handleSubmit,
    register,
    formState: { errors },
  } = useForm<PropertyFormInput, unknown, PropertyFormValues>({
    resolver: zodResolver(propertyFormSchema),
    defaultValues: {
      name: "",
      slug: "",
      category: "retreat",
      status: "active",
      nightly_rate: 380,
      tagline: "",
      description: "",
      country: "Kenya",
      location: "",
      address: "",
      check_in: "14:00",
      check_out: "10:00",
      prepayment_percentage: 50,
      cancellation_days: 7,
      area: 0,
      guests: 2,
      bedrooms: 1,
      bathrooms: 1,
      min_nights: 2,
      terrace: 0,
      wifi: "",
      contact_name: "",
      contact_email: "",
      contact_phone: "",
      contact_whatsapp: "",
      instant_booking: true,
      whatsapp_enabled: false,
    },
  });
  const [backgroundImage, setBackgroundImage] = useState<File | null>(null);
  const [galleryImages, setGalleryImages] = useState<File[]>([]);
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

  const onSubmit: SubmitHandler<PropertyFormValues> = async (values) => {
    await createProperty.mutateAsync(
      propertyFormToPayload(values, {
        backgroundImage,
        galleryImages,
      }),
    );
    router.push("/admin/property");
  };

  return (
    <section className="mx-auto max-w-7xl pb-12">
      <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-2 text-sm">
        <Link
          href="/admin/property"
          className="font-medium text-[var(--kifaru-accent)] transition hover:text-[var(--kifaru-primary)]"
        >
          Properties
        </Link>
        <span className="text-slate-300">/</span>
        <span className="text-slate-500">New listing</span>
      </nav>

      <header className="mb-8 flex flex-col gap-5 border-b border-slate-200 pb-7 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-[var(--kifaru-accent)]">
            Property management
          </p>
          <h1 className="font-serif text-3xl font-medium tracking-tight text-[var(--kifaru-primary)] sm:text-4xl">
            Create a property
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
            Add the details guests need and the operating information your team uses to manage the stay.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          onClick={() => router.push("/admin/property")}
          className="h-10 shrink-0 border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to properties
        </Button>
      </header>

      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
          <div className="space-y-6">
            <FormSection
              title="Listing details"
              description="Set the public identity and description for this property."
              icon={Building2}
            >
              <div className={fieldGridClass}>
                <div className="sm:col-span-2">
                  <Field label="Property name" htmlFor="property-name" error={errors.name?.message}>
                    <Input
                      id="property-name"
                      className={inputClass}
                      placeholder="e.g. Ocean Kifaru Villa"
                      aria-invalid={Boolean(errors.name)}
                      {...register("name")}
                    />
                  </Field>
                </div>
                <Field label="URL slug" htmlFor="property-slug" hint="Optional. Used in the property URL." error={errors.slug?.message}>
                  <Input
                    id="property-slug"
                    className={inputClass}
                    placeholder="ocean-kifaru-villa"
                    aria-invalid={Boolean(errors.slug)}
                    {...register("slug")}
                  />
                </Field>
                <Field label="Category" error={errors.category?.message}>
                  <Controller
                    control={control}
                    name="category"
                    render={({ field }) => (
                      <Select value={field.value} onValueChange={field.onChange}>
                        <SelectTrigger className={selectTriggerClass} aria-invalid={Boolean(errors.category)}>
                          <SelectValue placeholder="Choose a category" />
                        </SelectTrigger>
                        <SelectContent>
                          {propertyCategoryOptions.map((category) => (
                            <SelectItem key={category} value={category}>
                              {formatOption(category)}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  />
                </Field>
                <Field label="Tagline" htmlFor="tagline" hint="A short line shown with the listing." error={errors.tagline?.message}>
                  <Input
                    id="tagline"
                    className={inputClass}
                    placeholder="A quiet coastal retreat"
                    aria-invalid={Boolean(errors.tagline)}
                    {...register("tagline")}
                  />
                </Field>
                <Field label="Listing status" error={errors.status?.message}>
                  <Controller
                    control={control}
                    name="status"
                    render={({ field }) => (
                      <Select value={field.value} onValueChange={field.onChange}>
                        <SelectTrigger className={selectTriggerClass} aria-invalid={Boolean(errors.status)}>
                          <SelectValue placeholder="Choose status" />
                        </SelectTrigger>
                        <SelectContent>
                          {propertyStatusOptions.map((status) => (
                            <SelectItem key={status} value={status}>
                              {formatOption(status)}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  />
                </Field>
                <div className="sm:col-span-2">
                  <Field label="Description" htmlFor="description" error={errors.description?.message}>
                    <Textarea
                      id="description"
                      rows={5}
                      className={textareaClass}
                      placeholder="Describe the property, its setting, and what makes a stay here special."
                      aria-invalid={Boolean(errors.description)}
                      {...register("description")}
                    />
                  </Field>
                </div>
              </div>
            </FormSection>

            <FormSection
              title="Location"
              description="Add the destination and address information used by guests and staff."
              icon={MapPin}
            >
              <div className={fieldGridClass}>
                <Field label="Country" htmlFor="country" error={errors.country?.message}>
                  <Input id="country" className={inputClass} aria-invalid={Boolean(errors.country)} {...register("country")} />
                </Field>
                <Field label="City or area" htmlFor="location" error={errors.location?.message}>
                  <Input
                    id="location"
                    className={inputClass}
                    placeholder="e.g. Nyali"
                    aria-invalid={Boolean(errors.location)}
                    {...register("location")}
                  />
                </Field>
                <div className="sm:col-span-2">
                  <Field label="Street address or directions" htmlFor="address" error={errors.address?.message}>
                    <Input
                      id="address"
                      className={inputClass}
                      placeholder="Building, street, estate, or arrival directions"
                      aria-invalid={Boolean(errors.address)}
                      {...register("address")}
                    />
                  </Field>
                </div>
              </div>
            </FormSection>

            <FormSection
              title="Space and capacity"
              description="Describe the size and sleeping capacity of the property."
              icon={BedDouble}
            >
              <div className={fieldGridClass}>
                <Field label="Maximum guests" htmlFor="guests" error={errors.guests?.message}>
                  <Input id="guests" type="number" min="0" className={inputClass} aria-invalid={Boolean(errors.guests)} {...register("guests")} />
                </Field>
                <Field label="Bedrooms" htmlFor="bedrooms" error={errors.bedrooms?.message}>
                  <Input id="bedrooms" type="number" min="0" className={inputClass} aria-invalid={Boolean(errors.bedrooms)} {...register("bedrooms")} />
                </Field>
                <Field label="Bathrooms" htmlFor="bathrooms" error={errors.bathrooms?.message}>
                  <Input id="bathrooms" type="number" min="0" className={inputClass} aria-invalid={Boolean(errors.bathrooms)} {...register("bathrooms")} />
                </Field>
                <Field label="Indoor area (m²)" htmlFor="area" error={errors.area?.message}>
                  <Input id="area" type="number" min="0" step="any" className={inputClass} aria-invalid={Boolean(errors.area)} {...register("area")} />
                </Field>
                <Field label="Terrace area (m²)" htmlFor="terrace" error={errors.terrace?.message}>
                  <Input id="terrace" type="number" min="0" step="any" className={inputClass} aria-invalid={Boolean(errors.terrace)} {...register("terrace")} />
                </Field>
                <Field label="Wi-Fi password or access details" htmlFor="wifi" error={errors.wifi?.message}>
                  <Input
                    id="wifi"
                    className={inputClass}
                    placeholder="Optional"
                    aria-invalid={Boolean(errors.wifi)}
                    {...register("wifi")}
                  />
                </Field>
              </div>
            </FormSection>

            <FormSection
              title="Property photos"
              description="Choose a cover image and add photos for the property gallery."
              icon={ImagePlus}
            >
              <div className="grid gap-6 lg:grid-cols-2">
                <Field label="Cover image" htmlFor="background-image" hint="Select the main image used for the listing.">
                  <Input
                    id="background-image"
                    name="background_image"
                    type="file"
                    accept="image/*"
                    className="h-auto min-h-11 cursor-pointer rounded-md border-dashed border-slate-300 bg-slate-50 px-3 py-2 text-xs file:mr-3 file:rounded-md file:bg-white file:px-3 file:py-1.5 file:text-xs file:font-semibold"
                    onChange={(event) => setBackgroundImage(event.target.files?.[0] ?? null)}
                  />
                  {backgroundImage ? (
                    <div className="overflow-hidden rounded-md border border-slate-200 bg-slate-50">
                      {backgroundPreviewUrl ? (
                        <div className="relative aspect-[16/10]">
                          <Image
                            src={backgroundPreviewUrl}
                            alt={`Preview of ${backgroundImage.name}`}
                            fill
                            sizes="(min-width: 1024px) 40vw, 100vw"
                            className="object-cover"
                            unoptimized
                          />
                        </div>
                      ) : null}
                      <p className="truncate px-3 py-2 text-xs text-slate-600">{backgroundImage.name}</p>
                    </div>
                  ) : (
                    <div className="flex min-h-32 flex-col items-center justify-center rounded-md border border-dashed border-slate-200 bg-slate-50/70 px-4 text-center">
                      <Upload className="mb-2 h-5 w-5 text-slate-400" />
                      <p className="text-xs font-medium text-slate-600">No cover image selected</p>
                      <p className="mt-1 text-[11px] text-slate-400">Choose an image file to preview it here</p>
                    </div>
                  )}
                </Field>

                <Field
                  label="Gallery images"
                  htmlFor="property-images"
                  hint={galleryImages.length ? `${galleryImages.length} selected` : "You can select multiple images."}
                >
                  <Input
                    id="property-images"
                    name="property_images"
                    type="file"
                    accept="image/*"
                    multiple
                    className="h-auto min-h-11 cursor-pointer rounded-md border-dashed border-slate-300 bg-slate-50 px-3 py-2 text-xs file:mr-3 file:rounded-md file:bg-white file:px-3 file:py-1.5 file:text-xs file:font-semibold"
                    onChange={(event) => setGalleryImages(Array.from(event.target.files ?? []))}
                  />
                  {galleryImages.length ? (
                    <div className="grid grid-cols-2 gap-3">
                      {galleryImages.map((file, index) => (
                        <div
                          key={`${file.name}-${file.lastModified}`}
                          className="overflow-hidden rounded-md border border-slate-200 bg-white"
                        >
                          <div className="relative aspect-[4/3] bg-slate-100">
                            <Image
                              src={galleryPreviewUrls[index]}
                              alt={`Gallery preview ${index + 1}: ${file.name}`}
                              fill
                              sizes="(min-width: 1024px) 20vw, 50vw"
                              className="object-cover"
                              unoptimized
                            />
                          </div>
                          <p className="truncate px-2.5 py-2 text-[11px] text-slate-600">{file.name}</p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="flex min-h-32 flex-col items-center justify-center rounded-md border border-dashed border-slate-200 bg-slate-50/70 px-4 text-center">
                      <ImagePlus className="mb-2 h-5 w-5 text-slate-400" />
                      <p className="text-xs font-medium text-slate-600">Gallery is empty</p>
                      <p className="mt-1 text-[11px] text-slate-400">Selected images will appear here</p>
                    </div>
                  )}
                </Field>
              </div>
            </FormSection>

            <FormSection
              title="Property contact"
              description="Contact details for reservations and guest questions."
              icon={UserRound}
            >
              <div className={fieldGridClass}>
                <Field label="Contact name" htmlFor="contact-name" error={errors.contact_name?.message}>
                  <Input
                    id="contact-name"
                    className={inputClass}
                    placeholder="Kifaru Guest Desk"
                    aria-invalid={Boolean(errors.contact_name)}
                    {...register("contact_name")}
                  />
                </Field>
                <Field label="Contact email" htmlFor="contact-email" error={errors.contact_email?.message}>
                  <Input
                    id="contact-email"
                    type="email"
                    className={inputClass}
                    placeholder="hello@kifaru.com"
                    aria-invalid={Boolean(errors.contact_email)}
                    {...register("contact_email")}
                  />
                </Field>
                <Field label="Phone number" htmlFor="contact-phone" error={errors.contact_phone?.message}>
                  <Input
                    id="contact-phone"
                    type="tel"
                    className={inputClass}
                    placeholder="+254 700 000 000"
                    aria-invalid={Boolean(errors.contact_phone)}
                    {...register("contact_phone")}
                  />
                </Field>
                <Field label="WhatsApp number" htmlFor="contact-whatsapp" error={errors.contact_whatsapp?.message}>
                  <Input
                    id="contact-whatsapp"
                    type="tel"
                    className={inputClass}
                    placeholder="+254 700 000 000"
                    aria-invalid={Boolean(errors.contact_whatsapp)}
                    {...register("contact_whatsapp")}
                  />
                </Field>
              </div>
            </FormSection>
          </div>

          <aside className="space-y-6 xl:sticky xl:top-6">
            <FormSection
              title="Rates and stay rules"
              description="Set pricing, check-in details, and booking terms."
              icon={Banknote}
            >
              <div className="space-y-5">
                <Field label="Nightly rate (EUR)" htmlFor="nightly-rate" error={errors.nightly_rate?.message}>
                  <Input
                    id="nightly-rate"
                    type="number"
                    min="0"
                    step="any"
                    className={inputClass}
                    aria-invalid={Boolean(errors.nightly_rate)}
                    {...register("nightly_rate")}
                  />
                </Field>
                <div className="grid grid-cols-2 gap-3">
                  <Field label="Check-in" htmlFor="check-in" error={errors.check_in?.message}>
                    <Input id="check-in" type="time" className={inputClass} aria-invalid={Boolean(errors.check_in)} {...register("check_in")} />
                  </Field>
                  <Field label="Check-out" htmlFor="check-out" error={errors.check_out?.message}>
                    <Input id="check-out" type="time" className={inputClass} aria-invalid={Boolean(errors.check_out)} {...register("check_out")} />
                  </Field>
                </div>
                <Field label="Minimum nights" htmlFor="min-nights" error={errors.min_nights?.message}>
                  <Input
                    id="min-nights"
                    type="number"
                    min="1"
                    className={inputClass}
                    aria-invalid={Boolean(errors.min_nights)}
                    {...register("min_nights")}
                  />
                </Field>
                <Field label="Prepayment (%)" htmlFor="prepayment" error={errors.prepayment_percentage?.message}>
                  <Input
                    id="prepayment"
                    type="number"
                    min="0"
                    max="100"
                    className={inputClass}
                    aria-invalid={Boolean(errors.prepayment_percentage)}
                    {...register("prepayment_percentage")}
                  />
                </Field>
                <Field label="Cancellation notice (days)" htmlFor="cancellation-days" error={errors.cancellation_days?.message}>
                  <Input
                    id="cancellation-days"
                    type="number"
                    min="0"
                    className={inputClass}
                    aria-invalid={Boolean(errors.cancellation_days)}
                    {...register("cancellation_days")}
                  />
                </Field>
              </div>
            </FormSection>

            <FormSection
              title="Booking options"
              description="Choose which guest services are enabled."
              icon={Settings2}
            >
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-4 rounded-md border border-slate-200 p-4">
                  <div className="flex gap-3">
                    <Users className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                    <div>
                      <Label htmlFor="instant-booking" className="text-sm font-medium text-slate-800">
                        Instant booking
                      </Label>
                      <p className="mt-1 text-xs leading-5 text-slate-500">Confirm eligible bookings automatically.</p>
                    </div>
                  </div>
                  <Controller
                    control={control}
                    name="instant_booking"
                    render={({ field }) => (
                      <Switch id="instant-booking" checked={field.value} onCheckedChange={field.onChange} />
                    )}
                  />
                </div>
                <div className="flex items-start justify-between gap-4 rounded-md border border-slate-200 p-4">
                  <div className="flex gap-3">
                    <Wifi className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                    <div>
                      <Label htmlFor="whatsapp-enabled" className="text-sm font-medium text-slate-800">
                        WhatsApp messaging
                      </Label>
                      <p className="mt-1 text-xs leading-5 text-slate-500">Allow guests to contact the property on WhatsApp.</p>
                    </div>
                  </div>
                  <Controller
                    control={control}
                    name="whatsapp_enabled"
                    render={({ field }) => (
                      <Switch id="whatsapp-enabled" checked={field.value} onCheckedChange={field.onChange} />
                    )}
                  />
                </div>
                <div className="rounded-md bg-[#f7f8f5] p-4">
                  <div className="flex gap-3">
                    <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
                    <div>
                      <p className="text-sm font-semibold text-slate-800">You can edit this later</p>
                      <p className="mt-1 text-xs leading-5 text-slate-500">
                        Rates, booking rules, and listing details can be changed from the property record.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </FormSection>

            <div className="rounded-md border border-slate-200 bg-white p-5 shadow-sm">
              <div className="mb-4 flex items-start gap-3">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-md bg-emerald-50 text-emerald-700">
                  <Check className="h-4 w-4" />
                </span>
                <div>
                  <h2 className="text-sm font-semibold text-slate-900">Ready to create?</h2>
                  <p className="mt-1 text-xs leading-5 text-slate-500">
                    Required fields are marked by validation when you submit.
                  </p>
                </div>
              </div>
              <Button type="submit" disabled={createProperty.isPending} className="h-11 w-full">
                <Save className="h-4 w-4" />
                {createProperty.isPending ? "Creating property..." : "Create property"}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => router.push("/admin/property")}
                className="mt-2 h-11 w-full border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </Button>
            </div>
          </aside>
        </div>
      </form>
    </section>
  );
}
