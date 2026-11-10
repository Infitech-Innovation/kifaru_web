"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowLeft,
  Building2,
  Check,
  CreditCard,
  ImagePlus,
  MapPin,
  Save,
  UserRound,
} from "lucide-react";
import { Controller, useForm, type SubmitHandler } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { useCreateProperty } from "@/hooks/useProperty";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import {
  propertyCategoryOptions,
  propertyFormToPayload,
  propertyFormSchema,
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
  icon: typeof Building2;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-lg border border-[#e7dfd1] bg-white p-6 shadow-sm">
      <div className="mb-6 flex items-center gap-3">
        <div className="grid h-10 w-10 place-items-center rounded-md bg-[var(--kifaru-chip)] text-[var(--kifaru-accent)]">
          <Icon className="h-5 w-5" />
        </div>
        <div>
          <h2 className="text-base font-semibold text-[var(--kifaru-primary)]">{title}</h2>
          <p className="mt-1 text-sm text-[var(--kifaru-body)]">{description}</p>
        </div>
      </div>
      {children}
    </section>
  );
}

function FieldError({ message }: { message?: string }) {
  if (!message) return null;

  return <p className="text-xs font-medium text-red-600">{message}</p>;
}

const fieldClass = "space-y-2";
const formControlClass =
  "[&_[data-slot=input]]:h-11 [&_[data-slot=input]]:rounded-xl [&_[data-slot=input]]:border-0 [&_[data-slot=input]]:bg-[#172338]/[0.045] [&_[data-slot=input]]:px-3.5 [&_[data-slot=input]]:text-sm [&_[data-slot=input]]:text-[#172338] [&_[data-slot=input]]:outline-none [&_[data-slot=input]]:transition-colors [&_[data-slot=input]::placeholder]:text-[#172338]/35 [&_[data-slot=input]]:focus-visible:bg-[#A9793E]/[0.08] [&_[data-slot=input]]:focus-visible:ring-2 [&_[data-slot=input]]:focus-visible:ring-[#A9793E]/40 [&_[data-slot=select-trigger]]:h-11 [&_[data-slot=select-trigger]]:w-full [&_[data-slot=select-trigger]]:rounded-xl [&_[data-slot=select-trigger]]:border-0 [&_[data-slot=select-trigger]]:bg-[#172338]/[0.045] [&_[data-slot=select-trigger]]:px-3.5 [&_[data-slot=select-trigger]]:text-sm [&_[data-slot=select-trigger]]:text-[#172338] [&_[data-slot=select-trigger]]:outline-none [&_[data-slot=select-trigger]]:transition-colors [&_[data-slot=select-trigger]]:focus-visible:bg-[#A9793E]/[0.08] [&_[data-slot=select-trigger]]:focus-visible:ring-2 [&_[data-slot=select-trigger]]:focus-visible:ring-[#A9793E]/40 [&_[data-slot=textarea]]:min-h-28 [&_[data-slot=textarea]]:rounded-xl [&_[data-slot=textarea]]:border-0 [&_[data-slot=textarea]]:bg-[#172338]/[0.045] [&_[data-slot=textarea]]:px-3.5 [&_[data-slot=textarea]]:py-3 [&_[data-slot=textarea]]:text-sm [&_[data-slot=textarea]]:text-[#172338] [&_[data-slot=textarea]]:outline-none [&_[data-slot=textarea]]:transition-colors [&_[data-slot=textarea]::placeholder]:text-[#172338]/35 [&_[data-slot=textarea]]:focus-visible:bg-[#A9793E]/[0.08] [&_[data-slot=textarea]]:focus-visible:ring-2 [&_[data-slot=textarea]]:focus-visible:ring-[#A9793E]/40";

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
    <section className="-m-6 min-h-screen bg-[var(--kifaru-surface)] px-6 py-6">
      <div className="mx-auto max-w-7xl">
        <nav className="mb-6 flex items-center gap-3 text-sm">
          <Link href="/admin/property" className="font-medium text-[var(--kifaru-accent)]">
            Properties
          </Link>
          <span className="text-[var(--kifaru-body)]">/</span>
          <span className="text-[var(--kifaru-body)]">Add Property</span>
        </nav>

        <header className="mb-6 rounded-lg border border-[#e7dfd1] bg-white p-5 shadow-sm">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex min-w-0 items-center gap-4">
              <div className="grid h-14 w-14 shrink-0 place-items-center rounded-lg bg-[var(--kifaru-chip)] text-[var(--kifaru-accent)]">
                <Building2 className="h-7 w-7" />
              </div>
              <div>
                <p className="mb-1 text-xs font-bold uppercase tracking-[0.12em] text-[var(--kifaru-accent)]">
                  Property Setup
                </p>
                <h1 className="m-0 font-serif text-3xl font-semibold text-[var(--kifaru-primary)]">
                  Add Property
                </h1>
                <p className="mt-2 text-sm text-[var(--kifaru-body)]">
                  Create the listing profile, contacts, images, and stay setup.
                </p>
              </div>
            </div>

            <Link
              href="/admin/property"
              className="inline-flex h-10 items-center gap-2 rounded-md border border-[#d8ccb4] bg-white px-4 text-sm font-semibold text-[var(--kifaru-primary)] transition hover:bg-[var(--kifaru-background)]"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Properties
            </Link>
          </div>
        </header>

        <form
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className={`grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_360px] ${formControlClass}`}
        >
          <div className="space-y-6">
            <FormSection title="Property information" description="Core listing identity and classification" icon={Building2}>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="property-name">Property Name</Label>
                  <Input id="property-name" placeholder="e.g. Ocean Kifaru" {...register("name")} />
                  <FieldError message={errors.name?.message} />
                </div>
                <div className={fieldClass}>
                  <Label htmlFor="property-slug">Property Slug</Label>
                  <Input id="property-slug" placeholder="ocean-kifaru" {...register("slug")} />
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
                          <SelectValue placeholder="Select category" />
                        </SelectTrigger>
                        <SelectContent>
                          {propertyCategoryOptions.map((category) => (
                            <SelectItem key={category} value={category}>
                              {category}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  />
                  <FieldError message={errors.category?.message} />
                </div>
                <div className={fieldClass}>
                  <Label htmlFor="nightly-rate">Nightly Rate</Label>
                  <Input id="nightly-rate" placeholder="380" inputMode="numeric" {...register("nightly_rate")} />
                  <FieldError message={errors.nightly_rate?.message} />
                </div>
                <div className={fieldClass}>
                  <Label>Status</Label>
                  <Controller
                    control={control}
                    name="status"
                    render={({ field }) => (
                      <Select value={field.value} onValueChange={field.onChange}>
                        <SelectTrigger>
                          <SelectValue />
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
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    rows={4}
                    placeholder="Short operational summary for internal review"
                    {...register("description")}
                  />
                  <FieldError message={errors.description?.message} />
                </div>
              </div>
            </FormSection>

            <FormSection title="Location" description="Destination and guest arrival details" icon={MapPin}>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className={fieldClass}>
                  <Label htmlFor="country">Country</Label>
                  <Input id="country" {...register("country")} />
                  <FieldError message={errors.country?.message} />
                </div>
                <div className={fieldClass}>
                  <Label htmlFor="city">Location</Label>
                  <Input id="city" placeholder="Nyali" {...register("location")} />
                  <FieldError message={errors.location?.message} />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="address">Address / Location Description</Label>
                  <Input id="address" placeholder="Building, street, estate, or town" {...register("address")} />
                  <FieldError message={errors.address?.message} />
                </div>
              </div>
            </FormSection>

            <FormSection title="Property images" description="Upload the main listing image and gallery images" icon={ImagePlus}>
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <div className={fieldClass}>
                  <Label htmlFor="background-image">Background Image</Label>
                  <Input
                    id="background-image"
                    name="background_image"
                    type="file"
                    accept="image/*"
                    onChange={(event) => setBackgroundImage(event.target.files?.[0] ?? null)}
                  />
                  <p className="text-xs text-[var(--kifaru-body)]">
                    {backgroundImage ? backgroundImage.name : "No background image selected"}
                  </p>
                  {backgroundPreviewUrl ? (
                    <div className="relative aspect-video overflow-hidden rounded-lg border border-[#eee4d3] bg-[var(--kifaru-background)]">
                      <Image
                        src={backgroundPreviewUrl}
                        alt="Selected background preview"
                        fill
                        sizes="(min-width: 768px) 50vw, 100vw"
                        className="object-cover"
                        unoptimized
                      />
                    </div>
                  ) : null}
                </div>

                <div className={fieldClass}>
                  <Label htmlFor="property-images">Gallery Images</Label>
                  <Input
                    id="property-images"
                    name="property_images"
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={(event) => setGalleryImages(Array.from(event.target.files ?? []))}
                  />
                  <p className="text-xs text-[var(--kifaru-body)]">
                    {galleryImages.length > 0
                      ? `${galleryImages.length} image${galleryImages.length === 1 ? "" : "s"} selected`
                      : "No gallery images selected"}
                  </p>
                </div>

                {galleryImages.length > 0 ? (
                  <div className="grid grid-cols-2 gap-3 md:col-span-2 lg:grid-cols-3">
                    {galleryImages.map((file, index) => (
                      <div key={`${file.name}-${file.lastModified}`} className="overflow-hidden rounded-lg border border-[#eee4d3] bg-white">
                        <div className="relative aspect-[4/3] bg-[var(--kifaru-background)]">
                          <Image
                            src={galleryPreviewUrls[index]}
                            alt={`Selected gallery preview ${index + 1}`}
                            fill
                            sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
                            className="object-cover"
                            unoptimized
                          />
                        </div>
                        <p className="truncate px-3 py-2 text-xs text-[var(--kifaru-body)]">{file.name}</p>
                      </div>
                    ))}
                  </div>
                ) : null}
              </div>
            </FormSection>

            <FormSection title="Property contact" description="Primary reservations and guest contact" icon={UserRound}>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className={fieldClass}>
                  <Label htmlFor="contact-name">Contact Name</Label>
                  <Input id="contact-name" placeholder="Kifaru Guest Desk" {...register("contact_name")} />
                  <FieldError message={errors.contact_name?.message} />
                </div>
                <div className={fieldClass}>
                  <Label htmlFor="contact-email">Email</Label>
                  <Input id="contact-email" type="email" placeholder="hello@kifaru.com" {...register("contact_email")} />
                  <FieldError message={errors.contact_email?.message} />
                </div>
                <div className={fieldClass}>
                  <Label htmlFor="contact-phone">Phone</Label>
                  <Input id="contact-phone" placeholder="+254 700 000 000" {...register("contact_phone")} />
                  <FieldError message={errors.contact_phone?.message} />
                </div>
                <div className={fieldClass}>
                  <Label htmlFor="contact-whatsapp">WhatsApp</Label>
                  <Input id="contact-whatsapp" placeholder="+254700000000" {...register("contact_whatsapp")} />
                  <FieldError message={errors.contact_whatsapp?.message} />
                </div>
              </div>
            </FormSection>
          </div>

          <aside className="space-y-6">
            <section className="rounded-lg border border-[#e7dfd1] bg-white p-6 shadow-sm xl:sticky xl:top-6">
              <div className="mb-6 flex items-center gap-3">
                <div className="grid h-10 w-10 place-items-center rounded-md bg-[var(--kifaru-chip)] text-[var(--kifaru-accent)]">
                  <CreditCard className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-base font-semibold text-[var(--kifaru-primary)]">Stay setup</h2>
                  <p className="mt-1 text-sm text-[var(--kifaru-body)]">Capacity and booking rules</p>
                </div>
              </div>

              <div className="space-y-5">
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
                    <Label htmlFor="min-nights">Min nights</Label>
                    <Input id="min-nights" type="number" min="1" {...register("min_nights")} />
                    <FieldError message={errors.min_nights?.message} />
                  </div>
                </div>

                <div className="flex items-center justify-between gap-4 rounded-lg border border-[#eee4d3] bg-[var(--kifaru-background)] p-3">
                  <div>
                    <Label htmlFor="instant-booking">Instant Booking</Label>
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

                <div className="flex items-center justify-between gap-4 rounded-lg border border-[#eee4d3] bg-[var(--kifaru-background)] p-3">
                  <div>
                    <Label htmlFor="whatsapp">WhatsApp</Label>
                    <p className="mt-1 text-xs text-[var(--kifaru-body)]">Enable WhatsApp guest messaging</p>
                  </div>
                  <Controller
                    control={control}
                    name="whatsapp_enabled"
                    render={({ field }) => (
                      <Switch id="whatsapp" checked={field.value} onCheckedChange={field.onChange} />
                    )}
                  />
                </div>

                <div className="rounded-lg border border-[#eee4d3] bg-[var(--kifaru-background)] p-3">
                  <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-[var(--kifaru-primary)]">
                    <Check className="h-4 w-4 text-[var(--kifaru-nature)]" />
                    Creation checklist
                  </div>
                  <div className="space-y-1.5 text-xs text-[var(--kifaru-body)]">
                    <p>Property profile will be created as an internal admin record.</p>
                    <p>Contact receives reservation updates after approval.</p>
                    <p>Pricing can be adjusted from property details.</p>
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <Button type="submit" disabled={createProperty.isPending}>
                    <Save className="mr-2 h-4 w-4" />
                    {createProperty.isPending ? "Creating..." : "Create Property"}
                  </Button>
                  <Button type="button" variant="outline">
                    <Link href="/admin/property">Cancel</Link>
                  </Button>
                </div>
              </div>
            </section>
          </aside>
        </form>
      </div>
    </section>
  );
}
