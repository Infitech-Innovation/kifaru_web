import { z } from "zod";
import type { PropertyMutationPayload } from "@/types/property.types";

export const propertyCategoryOptions = ["retreat", "beachfront", "urban", "coworking"] as const;
export const propertyStatusOptions = ["active", "pending", "closed"] as const;

const requiredText = (message: string) => z.string().trim().min(1, message);
const optionalText = z.string().trim().optional();
const numberField = (message: string) =>
  z.coerce.number({ message }).finite(message).min(0, message);

export const contactSchema = z.object({
  id: z.number().optional(),
  name: requiredText("Contact name is required."),
  role: requiredText("Contact role is required."),
  email: z.string().trim().email("Enter a valid contact email."),
  phone: requiredText("Contact phone is required."),
  whatsapp: optionalText,
});

export const propertyFormSchema = z.object({
  name: requiredText("Property name is required."),
  slug: optionalText,
  category: z.enum(propertyCategoryOptions, {
    message: "Choose a property category.",
  }),
  status: z.enum(propertyStatusOptions, {
    message: "Choose a property status.",
  }),
  nightly_rate: numberField("Nightly rate must be zero or higher."),
  tagline: optionalText,
  description: requiredText("Description is required."),
  country: requiredText("Country is required."),
  location: requiredText("Location is required."),
  address: optionalText,
  check_in: z.string().trim().optional(),
  check_out: z.string().trim().optional(),
  prepayment_percentage: z.coerce
    .number({ message: "Prepayment must be a number." })
    .finite("Prepayment must be a number.")
    .min(0, "Prepayment cannot be below 0%.")
    .max(100, "Prepayment cannot be above 100%."),
  cancellation_days: numberField("Cancellation days must be zero or higher."),
  area: numberField("Area must be zero or higher."),
  guests: numberField("Guests must be zero or higher."),
  bedrooms: numberField("Bedrooms must be zero or higher."),
  bathrooms: numberField("Bathrooms must be zero or higher."),
  min_nights: z.coerce
    .number({ message: "Minimum nights must be a number." })
    .finite("Minimum nights must be a number.")
    .min(1, "Minimum nights must be at least 1."),
  terrace: numberField("Terrace size must be zero or higher."),
  wifi: optionalText,
  contacts: z.array(contactSchema).min(1, "Add at least one property contact."),
  instant_booking: z.boolean(),
  whatsapp_enabled: z.boolean(),
});

export type PropertyFormInput = z.input<typeof propertyFormSchema>;
export type PropertyFormValues = z.output<typeof propertyFormSchema>;

export function propertyFormToPayload(
  values: PropertyFormValues,
  media?: {
    backgroundImage?: File | null;
    galleryImages?: File[];
  },
): PropertyMutationPayload {
  return {
    name: values.name,
    slug: values.slug || undefined,
    tagline: values.tagline ?? "",
    location: values.location,
    location_description: values.address ?? "",
    country: values.country,
    property_category: values.category,
    price: String(values.nightly_rate),
    description: values.description,
    bedrooms: values.bedrooms,
    bathrooms: values.bathrooms,
    square_meters: values.area,
    terrace_size: values.terrace,
    max_guests: values.guests,
    min_nights: values.min_nights,
    check_in_time: values.check_in || "14:00",
    check_out_time: values.check_out || "10:00",
    prepayment_percentage: values.prepayment_percentage,
    cancellation_days: values.cancellation_days,
    background_image: media?.backgroundImage ?? undefined,
    wifi_password: values.wifi ?? "",
    ...(media?.galleryImages !== undefined
      ? {
          property_images: media.galleryImages.map((image, index) => ({
            image,
            category: "other",
            order: index + 1,
          })),
        }
      : {}),
    contacts: values.contacts.map((contact) => ({
      ...contact,
      whatsapp: contact.whatsapp ?? "",
    })),
  };
}
