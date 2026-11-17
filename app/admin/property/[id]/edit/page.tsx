"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowLeft,
  Banknote,
  Building2,
  Check,
  ImagePlus,
  MapPin,
  Plus,
  Save,
  Settings2,
  Sparkles,
  Star,
  Upload,
  UserRound,
  X,
  type LucideIcon,
} from "lucide-react";
import { Controller, useFieldArray, useForm, type SubmitHandler } from "react-hook-form";

import { Button } from "@/components/ui/button";
import {
  useDeletePropertyContact,
  usePropertyDetails,
  useUpdateProperty,
} from "@/hooks/useProperty";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import type { Amenities, AmenityItem } from "@/types/amenity.types";
import type { Feature, Highlight, PricingOption, PropertyImage } from "@/types/property.types";
import {
  ACCOMMODATION_TYPES,
  FEATURE_TYPES,
  GUEST_TYPES,
  IMAGE_CATEGORIES,
  STAY_TYPES,
} from "@/types/category.types";
import { emptyPropertyForm } from "@/types/property.types";
import {
  propertyCategoryOptions,
  propertyFormToPayload,
  propertyFormSchema,
  propertyStatusOptions,
  type PropertyFormInput,
  type PropertyFormValues,
} from "@/schemas/property";

const formatImageValue = (image: File | string | null | undefined) =>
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
        <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
          <div className="space-y-6">
            {Array.from({ length: 5 }, (_, index) => (
              <div
                key={index}
                className="space-y-5 rounded-md border border-slate-200 bg-white p-5 shadow-sm sm:p-7"
              >
                <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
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
          <div className="space-y-5 rounded-md border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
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

const inputClass =
  "h-11 rounded-md border-slate-200 bg-slate-50/70 px-3.5 text-sm shadow-none placeholder:text-slate-400 focus-visible:border-[var(--kifaru-accent)] focus-visible:bg-white focus-visible:ring-[var(--kifaru-accent)]/20";
const selectTriggerClass =
  "h-11 w-full rounded-md border-slate-200 bg-slate-50/70 px-3.5 text-sm shadow-none focus-visible:border-[var(--kifaru-accent)] focus-visible:bg-white focus-visible:ring-[var(--kifaru-accent)]/20";
const textareaClass =
  "min-h-32 rounded-md border-slate-200 bg-slate-50/70 px-3.5 py-3 text-sm shadow-none placeholder:text-slate-400 focus-visible:border-[var(--kifaru-accent)] focus-visible:bg-white focus-visible:ring-[var(--kifaru-accent)]/20";

export default function EditPropertyPage() {
  const router = useRouter();
  const params = useParams();
  const propertyId = Array.isArray(params.id) ? params.id[0] : String(params.id);
  const propertyQuery = usePropertyDetails(propertyId);
  const updateProperty = useUpdateProperty();
  const property = propertyQuery.data ?? emptyPropertyForm;
  const contact = property.contacts[0];
  const initialContacts =
    property.contacts.length > 0
      ? property.contacts
      : [{ name: "", role: "Property contact", email: "", phone: "", whatsapp: "" }];
  const propertySlugDisplay = property.slug || "Slug not set";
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
      contacts: initialContacts.map(({ id, name, role, email, phone, whatsapp }) => ({
        id,
        name,
        role: role || "Property contact",
        email,
        phone,
        whatsapp: whatsapp ?? "",
      })),
      instant_booking: true,
      whatsapp_enabled: Boolean(contact?.whatsapp),
    },
  });
  const {
    fields: contactFields,
    append: appendContact,
    remove: removeContact,
  } = useFieldArray({ control, name: "contacts", keyName: "fieldKey" });
  const deletePropertyContact = useDeletePropertyContact();
  const [amenitiesOverride, setAmenities] = useState<Amenities | null>(null);
  const amenities = amenitiesOverride ?? property.amenities ?? {};
  const [newCategoryName, setNewCategoryName] = useState("");
  const [featuresOverride, setFeatures] = useState<Feature[] | null>(null);
  const features = featuresOverride ?? property.features ?? [];
  const [highlightsOverride, setHighlights] = useState<Highlight[] | null>(null);
  const highlights = highlightsOverride ?? property.highlights ?? [];
  const [pricingOptionsOverride, setPricingOptions] = useState<PricingOption[] | null>(null);
  const pricingOptions = pricingOptionsOverride ?? property.pricing_options ?? [];
  const [backgroundImage, setBackgroundImage] = useState<File | null>(null);
  const [propertyImages, setPropertyImages] = useState<PropertyImage[]>([]);
  const currentBackgroundImage =
    typeof property.background_image === "string" ? property.background_image : null;
  const backgroundPreviewUrl = useMemo(
    () => (backgroundImage ? URL.createObjectURL(backgroundImage) : null),
    [backgroundImage],
  );
  const galleryPreviewUrls = useMemo(
    () =>
      propertyImages.map((image) =>
        image.image instanceof File ? URL.createObjectURL(image.image) : null,
      ),
    [propertyImages],
  );

  useEffect(() => {
    return () => {
      if (backgroundPreviewUrl) URL.revokeObjectURL(backgroundPreviewUrl);
    };
  }, [backgroundPreviewUrl]);

  useEffect(() => {
    return () => {
      galleryPreviewUrls.forEach((url) => {
        if (url) URL.revokeObjectURL(url);
      });
    };
  }, [galleryPreviewUrls]);

  useEffect(() => {
    if (!propertyQuery.data) return;

    const nextContacts =
      propertyQuery.data.contacts.length > 0
        ? propertyQuery.data.contacts
        : [{ name: "", role: "Property contact", email: "", phone: "", whatsapp: "" }];
    const nextContact = nextContacts[0];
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
      contacts: nextContacts.map(({ id, name, role, email, phone, whatsapp }) => ({
        id,
        name,
        role: role || "Property contact",
        email,
        phone,
        whatsapp: whatsapp ?? "",
      })),
      instant_booking: true,
      whatsapp_enabled: Boolean(nextContact?.whatsapp),
    });
  }, [propertyQuery.data, reset]);

  const handleRemoveContact = (index: number) => {
    if (deletePropertyContact.isPending) return;

    const contactId = contactFields[index]?.id;
    if (contactId === undefined) {
      removeContact(index);
      return;
    }

    deletePropertyContact.mutate(
      { propertySlug: property.slug ?? property.id, contactId },
      { onSuccess: () => removeContact(index) },
    );
  };

  const addAmenityCategory = () => {
    const category = newCategoryName.trim();
    if (!category || Object.prototype.hasOwnProperty.call(amenities, category)) return;

    setAmenities((current) => ({ ...(current ?? property.amenities ?? {}), [category]: [] }));
    setNewCategoryName("");
  };

  const removeAmenityCategory = (category: string) => {
    setAmenities((current) => {
      const updated = { ...(current ?? property.amenities ?? {}) };
      delete updated[category];
      return updated;
    });
  };

  const addAmenityItem = (category: string) => {
    setAmenities((current) => ({
      ...(current ?? property.amenities ?? {}),
      [category]: [...((current ?? property.amenities ?? {})[category] ?? []), { icon: "", title: "" }],
    }));
  };

  const removeAmenityItem = (category: string, index: number) => {
    setAmenities((current) => ({
      ...(current ?? property.amenities ?? {}),
      [category]: ((current ?? property.amenities ?? {})[category] ?? []).filter(
        (_, itemIndex) => itemIndex !== index,
      ),
    }));
  };

  const updateAmenityItem = (
    category: string,
    index: number,
    field: keyof AmenityItem,
    value: string,
  ) => {
    setAmenities((current) => ({
      ...(current ?? property.amenities ?? {}),
      [category]: ((current ?? property.amenities ?? {})[category] ?? []).map((item, itemIndex) =>
        itemIndex === index ? { ...item, [field]: value } : item,
      ),
    }));
  };

  const addFeature = () => {
    setFeatures((current) => [
      ...(current ?? property.features ?? []),
      { feature_type: "outdoor", name: "", description: "", icon: "" },
    ]);
  };

  const removeFeature = (index: number) => {
    setFeatures((current) =>
      (current ?? property.features ?? []).filter((_, featureIndex) => featureIndex !== index),
    );
  };

  const updateFeature = <K extends keyof Feature>(
    index: number,
    field: K,
    value: Feature[K],
  ) => {
    setFeatures((current) =>
      (current ?? property.features ?? []).map((feature, featureIndex) =>
        featureIndex === index ? { ...feature, [field]: value } : feature,
      ),
    );
  };

  const addHighlight = () => {
    setHighlights((current) => [
      ...(current ?? property.highlights ?? []),
      { image: null, title: "" },
    ]);
  };

  const removeHighlight = (index: number) => {
    setHighlights((current) =>
      (current ?? property.highlights ?? []).filter((_, highlightIndex) => highlightIndex !== index),
    );
  };

  const updateHighlight = <K extends keyof Highlight>(
    index: number,
    field: K,
    value: Highlight[K],
  ) => {
    setHighlights((current) =>
      (current ?? property.highlights ?? []).map((highlight, highlightIndex) =>
        highlightIndex === index ? { ...highlight, [field]: value } : highlight,
      ),
    );
  };

  const addPropertyImage = () => {
    setPropertyImages((current) => {
      const lastOrder = Math.max(
        0,
        ...property.property_images.map((image) => image.order),
        ...current.map((image) => image.order),
      );
      return [...current, { image: null, category: "bedroom", order: lastOrder + 1 }];
    });
  };

  const removePropertyImage = (index: number) => {
    setPropertyImages((current) => current.filter((_, imageIndex) => imageIndex !== index));
  };

  const updatePropertyImage = <K extends keyof PropertyImage>(
    index: number,
    field: K,
    value: PropertyImage[K],
  ) => {
    setPropertyImages((current) =>
      current.map((image, imageIndex) =>
        imageIndex === index ? { ...image, [field]: value } : image,
      ),
    );
  };

  const addPricingOption = () => {
    setPricingOptions((current) => [
      ...(current ?? property.pricing_options ?? []),
      {
        accommodation_type: "master_bedroom",
        guest_type: "international",
        stay_type: "short_term",
        number_of_guests: 2,
        min_nights: 1,
        max_nights: 30,
        price_per_night: "",
        weekly_price: "",
        includes_breakfast: false,
        includes_fullboard: false,
      },
    ]);
  };

  const removePricingOption = (index: number) => {
    setPricingOptions((current) =>
      (current ?? property.pricing_options ?? []).filter((_, optionIndex) => optionIndex !== index),
    );
  };

  const updatePricingOption = <K extends keyof PricingOption>(
    index: number,
    field: K,
    value: PricingOption[K],
  ) => {
    setPricingOptions((current) =>
      (current ?? property.pricing_options ?? []).map((option, optionIndex) =>
        optionIndex === index ? { ...option, [field]: value } : option,
      ),
    );
  };

  const onSubmit: SubmitHandler<PropertyFormValues> = async (values) => {
    const newPropertyImages = propertyImages.filter(
      (image) => image.image instanceof File,
    );

    await updateProperty.mutateAsync({
      slug: propertyId,
      property: {
        ...propertyFormToPayload(values, { backgroundImage }),
        amenities,
        features,
        highlights,
        pricing_options: pricingOptions,
        ...(newPropertyImages.length > 0 ? { property_images: newPropertyImages } : {}),
      },
    });
    router.push(`/admin/property/${propertyId}`);
  };

  if (propertyQuery.isLoading) {
    return <PropertyEditSkeleton />;
  }

  if (!propertyQuery.data) {
    return (
      <section className="admin-page mx-auto max-w-7xl space-y-5 pb-10">
        <Link
          href="/admin/property"
          className="text-sm font-medium text-[var(--kifaru-accent)] hover:underline"
        >
          Back to properties
        </Link>
        <div
          role="alert"
          className="rounded-md border border-[#e7dfd1] bg-white p-6 shadow-sm"
        >
          <h1 className="text-lg font-semibold text-[var(--kifaru-primary)]">
            Unable to load property
          </h1>
          <p className="mt-2 text-sm text-[var(--kifaru-body)]">
            {propertyQuery.error?.message ?? `No property was found for "${propertyId}".`}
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

  return (
    <section className="admin-page mx-auto max-w-7xl pb-10 text-[var(--kifaru-primary)]">
      <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-2 text-sm">
        <Link href="/admin/property" className="font-medium text-[var(--kifaru-accent)] hover:underline">
          Properties
        </Link>
        <span className="text-[#d8ccb4]">/</span>
        <Link
          href={`/admin/property/${property.slug ?? property.id}`}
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
              {propertySlugDisplay} <span className="px-1 text-[#d8ccb4]">/</span> Property management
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
          href={`/admin/property/${property.slug ?? property.id}`}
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
        className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_320px]"
      >
        <main className="space-y-6">
          <FormSection
            title="Listing details"
            description="Update the public identity and description for this property."
            icon={Building2}
          >
            <div className="grid gap-x-5 gap-y-5 sm:grid-cols-2">
              <Field label="Property name" htmlFor="property-name" error={errors.name?.message}>
                <Input
                  id="property-name"
                  className={inputClass}
                  placeholder="Property name"
                  {...register("name")}
                />
              </Field>
              <Field label="Category" htmlFor="property-category" error={errors.category?.message}>
                <Controller
                  control={control}
                  name="category"
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger id="property-category" className={selectTriggerClass}>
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
              </Field>
              <Field label="Property status" htmlFor="property-status" error={errors.status?.message}>
                <Controller
                  control={control}
                  name="status"
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger id="property-status" className={selectTriggerClass}>
                        <SelectValue placeholder="Choose a status" />
                      </SelectTrigger>
                      <SelectContent>
                        {propertyStatusOptions.map((status) => (
                          <SelectItem key={status} value={status}>
                            {status.charAt(0).toUpperCase() + status.slice(1)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
              </Field>
              <Field label="Tagline" htmlFor="tagline">
                <Input
                  id="tagline"
                  className={inputClass}
                  placeholder="A short introduction"
                  {...register("tagline")}
                />
              </Field>
              <Field
                label="Description"
                htmlFor="description"
                error={errors.description?.message}
              >
                <Textarea
                  id="description"
                  className={`${textareaClass} min-h-32 resize-y`}
                  placeholder="Describe the property and what makes it special."
                  {...register("description")}
                />
              </Field>
            </div>
          </FormSection>

          <FormSection
            title="Location"
            description="Add the destination and address information used by guests and staff."
            icon={MapPin}
          >
            <div className="grid gap-x-5 gap-y-5 sm:grid-cols-2">
              <Field label="Country" htmlFor="country" error={errors.country?.message}>
                <Input id="country" className={inputClass} {...register("country")} />
              </Field>
              <Field label="City or area" htmlFor="location" error={errors.location?.message}>
                <Input
                  id="location"
                  className={inputClass}
                  placeholder="Location"
                  {...register("location")}
                />
              </Field>
              <Field
                label="Address or location description"
                htmlFor="address"
                error={errors.address?.message}
              >
                <Input
                  id="address"
                  className={inputClass}
                  placeholder="Street address or directions"
                  {...register("address")}
                />
              </Field>
            </div>
          </FormSection>

          <FormSection
            title="Space and capacity"
            description="Describe the size and sleeping capacity of the property."
            icon={Building2}
          >
            <div className="grid gap-x-5 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
              <Field label="Maximum guests" htmlFor="guests" error={errors.guests?.message}>
                <Input id="guests" type="number" min={0} className={inputClass} {...register("guests")} />
              </Field>
              <Field label="Bedrooms" htmlFor="bedrooms" error={errors.bedrooms?.message}>
                <Input id="bedrooms" type="number" min={0} className={inputClass} {...register("bedrooms")} />
              </Field>
              <Field label="Bathrooms" htmlFor="bathrooms" error={errors.bathrooms?.message}>
                <Input id="bathrooms" type="number" min={0} className={inputClass} {...register("bathrooms")} />
              </Field>
              <Field label="Indoor area (m²)" htmlFor="area" error={errors.area?.message}>
                <Input id="area" type="number" min={0} step="any" className={inputClass} {...register("area")} />
              </Field>
              <Field label="Terrace area (m²)" htmlFor="terrace" error={errors.terrace?.message}>
                <Input id="terrace" type="number" min={0} step="any" className={inputClass} {...register("terrace")} />
              </Field>
              <Field label="Wi-Fi password" htmlFor="wifi">
                <Input id="wifi" className={inputClass} placeholder="Optional" {...register("wifi")} />
              </Field>
            </div>
          </FormSection>

          <FormSection
            title="Amenities"
            description="Add the amenities available at this property."
            icon={Sparkles}
          >
            <div className="space-y-5">
              {Object.entries(amenities).map(([category, items], categoryIndex) => (
                <div key={category} className="rounded-md border border-slate-200 bg-slate-50/50 p-4">
                  <div className="mb-4 flex items-center justify-between gap-3">
                    <h3 className="text-sm font-semibold capitalize text-slate-900">{category}</h3>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label={`Remove ${category} category`}
                      onClick={() => removeAmenityCategory(category)}
                      className="text-slate-500 hover:text-red-600"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                  <div className="space-y-3">
                    {items.map((item, index) => {
                      const fieldId = `amenity-${categoryIndex}-${index}`;
                      return (
                        <div key={`${category}-${index}`} className="grid items-end gap-3 sm:grid-cols-[1fr_1fr_auto]">
                          <Field label="Icon" htmlFor={`${fieldId}-icon`}>
                            <Input
                              id={`${fieldId}-icon`}
                              className={inputClass}
                              placeholder="e.g. kitchen"
                              value={item.icon}
                              onChange={(event) =>
                                updateAmenityItem(category, index, "icon", event.target.value)
                              }
                            />
                          </Field>
                          <Field label="Title" htmlFor={`${fieldId}-title`}>
                            <Input
                              id={`${fieldId}-title`}
                              className={inputClass}
                              placeholder="e.g. Equipped kitchen"
                              value={item.title}
                              onChange={(event) =>
                                updateAmenityItem(category, index, "title", event.target.value)
                              }
                            />
                          </Field>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            aria-label={`Remove amenity ${item.title || index + 1}`}
                            onClick={() => removeAmenityItem(category, index)}
                            className="mb-0.5 text-slate-500 hover:text-red-600"
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      );
                    })}
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => addAmenityItem(category)}
                    className="mt-4 w-full border-dashed border-slate-300 bg-white"
                  >
                    <Plus className="h-4 w-4" />
                    Add item
                  </Button>
                </div>
              ))}
              <div className="flex flex-col gap-2 sm:flex-row">
                <Input
                  aria-label="New amenity category name"
                  className={inputClass}
                  placeholder="New category name"
                  value={newCategoryName}
                  onChange={(event) => setNewCategoryName(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault();
                      addAmenityCategory();
                    }
                  }}
                />
                <Button type="button" onClick={addAmenityCategory} className="shrink-0">
                  <Plus className="h-4 w-4" />
                  Add category
                </Button>
              </div>
            </div>
          </FormSection>

          <FormSection
            title="Property features"
            description="Highlight unique features and selling points of this property."
            icon={Sparkles}
          >
            <div className="space-y-4">
              {features.map((feature, index) => (
                <div key={feature.id ?? index} className="rounded-md border border-slate-200 bg-slate-50/50 p-4 sm:p-5">
                  <div className="mb-4 flex items-center justify-between gap-3">
                    <h3 className="text-sm font-semibold text-slate-900">Feature {index + 1}</h3>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label={`Remove feature ${index + 1}`}
                      onClick={() => removeFeature(index)}
                      className="text-slate-500 hover:text-red-600"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                  <div className="space-y-4">
                    <div className="grid gap-4 md:grid-cols-3">
                      <Field label="Feature type" htmlFor={`feature-type-${index}`}>
                        <Select
                          value={feature.feature_type}
                          onValueChange={(value) => {
                            const type = FEATURE_TYPES.find((option) => option.value === value);
                            if (type) updateFeature(index, "feature_type", type.value);
                          }}
                        >
                          <SelectTrigger id={`feature-type-${index}`} className={selectTriggerClass}>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {FEATURE_TYPES.map((type) => (
                              <SelectItem key={type.value} value={type.value}>{type.label}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </Field>
                      <Field label="Name" htmlFor={`feature-name-${index}`}>
                        <Input
                          id={`feature-name-${index}`}
                          className={inputClass}
                          placeholder="e.g. Infinity Pool"
                          value={feature.name}
                          onChange={(event) => updateFeature(index, "name", event.target.value)}
                        />
                      </Field>
                      <Field label="Icon (optional)" htmlFor={`feature-icon-${index}`}>
                        <Input
                          id={`feature-icon-${index}`}
                          className={inputClass}
                          placeholder="Icon name or URL"
                          value={feature.icon}
                          onChange={(event) => updateFeature(index, "icon", event.target.value)}
                        />
                      </Field>
                    </div>
                    <Field label="Description" htmlFor={`feature-description-${index}`}>
                      <Textarea
                        id={`feature-description-${index}`}
                        className={`${textareaClass} min-h-20 resize-none`}
                        placeholder="Describe this feature..."
                        value={feature.description}
                        onChange={(event) => updateFeature(index, "description", event.target.value)}
                      />
                    </Field>
                  </div>
                </div>
              ))}
              <Button
                type="button"
                variant="outline"
                onClick={addFeature}
                className="w-full border-dashed border-slate-300 bg-white"
              >
                <Plus className="h-4 w-4" />
                Add feature
              </Button>
            </div>
          </FormSection>

          <FormSection
            title="Property highlights"
            description="Add key selling points and optional images for your property."
            icon={Star}
          >
            <div className="space-y-4">
              {highlights.map((highlight, index) => (
                <div key={index} className="flex flex-col gap-4 rounded-md border border-slate-200 bg-slate-50/50 p-4 sm:flex-row sm:items-end">
                  <span className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-slate-500 sm:flex">
                    <Star className="h-4 w-4" />
                  </span>
                  <div className="grid min-w-0 flex-1 gap-4 sm:grid-cols-2">
                    <Field label="Highlight" htmlFor={`highlight-${index}`}>
                      <Input
                        id={`highlight-${index}`}
                        className={inputClass}
                        placeholder="e.g. Ocean views from every room"
                        value={highlight.title}
                        onChange={(event) => updateHighlight(index, "title", event.target.value)}
                      />
                    </Field>
                    <Field
                      label="Image (optional)"
                      htmlFor={`highlight-image-${index}`}
                      hint={
                        highlight.image instanceof File
                          ? highlight.image.name
                          : typeof highlight.image === "string"
                            ? "Existing image will be kept unless replaced"
                            : "No image selected"
                      }
                    >
                      <Input
                        id={`highlight-image-${index}`}
                        type="file"
                        accept="image/*"
                        className="h-auto min-h-11 cursor-pointer rounded-md border-dashed border-slate-300 bg-white px-3 py-2 text-xs file:mr-3 file:rounded-md file:bg-slate-100 file:px-3 file:py-1.5 file:text-xs file:font-semibold"
                        onChange={(event) =>
                          updateHighlight(index, "image", event.target.files?.[0] ?? null)
                        }
                      />
                    </Field>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={`Remove highlight ${index + 1}`}
                    onClick={() => removeHighlight(index)}
                    className="self-end text-slate-500 hover:text-red-600 sm:self-center"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ))}
              <Button
                type="button"
                variant="outline"
                onClick={addHighlight}
                className="w-full border-dashed border-slate-300 bg-white"
              >
                <Plus className="h-4 w-4" />
                Add highlight
              </Button>
            </div>
          </FormSection>

          <FormSection
            title="Property photos"
            description="Choose a cover image and add photos for the property gallery."
            icon={ImagePlus}
          >
            <div className="grid gap-6">
              <Field
                label="Cover image"
                htmlFor="background-image"
                hint={backgroundImage?.name ?? `Current: ${formatImageValue(property.background_image)}`}
              >
                <Input
                  id="background-image"
                  name="background_image"
                  type="file"
                  accept="image/*"
                  className="h-auto min-h-11 cursor-pointer rounded-md border-dashed border-slate-300 bg-slate-50 px-3 py-2 text-xs file:mr-3 file:rounded-md file:bg-white file:px-3 file:py-1.5 file:text-xs file:font-semibold"
                  onChange={(event) => setBackgroundImage(event.target.files?.[0] ?? null)}
                />
                {backgroundPreviewUrl || currentBackgroundImage ? (
                  <div className="overflow-hidden rounded-md border border-slate-200 bg-slate-50">
                    <div className="relative aspect-[16/10]">
                      <Image
                        src={backgroundPreviewUrl ?? currentBackgroundImage ?? ""}
                        alt={`${property.name} cover preview`}
                        fill
                        sizes="(min-width: 1024px) 40vw, 100vw"
                        className="object-cover"
                        unoptimized={Boolean(backgroundPreviewUrl)}
                      />
                    </div>
                  </div>
                ) : (
                  <div className="flex min-h-32 flex-col items-center justify-center rounded-md border border-dashed border-slate-200 bg-slate-50/70 px-4 text-center">
                    <Upload className="mb-2 h-5 w-5 text-slate-400" />
                    <p className="text-xs font-medium text-slate-600">No cover image selected</p>
                  </div>
                )}
              </Field>

              {property.property_images.length > 0 ? (
                <div className="space-y-3">
                  <h3 className="text-sm font-semibold text-slate-800">
                    Current gallery images ({property.property_images.length})
                  </h3>
                  {property.property_images.map((image) => (
                    <div
                      key={image.id ?? image.order}
                      className="grid gap-4 rounded-md border border-slate-200 bg-slate-50/50 p-4 sm:grid-cols-[180px_1fr] sm:items-center"
                    >
                      {typeof image.image === "string" ? (
                        <div className="relative aspect-[4/3] overflow-hidden rounded-md bg-white">
                          <Image
                            src={image.image}
                            alt={`${property.name} ${image.category} preview`}
                            fill
                            sizes="180px"
                            className="object-cover"
                          />
                        </div>
                      ) : (
                        <div className="flex aspect-[4/3] items-center justify-center rounded-md bg-white text-xs text-slate-500">
                          No preview
                        </div>
                      )}
                      <div>
                        <p className="text-sm font-semibold capitalize text-slate-900">
                          {image.category.replace(/_/g, " ")}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">Order {image.order}</p>
                        <p className="mt-1 truncate text-xs text-slate-500">
                          {formatImageValue(image.image)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : null}

              <div className="space-y-4">
                <h3 className="text-sm font-semibold text-slate-800">Add gallery images</h3>
                {propertyImages.map((image, index) => (
                  <div
                    key={index}
                    className="group relative rounded-md border border-slate-200 bg-slate-50/70 p-4"
                  >
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label={`Remove new gallery image ${index + 1}`}
                      onClick={() => removePropertyImage(index)}
                      className="absolute right-2 top-2 text-slate-500 hover:text-red-600"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                    <div className="space-y-4 pr-8">
                      <Field
                        label="Image"
                        htmlFor={`property-image-${index}`}
                        hint={image.image instanceof File ? image.image.name : "No image selected"}
                      >
                        <Input
                          id={`property-image-${index}`}
                          type="file"
                          accept="image/*"
                          className="h-auto min-h-11 cursor-pointer rounded-md border-dashed border-slate-300 bg-white px-3 py-2 text-xs file:mr-3 file:rounded-md file:bg-slate-100 file:px-3 file:py-1.5 file:text-xs file:font-semibold"
                          onChange={(event) =>
                            updatePropertyImage(index, "image", event.target.files?.[0] ?? null)
                          }
                        />
                      </Field>
                      {galleryPreviewUrls[index] ? (
                        <div className="relative aspect-[16/9] overflow-hidden rounded-md border border-slate-200 bg-white">
                          <Image
                            src={galleryPreviewUrls[index] ?? ""}
                            alt={`New gallery image ${index + 1} preview`}
                            fill
                            sizes="(min-width: 1024px) 40vw, 100vw"
                            className="object-cover"
                            unoptimized
                          />
                        </div>
                      ) : null}
                      <div className="grid gap-4 sm:grid-cols-2">
                        <Field label="Category" htmlFor={`property-image-category-${index}`}>
                          <Select
                            value={image.category}
                            onValueChange={(value) => {
                              const category = IMAGE_CATEGORIES.find((item) => item.value === value);
                              if (category) updatePropertyImage(index, "category", category.value);
                            }}
                          >
                            <SelectTrigger
                              id={`property-image-category-${index}`}
                              className={selectTriggerClass}
                            >
                              <SelectValue placeholder="Select category" />
                            </SelectTrigger>
                            <SelectContent>
                              {IMAGE_CATEGORIES.map((category) => (
                                <SelectItem key={category.value} value={category.value}>
                                  {category.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </Field>
                        <Field label="Order" htmlFor={`property-image-order-${index}`}>
                          <Input
                            id={`property-image-order-${index}`}
                            type="number"
                            min={1}
                            className={inputClass}
                            value={image.order}
                            onChange={(event) =>
                              updatePropertyImage(
                                index,
                                "order",
                                Math.max(1, Number.parseInt(event.target.value, 10) || 1),
                              )
                            }
                          />
                        </Field>
                      </div>
                    </div>
                  </div>
                ))}
                <Button
                  type="button"
                  variant="outline"
                  onClick={addPropertyImage}
                  className="w-full border-dashed border-slate-300 bg-white"
                >
                  <Plus className="h-4 w-4" />
                  Add image
                </Button>
              </div>
            </div>
          </FormSection>

          <FormSection
            title="Pricing options"
            description="Configure rates for different accommodation types, guest categories, and stay lengths."
            icon={Banknote}
          >
            <div className="space-y-5">
              {pricingOptions.map((option, index) => (
                <div
                  key={option.id ?? index}
                  className="rounded-md border border-slate-200 bg-slate-50/50 p-4 sm:p-5"
                >
                  <div className="mb-5 flex items-center justify-between gap-3">
                    <span className="rounded-md bg-white px-2.5 py-1 text-xs font-medium text-slate-600">
                      Option {index + 1}
                    </span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label={`Remove pricing option ${index + 1}`}
                      onClick={() => removePricingOption(index)}
                      className="text-slate-500 hover:text-red-600"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                  <div className="space-y-5">
                    <div className="grid gap-4 md:grid-cols-3">
                      <Field label="Accommodation type" htmlFor={`pricing-accommodation-${index}`}>
                        <Select
                          value={option.accommodation_type}
                          onValueChange={(value) => {
                            const type = ACCOMMODATION_TYPES.find((item) => item.value === value);
                            if (type) updatePricingOption(index, "accommodation_type", type.value);
                          }}
                        >
                          <SelectTrigger
                            id={`pricing-accommodation-${index}`}
                            className={selectTriggerClass}
                          >
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {ACCOMMODATION_TYPES.map((type) => (
                              <SelectItem key={type.value} value={type.value}>
                                {type.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </Field>
                      <Field label="Guest type" htmlFor={`pricing-guest-${index}`}>
                        <Select
                          value={option.guest_type}
                          onValueChange={(value) => {
                            const type = GUEST_TYPES.find((item) => item.value === value);
                            if (type) updatePricingOption(index, "guest_type", type.value);
                          }}
                        >
                          <SelectTrigger id={`pricing-guest-${index}`} className={selectTriggerClass}>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {GUEST_TYPES.map((type) => (
                              <SelectItem key={type.value} value={type.value}>
                                {type.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </Field>
                      <Field label="Stay type" htmlFor={`pricing-stay-${index}`}>
                        <Select
                          value={option.stay_type}
                          onValueChange={(value) => {
                            const type = STAY_TYPES.find((item) => item.value === value);
                            if (type) updatePricingOption(index, "stay_type", type.value);
                          }}
                        >
                          <SelectTrigger id={`pricing-stay-${index}`} className={selectTriggerClass}>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {STAY_TYPES.map((type) => (
                              <SelectItem key={type.value} value={type.value}>
                                {type.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </Field>
                    </div>
                    <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                      <Field label="Guests" htmlFor={`pricing-guests-${index}`}>
                        <Input
                          id={`pricing-guests-${index}`}
                          type="number"
                          min={1}
                          className={inputClass}
                          value={option.number_of_guests}
                          onChange={(event) =>
                            updatePricingOption(
                              index,
                              "number_of_guests",
                              Math.max(1, Number.parseInt(event.target.value, 10) || 1),
                            )
                          }
                        />
                      </Field>
                      <Field label="Minimum nights" htmlFor={`pricing-min-nights-${index}`}>
                        <Input
                          id={`pricing-min-nights-${index}`}
                          type="number"
                          min={1}
                          className={inputClass}
                          value={option.min_nights}
                          onChange={(event) =>
                            updatePricingOption(
                              index,
                              "min_nights",
                              Math.max(1, Number.parseInt(event.target.value, 10) || 1),
                            )
                          }
                        />
                      </Field>
                      <Field label="Maximum nights" htmlFor={`pricing-max-nights-${index}`}>
                        <Input
                          id={`pricing-max-nights-${index}`}
                          type="number"
                          min={1}
                          className={inputClass}
                          value={option.max_nights}
                          onChange={(event) =>
                            updatePricingOption(
                              index,
                              "max_nights",
                              Math.max(1, Number.parseInt(event.target.value, 10) || 1),
                            )
                          }
                        />
                      </Field>
                      <Field label="Nightly price (EUR)" htmlFor={`pricing-nightly-${index}`}>
                        <div className="relative">
                          <Banknote className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                          <Input
                            id={`pricing-nightly-${index}`}
                            type="number"
                            min={0}
                            step="any"
                            className={`${inputClass} pl-10`}
                            placeholder="0.00"
                            value={option.price_per_night ?? ""}
                            onChange={(event) =>
                              updatePricingOption(index, "price_per_night", event.target.value)
                            }
                          />
                        </div>
                      </Field>
                    </div>
                    <div className="grid gap-4 md:grid-cols-3">
                      <Field label="Weekly price (EUR)" htmlFor={`pricing-weekly-${index}`}>
                        <div className="relative">
                          <Banknote className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                          <Input
                            id={`pricing-weekly-${index}`}
                            type="number"
                            min={0}
                            step="any"
                            className={`${inputClass} pl-10`}
                            placeholder="0.00"
                            value={option.weekly_price ?? ""}
                            onChange={(event) =>
                              updatePricingOption(index, "weekly_price", event.target.value)
                            }
                          />
                        </div>
                      </Field>
                      <div className="flex items-center justify-between gap-3 rounded-md border border-slate-200 bg-white p-3">
                        <Label htmlFor={`pricing-breakfast-${index}`} className="text-sm text-slate-700">
                          Includes breakfast
                        </Label>
                        <Switch
                          id={`pricing-breakfast-${index}`}
                          checked={option.includes_breakfast}
                          onCheckedChange={(checked) =>
                            updatePricingOption(index, "includes_breakfast", checked)
                          }
                        />
                      </div>
                      <div className="flex items-center justify-between gap-3 rounded-md border border-slate-200 bg-white p-3">
                        <Label htmlFor={`pricing-fullboard-${index}`} className="text-sm text-slate-700">
                          Full board
                        </Label>
                        <Switch
                          id={`pricing-fullboard-${index}`}
                          checked={option.includes_fullboard}
                          onCheckedChange={(checked) =>
                            updatePricingOption(index, "includes_fullboard", checked)
                          }
                        />
                      </div>
                    </div>
                  </div>
                </div>
              ))}
              <Button
                type="button"
                variant="outline"
                onClick={addPricingOption}
                className="w-full border-dashed border-slate-300 bg-white"
              >
                <Plus className="h-4 w-4" />
                Add pricing option
              </Button>
            </div>
          </FormSection>

          <FormSection
            title="Property contact"
            description="Contact details for reservations and guest questions."
            icon={UserRound}
          >
            <div className="space-y-4">
              {contactFields.map((contactField, index) => {
                const contactErrors = errors.contacts?.[index];

                return (
                  <div
                    key={contactField.fieldKey}
                    className="rounded-md border border-slate-200 bg-slate-50/50 p-4 sm:p-5"
                  >
                    <div className="mb-4 flex items-center justify-between gap-3">
                      <h3 className="text-sm font-semibold">Contact {index + 1}</h3>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label={`Remove contact ${index + 1}`}
                        onClick={() => handleRemoveContact(index)}
                        disabled={deletePropertyContact.isPending}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <Field
                        label="Full name"
                        htmlFor={`contact-name-${index}`}
                        error={contactErrors?.name?.message}
                      >
                        <Input
                          id={`contact-name-${index}`}
                          className={inputClass}
                          {...register(`contacts.${index}.name`)}
                        />
                      </Field>
                      <Field
                        label="Role"
                        htmlFor={`contact-role-${index}`}
                        error={contactErrors?.role?.message}
                      >
                        <Input
                          id={`contact-role-${index}`}
                          className={inputClass}
                          {...register(`contacts.${index}.role`)}
                        />
                      </Field>
                      <Field
                        label="Email"
                        htmlFor={`contact-email-${index}`}
                        error={contactErrors?.email?.message}
                      >
                        <Input
                          id={`contact-email-${index}`}
                          type="email"
                          className={inputClass}
                          {...register(`contacts.${index}.email`)}
                        />
                      </Field>
                      <Field
                        label="Phone"
                        htmlFor={`contact-phone-${index}`}
                        error={contactErrors?.phone?.message}
                      >
                        <Input
                          id={`contact-phone-${index}`}
                          type="tel"
                          className={inputClass}
                          {...register(`contacts.${index}.phone`)}
                        />
                      </Field>
                      <Field
                        label="WhatsApp"
                        htmlFor={`contact-whatsapp-${index}`}
                        error={contactErrors?.whatsapp?.message}
                      >
                        <Input
                          id={`contact-whatsapp-${index}`}
                          type="tel"
                          className={inputClass}
                          {...register(`contacts.${index}.whatsapp`)}
                        />
                      </Field>
                    </div>
                  </div>
                );
              })}

              <FieldError message={errors.contacts?.message ?? errors.contacts?.root?.message} />
              <Button
                type="button"
                variant="outline"
                disabled={deletePropertyContact.isPending}
                onClick={() =>
                  appendContact({ name: "", role: "", email: "", phone: "", whatsapp: "" })
                }
                className="w-full border-dashed border-slate-300 bg-white"
              >
                <Plus className="h-4 w-4" />
                Add contact
              </Button>
            </div>
          </FormSection>
        </main>

        <aside className="space-y-6 xl:sticky xl:top-6">
          <FormSection
            title="Rates and stay rules"
            description="Set pricing, check-in details, and booking terms."
            icon={Settings2}
          >
            <div className="grid gap-4">
              <Field
                label="Nightly rate (EUR)"
                htmlFor="nightly-rate"
                error={errors.nightly_rate?.message}
              >
                <Input
                  id="nightly-rate"
                  type="number"
                  min={0}
                  step="any"
                  className={inputClass}
                  {...register("nightly_rate")}
                />
              </Field>
              <div className="grid grid-cols-2 gap-4">
                <Field label="Check-in time" htmlFor="check-in">
                  <Input id="check-in" type="time" className={inputClass} {...register("check_in")} />
                </Field>
                <Field label="Check-out time" htmlFor="check-out">
                  <Input id="check-out" type="time" className={inputClass} {...register("check_out")} />
                </Field>
              </div>
              <Field
                label="Minimum nights"
                htmlFor="min-nights"
                error={errors.min_nights?.message}
              >
                <Input
                  id="min-nights"
                  type="number"
                  min={1}
                  className={inputClass}
                  {...register("min_nights")}
                />
              </Field>
              <Field
                label="Prepayment (%)"
                htmlFor="prepayment"
                error={errors.prepayment_percentage?.message}
              >
                <Input
                  id="prepayment"
                  type="number"
                  min={0}
                  max={100}
                  className={inputClass}
                  {...register("prepayment_percentage")}
                />
              </Field>
              <Field
                label="Cancellation notice (days)"
                htmlFor="cancellation"
                error={errors.cancellation_days?.message}
              >
                <Input
                  id="cancellation"
                  type="number"
                  min={0}
                  className={inputClass}
                  {...register("cancellation_days")}
                />
              </Field>
            </div>
          </FormSection>

          <FormSection
            title="Booking options"
            description="Choose which guest services are enabled."
            icon={Check}
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-3 rounded-md border border-slate-200 bg-white p-3">
                <div>
                  <Label htmlFor="instant-booking" className="text-sm text-slate-700">
                    Instant booking
                  </Label>
                  <p className="mt-1 text-xs text-slate-500">
                    Allow confirmed bookings automatically
                  </p>
                </div>
                <Controller
                  control={control}
                  name="instant_booking"
                  render={({ field }) => (
                    <Switch
                      id="instant-booking"
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  )}
                />
              </div>
              <div className="flex items-center justify-between gap-3 rounded-md border border-slate-200 bg-white p-3">
                <div>
                  <Label htmlFor="whatsapp-enabled" className="text-sm text-slate-700">
                    WhatsApp
                  </Label>
                  <p className="mt-1 text-xs text-slate-500">Enable guest messaging</p>
                </div>
                <Controller
                  control={control}
                  name="whatsapp_enabled"
                  render={({ field }) => (
                    <Switch
                      id="whatsapp-enabled"
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  )}
                />
              </div>
            </div>
          </FormSection>

          <section className="rounded-md border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="mb-5">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--kifaru-accent)]">
                Editing property
              </p>
              <h2 className="mt-2 truncate font-serif text-xl font-semibold text-[var(--kifaru-primary)]">
                {property.name}
              </h2>
              <p className="mt-1 text-sm text-[var(--kifaru-body)]">{propertySlugDisplay}</p>
            </div>
            <div className="rounded-md border border-slate-200 bg-slate-50/70 p-3">
              <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-[var(--kifaru-primary)]">
                <Check className="h-4 w-4 text-[var(--kifaru-nature)]" />
                Update details
              </div>
              <p className="text-xs leading-5 text-[var(--kifaru-body)]">
                Your changes will be saved to this property record.
              </p>
            </div>
            <div className="mt-4 flex flex-col gap-2">
              <Button type="submit" disabled={updateProperty.isPending} className="h-11">
                <Save className="h-4 w-4" />
                {updateProperty.isPending ? "Saving changes..." : "Save changes"}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => router.push(`/admin/property/${property.slug ?? property.id}`)}
                className="h-11"
              >
                Cancel
              </Button>
            </div>
          </section>
        </aside>
      </form>
    </section>
  );
}
