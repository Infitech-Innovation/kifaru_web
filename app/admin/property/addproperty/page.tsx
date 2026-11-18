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
  GripVertical,
  ImagePlus,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Plus,
  Save,
  Settings2,
  ShieldCheck,
  Sparkles,
  Star,
  Upload,
  UserRound,
  Users,
  Wifi,
  X,
  type LucideIcon,
} from "lucide-react";
import { Controller, useFieldArray, useForm, type SubmitHandler } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { PropertyGalleryImagePicker } from "@/components/admin/property-gallery-image-picker";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { useCreateProperty } from "@/hooks/useProperty";
import type { Amenities, AmenityItem } from "@/types/amenity.types";
import type { Feature, Highlight, PricingOption, PropertyImage } from "@/types/property.types";
import {
  ACCOMMODATION_TYPES,
  FEATURE_TYPES,
  GUEST_TYPES,
  IMAGE_CATEGORIES,
  STAY_TYPES,
} from "@/types/category.types";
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
    <section className="rounded-md border border-[#e3dbce] bg-white shadow-sm">
      <div className="flex items-start gap-4 border-b border-[#e3dbce] px-5 py-5 sm:px-7">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-md bg-[#eeeee9] text-[var(--kifaru-accent)]">
          <Icon className="h-5 w-5" />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="text-base font-semibold text-[#1c1c1c]">{title}</h2>
          <p className="mt-1 text-sm leading-5 text-[#6b6b6b]">{description}</p>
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
      <Label htmlFor={htmlFor} className="text-sm font-medium text-[#6b6b6b]">
        {label}
      </Label>
      {children}
      {hint ? <p className="text-xs leading-5 text-[#6b6b6b]">{hint}</p> : null}
      <FieldError message={error} />
    </div>
  );
}

const inputClass =
  "h-11 rounded-md border-[#e3dbce] bg-[#faf8f5]/70 px-3.5 text-sm shadow-none placeholder:text-[#6b6b6b] focus-visible:border-[var(--kifaru-accent)] focus-visible:bg-white focus-visible:ring-[var(--kifaru-accent)]/20";
const selectTriggerClass =
  "h-11 w-full rounded-md border-[#e3dbce] bg-[#faf8f5]/70 px-3.5 text-sm shadow-none focus-visible:border-[var(--kifaru-accent)] focus-visible:bg-white focus-visible:ring-[var(--kifaru-accent)]/20";
const textareaClass =
  "min-h-32 rounded-md border-[#e3dbce] bg-[#faf8f5]/70 px-3.5 py-3 text-sm shadow-none placeholder:text-[#6b6b6b] focus-visible:border-[var(--kifaru-accent)] focus-visible:bg-white focus-visible:ring-[var(--kifaru-accent)]/20";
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
      contacts: [{ name: "", role: "Property contact", email: "", phone: "", whatsapp: "" }],
      instant_booking: true,
      whatsapp_enabled: false,
    },
  });
  const {
    fields: contactFields,
    append: appendContact,
    remove: removeContact,
  } = useFieldArray({ control, name: "contacts" });
  const [amenities, setAmenities] = useState<Amenities>({});
  const [newCategoryName, setNewCategoryName] = useState("");
  const [features, setFeatures] = useState<Feature[]>([]);
  const [highlights, setHighlights] = useState<Highlight[]>([]);
  const [pricingOptions, setPricingOptions] = useState<PricingOption[]>([]);
  const [backgroundImage, setBackgroundImage] = useState<File | null>(null);
  const [propertyImages, setPropertyImages] = useState<PropertyImage[]>([]);
  const backgroundPreviewUrl = useMemo(
    () => (backgroundImage ? URL.createObjectURL(backgroundImage) : null),
    [backgroundImage],
  );

  useEffect(() => {
    return () => {
      if (backgroundPreviewUrl) URL.revokeObjectURL(backgroundPreviewUrl);
    };
  }, [backgroundPreviewUrl]);

  const onSubmit: SubmitHandler<PropertyFormValues> = async (values) => {
    createProperty.mutate(
      {
        ...propertyFormToPayload(values, {
          backgroundImage,
        }),
        amenities,
        features,
        highlights,
        pricing_options: pricingOptions,
        property_images: propertyImages,
      },
      { onSuccess: () => router.push("/admin/property") },
    );
  };

  const addAmenityCategory = () => {
    const category = newCategoryName.trim();
    if (!category || Object.prototype.hasOwnProperty.call(amenities, category)) return;

    setAmenities((current) => ({ ...current, [category]: [] }));
    setNewCategoryName("");
  };

  const removeAmenityCategory = (category: string) => {
    setAmenities((current) => {
      const updated = { ...current };
      delete updated[category];
      return updated;
    });
  };

  const addAmenityItem = (category: string) => {
    setAmenities((current) => ({
      ...current,
      [category]: [...(current[category] ?? []), { icon: "", title: "" }],
    }));
  };

  const removeAmenityItem = (category: string, index: number) => {
    setAmenities((current) => ({
      ...current,
      [category]: (current[category] ?? []).filter((_, itemIndex) => itemIndex !== index),
    }));
  };

  const updateAmenityItem = (
    category: string,
    index: number,
    field: keyof AmenityItem,
    value: string,
  ) => {
    setAmenities((current) => ({
      ...current,
      [category]: (current[category] ?? []).map((item, itemIndex) =>
        itemIndex === index ? { ...item, [field]: value } : item,
      ),
    }));
  };

  const addFeature = () => {
    setFeatures((current) => [
      ...current,
      { feature_type: "outdoor", name: "", description: "", icon: "" },
    ]);
  };

  const removeFeature = (index: number) => {
    setFeatures((current) => current.filter((_, featureIndex) => featureIndex !== index));
  };

  const updateFeature = <K extends keyof Feature>(
    index: number,
    field: K,
    value: Feature[K],
  ) => {
    setFeatures((current) =>
      current.map((feature, featureIndex) =>
        featureIndex === index ? { ...feature, [field]: value } : feature,
      ),
    );
  };

  const addHighlight = () => {
    setHighlights((current) => [...current, { image: null, title: "" }]);
  };

  const removeHighlight = (index: number) => {
    setHighlights((current) => current.filter((_, highlightIndex) => highlightIndex !== index));
  };

  const updateHighlight = <K extends keyof Highlight>(
    index: number,
    field: K,
    value: Highlight[K],
  ) => {
    setHighlights((current) =>
      current.map((highlight, highlightIndex) =>
        highlightIndex === index ? { ...highlight, [field]: value } : highlight,
      ),
    );
  };

  const addPropertyImage = () => {
    setPropertyImages((current) => {
      const order = current.length ? Math.max(...current.map((image) => image.order)) + 1 : 1;
      return [...current, { image: null, category: "bedroom", order }];
    });
  };

  const addPropertyImages = (files: FileList | null) => {
    const selectedFiles = Array.from(files ?? []);
    if (selectedFiles.length === 0) return;

    setPropertyImages((current) => {
      const firstOrder = current.length
        ? Math.max(...current.map((image) => image.order)) + 1
        : 1;
      const newImages: PropertyImage[] = selectedFiles.map((file, index) => ({
        image: file,
        category: "bedroom",
        order: firstOrder + index,
      }));

      return [...current, ...newImages];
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
      ...current,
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
    setPricingOptions((current) => current.filter((_, optionIndex) => optionIndex !== index));
  };

  const updatePricingOption = <K extends keyof PricingOption>(
    index: number,
    field: K,
    value: PricingOption[K],
  ) => {
    setPricingOptions((current) =>
      current.map((option, optionIndex) =>
        optionIndex === index ? { ...option, [field]: value } : option,
      ),
    );
  };

  return (
    <section className="admin-page mx-auto max-w-7xl pb-12">
      <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-2 text-sm">
        <Link
          href="/admin/property"
          className="font-medium text-[var(--kifaru-accent)] transition hover:text-[var(--kifaru-primary)]"
        >
          Properties
        </Link>
        <span className="text-[#6b6b6b]">/</span>
        <span className="text-[#6b6b6b]">New listing</span>
      </nav>

      <header className="mb-8 flex flex-col gap-5 border-b border-[#e3dbce] pb-7 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-[var(--kifaru-accent)]">
            Property management
          </p>
          <h1 className="font-serif text-3xl font-medium tracking-tight text-[var(--kifaru-primary)] sm:text-4xl">
            Create a property
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-[#6b6b6b]">
            Add the details guests need and the operating information your team uses to manage the stay.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          onClick={() => router.push("/admin/property")}
          className="h-10 shrink-0 border-[#e3dbce] bg-white text-[#6b6b6b] hover:bg-[#faf8f5]"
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
                  <Field label="Tagline" htmlFor="tagline" hint="A short line shown with the listing." error={errors.tagline?.message}>
                    <Input
                      id="tagline"
                      className={inputClass}
                      placeholder="A quiet coastal retreat"
                      aria-invalid={Boolean(errors.tagline)}
                      {...register("tagline")}
                    />
                  </Field>
                </div>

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
              title="Amenities"
              description="Add the amenities available at this property."
              icon={Sparkles}
            >
              <div className="space-y-5">
                {Object.entries(amenities).map(([category, items], categoryIndex) => (
                  <div key={category} className="rounded-md border border-[#e3dbce] bg-[#faf8f5]/50 p-4">
                    <div className="mb-4 flex items-center justify-between gap-3">
                      <h3 className="text-sm font-semibold capitalize text-[#1c1c1c]">{category}</h3>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label={`Remove ${category} category`}
                        onClick={() => removeAmenityCategory(category)}
                        className="text-[#6b6b6b] hover:text-red-600"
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
                              className="mb-0.5 text-[#6b6b6b] hover:text-red-600"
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
                      className="mt-4 w-full border-dashed border-[#e3dbce] bg-white"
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
                  <div
                    key={index}
                    className="rounded-md border border-[#e3dbce] bg-[#faf8f5]/50 p-4 sm:p-5"
                  >
                    <div className="mb-4 flex items-center justify-between gap-3">
                      <h3 className="text-sm font-semibold text-[#1c1c1c]">Feature {index + 1}</h3>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label={`Remove feature ${index + 1}`}
                        onClick={() => removeFeature(index)}
                        className="text-[#6b6b6b] hover:text-red-600"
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
                              const selectedType = FEATURE_TYPES.find((type) => type.value === value);
                              if (selectedType) {
                                updateFeature(index, "feature_type", selectedType.value);
                              }
                            }}
                          >
                            <SelectTrigger
                              id={`feature-type-${index}`}
                              className={selectTriggerClass}
                            >
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {FEATURE_TYPES.map((type) => (
                                <SelectItem key={type.value} value={type.value}>
                                  {type.label}
                                </SelectItem>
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
                            onChange={(event) =>
                              updateFeature(index, "name", event.target.value)
                            }
                          />
                        </Field>
                        <Field label="Icon (optional)" htmlFor={`feature-icon-${index}`}>
                          <div className="relative">
                            <Sparkles className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6b6b6b]" />
                            <Input
                              id={`feature-icon-${index}`}
                              className={`${inputClass} pl-10`}
                              placeholder="Icon name or URL"
                              value={feature.icon}
                              onChange={(event) =>
                                updateFeature(index, "icon", event.target.value)
                              }
                            />
                          </div>
                        </Field>
                      </div>

                      <Field label="Description" htmlFor={`feature-description-${index}`}>
                        <Textarea
                          id={`feature-description-${index}`}
                          className={`${textareaClass} min-h-20 resize-none`}
                          placeholder="Describe this feature..."
                          value={feature.description}
                          onChange={(event) =>
                            updateFeature(index, "description", event.target.value)
                          }
                        />
                      </Field>
                    </div>
                  </div>
                ))}

                <Button
                  type="button"
                  variant="outline"
                  onClick={addFeature}
                  className="w-full border-dashed border-[#e3dbce] bg-white"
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
                  <div
                    key={index}
                    className="flex flex-col gap-4 rounded-md border border-[#e3dbce] bg-[#faf8f5]/50 p-4 sm:flex-row sm:items-end"
                  >
                    <span className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-[#6b6b6b] sm:flex">
                      <Star className="h-4 w-4" />
                    </span>
                    <div className="grid min-w-0 flex-1 gap-4 sm:grid-cols-2">
                      <Field label="Highlight" htmlFor={`highlight-${index}`}>
                        <Input
                          id={`highlight-${index}`}
                          className={inputClass}
                          placeholder="e.g. Ocean views from every room"
                          value={highlight.title}
                          onChange={(event) =>
                            updateHighlight(index, "title", event.target.value)
                          }
                        />
                      </Field>
                      <Field
                        label="Image (optional)"
                        htmlFor={`highlight-image-${index}`}
                        hint={highlight.image instanceof File ? highlight.image.name : "No image selected"}
                      >
                        <Input
                          id={`highlight-image-${index}`}
                          type="file"
                          accept="image/*"
                          className="h-auto min-h-11 cursor-pointer rounded-md border-dashed border-[#e3dbce] bg-white px-3 py-2 text-xs file:mr-3 file:rounded-md file:bg-[#eeeee9] file:px-3 file:py-1.5 file:text-xs file:font-semibold"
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
                      className="self-end text-[#6b6b6b] hover:text-red-600 sm:self-center"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ))}

                <Button
                  type="button"
                  variant="outline"
                  onClick={addHighlight}
                  className="w-full border-dashed border-[#e3dbce] bg-white"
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
                <Field label="Cover image" htmlFor="background-image" hint="Select the main image used for the listing.">
                  <Input
                    id="background-image"
                    name="background_image"
                    type="file"
                    accept="image/*"
                    className="h-auto min-h-11 cursor-pointer rounded-md border-dashed border-[#e3dbce] bg-[#faf8f5] px-3 py-2 text-xs file:mr-3 file:rounded-md file:bg-white file:px-3 file:py-1.5 file:text-xs file:font-semibold"
                    onChange={(event) => setBackgroundImage(event.target.files?.[0] ?? null)}
                  />
                  {backgroundImage ? (
                    <div className="overflow-hidden rounded-md border border-[#e3dbce] bg-[#faf8f5]">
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
                      <p className="truncate px-3 py-2 text-xs text-[#6b6b6b]">{backgroundImage.name}</p>
                    </div>
                  ) : (
                    <div className="flex min-h-32 flex-col items-center justify-center rounded-md border border-dashed border-[#e3dbce] bg-[#faf8f5]/70 px-4 text-center">
                      <Upload className="mb-2 h-5 w-5 text-[#6b6b6b]" />
                      <p className="text-xs font-medium text-[#6b6b6b]">No cover image selected</p>
                      <p className="mt-1 text-[11px] text-[#6b6b6b]">Choose an image file to preview it here</p>
                    </div>
                  )}
                </Field>

                <div className="space-y-4">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <h3 className="text-sm font-semibold text-[#1c1c1c]">Gallery images</h3>
                      <p className="mt-1 text-xs text-[#6b6b6b]">
                        Select multiple photos at once. Each photo can be categorized below.
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <p className="text-xs text-[#6b6b6b]">
                        {propertyImages.length} {propertyImages.length === 1 ? "image" : "images"}
                      </p>
                      <label className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-[#e3dbce] bg-white px-3 py-2 text-xs font-semibold text-[#6b6b6b] transition hover:bg-[#faf8f5] focus-within:ring-2 focus-within:ring-[#3f4a3c]/30">
                        <ImagePlus className="h-4 w-4" aria-hidden="true" />
                        Select images
                        <input
                          type="file"
                          accept="image/*"
                          multiple
                          aria-label="Select multiple gallery images"
                          className="sr-only"
                          onChange={(event) => {
                            addPropertyImages(event.currentTarget.files);
                            event.currentTarget.value = "";
                          }}
                        />
                      </label>
                    </div>
                  </div>

                  {propertyImages.map((image, index) => (
                    <div
                      key={index}
                      className="group relative rounded-md border border-[#e3dbce] bg-[#faf8f5]/70 p-4"
                    >
                      <GripVertical className="absolute left-2 top-5 h-4 w-4 text-[#6b6b6b]" />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label={`Remove gallery image ${index + 1}`}
                        onClick={() => removePropertyImage(index)}
                        className="absolute right-2 top-2 text-[#6b6b6b] hover:text-red-600"
                      >
                        <X className="h-4 w-4" />
                      </Button>

                      <div className="space-y-4 pl-5 pr-8">
                        <Field
                          label="Image"
                          htmlFor={`property-image-${index}`}
                          hint={image.image instanceof File ? image.image.name : "No image selected"}
                        >
                          <PropertyGalleryImagePicker
                            id={`property-image-${index}`}
                            image={image.image}
                            onChange={(file) => updatePropertyImage(index, "image", file)}
                          />
                        </Field>

                        <div className="grid gap-4 sm:grid-cols-2">
                          <Field label="Category" htmlFor={`property-image-category-${index}`}>
                            <Select
                              value={image.category}
                              onValueChange={(value) => {
                                const category = IMAGE_CATEGORIES.find((item) => item.value === value);
                                if (category) {
                                  updatePropertyImage(index, "category", category.value);
                                }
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
                    className="w-full border-dashed border-[#e3dbce] bg-white"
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
                    key={index}
                    className="rounded-md border border-[#e3dbce] bg-[#faf8f5]/50 p-4 sm:p-5"
                  >
                    <div className="mb-5 flex items-center justify-between gap-3">
                      <span className="rounded-md bg-white px-2.5 py-1 text-xs font-medium text-[#6b6b6b]">
                        Option {index + 1}
                      </span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label={`Remove pricing option ${index + 1}`}
                        onClick={() => removePricingOption(index)}
                        className="text-[#6b6b6b] hover:text-red-600"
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
                              const accommodationType = ACCOMMODATION_TYPES.find(
                                (type) => type.value === value,
                              );
                              if (accommodationType) {
                                updatePricingOption(
                                  index,
                                  "accommodation_type",
                                  accommodationType.value,
                                );
                              }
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
                              const guestType = GUEST_TYPES.find((type) => type.value === value);
                              if (guestType) updatePricingOption(index, "guest_type", guestType.value);
                            }}
                          >
                            <SelectTrigger
                              id={`pricing-guest-${index}`}
                              className={selectTriggerClass}
                            >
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
                              const stayType = STAY_TYPES.find((type) => type.value === value);
                              if (stayType) updatePricingOption(index, "stay_type", stayType.value);
                            }}
                          >
                            <SelectTrigger
                              id={`pricing-stay-${index}`}
                              className={selectTriggerClass}
                            >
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
                            <Banknote className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6b6b6b]" />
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
                            <Banknote className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6b6b6b]" />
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
                        <div className="flex items-center justify-between gap-3 rounded-md border border-[#e3dbce] bg-white p-3">
                          <Label
                            htmlFor={`pricing-breakfast-${index}`}
                            className="text-sm text-[#6b6b6b]"
                          >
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
                        <div className="flex items-center justify-between gap-3 rounded-md border border-[#e3dbce] bg-white p-3">
                          <Label
                            htmlFor={`pricing-fullboard-${index}`}
                            className="text-sm text-[#6b6b6b]"
                          >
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
                  className="w-full border-dashed border-[#e3dbce] bg-white"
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
                {contactFields.map((contact, index) => {
                  const contactErrors = errors.contacts?.[index];

                  return (
                    <div
                      key={contact.id}
                      className="group relative rounded-md border border-[#e3dbce] bg-[#faf8f5]/50 p-4 sm:p-5"
                    >
                      <div className="mb-4 flex items-center justify-between gap-3">
                        <h3 className="text-sm font-semibold text-[#1c1c1c]">
                          Contact {index + 1}
                        </h3>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          aria-label={`Remove contact ${index + 1}`}
                          onClick={() => removeContact(index)}
                          className="text-[#6b6b6b] hover:text-red-600"
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>

                      <div className="space-y-4">
                        <div className="grid gap-4 sm:grid-cols-2">
                          <Field
                            label="Full name"
                            htmlFor={`contact-name-${index}`}
                            error={contactErrors?.name?.message}
                          >
                            <div className="relative">
                              <UserRound className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6b6b6b]" />
                              <Input
                                id={`contact-name-${index}`}
                                className={`${inputClass} pl-10`}
                                placeholder="e.g. Kifaru Guest Desk"
                                aria-invalid={Boolean(contactErrors?.name)}
                                {...register(`contacts.${index}.name`)}
                              />
                            </div>
                          </Field>
                          <Field
                            label="Role"
                            htmlFor={`contact-role-${index}`}
                            error={contactErrors?.role?.message}
                          >
                            <Input
                              id={`contact-role-${index}`}
                              className={inputClass}
                              placeholder="e.g. Property Manager"
                              aria-invalid={Boolean(contactErrors?.role)}
                              {...register(`contacts.${index}.role`)}
                            />
                          </Field>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-3">
                          <Field
                            label="Email"
                            htmlFor={`contact-email-${index}`}
                            error={contactErrors?.email?.message}
                          >
                            <div className="relative">
                              <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6b6b6b]" />
                              <Input
                                id={`contact-email-${index}`}
                                type="email"
                                className={`${inputClass} pl-10`}
                                placeholder="hello@example.com"
                                aria-invalid={Boolean(contactErrors?.email)}
                                {...register(`contacts.${index}.email`)}
                              />
                            </div>
                          </Field>
                          <Field
                            label="Phone"
                            htmlFor={`contact-phone-${index}`}
                            error={contactErrors?.phone?.message}
                          >
                            <div className="relative">
                              <Phone className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6b6b6b]" />
                              <Input
                                id={`contact-phone-${index}`}
                                type="tel"
                                className={`${inputClass} pl-10`}
                                placeholder="+254 700 000 000"
                                aria-invalid={Boolean(contactErrors?.phone)}
                                {...register(`contacts.${index}.phone`)}
                              />
                            </div>
                          </Field>
                          <Field
                            label="WhatsApp"
                            htmlFor={`contact-whatsapp-${index}`}
                            error={contactErrors?.whatsapp?.message}
                          >
                            <div className="relative">
                              <MessageCircle className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6b6b6b]" />
                              <Input
                                id={`contact-whatsapp-${index}`}
                                type="tel"
                                className={`${inputClass} pl-10`}
                                placeholder="+254 700 000 000"
                                aria-invalid={Boolean(contactErrors?.whatsapp)}
                                {...register(`contacts.${index}.whatsapp`)}
                              />
                            </div>
                          </Field>
                        </div>
                      </div>
                    </div>
                  );
                })}

                <FieldError message={errors.contacts?.message ?? errors.contacts?.root?.message} />
                <Button
                  type="button"
                  variant="outline"
                  onClick={() =>
                    appendContact({ name: "", role: "", email: "", phone: "", whatsapp: "" })
                  }
                  className="w-full border-dashed border-[#e3dbce] bg-white"
                >
                  <Plus className="h-4 w-4" />
                  Add contact
                </Button>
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
                <div className="flex items-start justify-between gap-4 rounded-md border border-[#e3dbce] p-4">
                  <div className="flex gap-3">
                    <Users className="mt-0.5 h-4 w-4 shrink-0 text-[#6b6b6b]" />
                    <div>
                      <Label htmlFor="instant-booking" className="text-sm font-medium text-[#1c1c1c]">
                        Instant booking
                      </Label>
                      <p className="mt-1 text-xs leading-5 text-[#6b6b6b]">Confirm eligible bookings automatically.</p>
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
                <div className="flex items-start justify-between gap-4 rounded-md border border-[#e3dbce] p-4">
                  <div className="flex gap-3">
                    <Wifi className="mt-0.5 h-4 w-4 shrink-0 text-[#6b6b6b]" />
                    <div>
                      <Label htmlFor="whatsapp-enabled" className="text-sm font-medium text-[#1c1c1c]">
                        WhatsApp messaging
                      </Label>
                      <p className="mt-1 text-xs leading-5 text-[#6b6b6b]">Allow guests to contact the property on WhatsApp.</p>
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
                <div className="rounded-md bg-[#faf8f5] p-4">
                  <div className="flex gap-3">
                    <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#3f4a3c]" />
                    <div>
                      <p className="text-sm font-semibold text-[#1c1c1c]">You can edit this later</p>
                      <p className="mt-1 text-xs leading-5 text-[#6b6b6b]">
                        Rates, booking rules, and listing details can be changed from the property record.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </FormSection>

            <div className="rounded-md border border-[#e3dbce] bg-white p-5 shadow-sm">
              <div className="mb-4 flex items-start gap-3">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-md bg-[#faf8f5] text-[#3f4a3c]">
                  <Check className="h-4 w-4" />
                </span>
                <div>
                  <h2 className="text-sm font-semibold text-[#1c1c1c]">Ready to create?</h2>
                  <p className="mt-1 text-xs leading-5 text-[#6b6b6b]">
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
                className="mt-2 h-11 w-full border-[#e3dbce] bg-white text-[#6b6b6b] hover:bg-[#faf8f5]"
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
