export type PropertyCategory = "retreat" | "beachfront" | "urban" | "coworking";

export type ImageCategory =
  | "bedroom"
  | "bathroom"
  | "living_room"
  | "kitchen"
  | "outdoor"
  | "garden"
  | "other";

export type AccommodationType = "master_bedroom" | "full_apartment";

export type GuestType = "international" | "local" | "all";

export type StayType = "short_term" | "long_term" | "weekly";

export type FeatureType = "outdoor" | "indoor" | "service" | "unique";

export type GalleryCategory =
  | "lifestyle"
  | "property_showcase"
  | "amenities"
  | "location"
  | "events"
  | "dining"
  | "activities"
  | "other";

export const PROPERTY_CATEGORIES: {
  value: PropertyCategory;
  label: string;
}[] = [
  { value: "retreat", label: "Retreat" },
  { value: "beachfront", label: "Beachfront" },
  { value: "urban", label: "Urban" },
  { value: "coworking", label: "Co-working" },
];

export const IMAGE_CATEGORIES: {
  value: ImageCategory;
  label: string;
}[] = [
  { value: "bedroom", label: "Bedroom" },
  { value: "bathroom", label: "Bathroom" },
  { value: "living_room", label: "Living Room" },
  { value: "kitchen", label: "Kitchen" },
  { value: "garden", label: "Garden" },
  { value: "outdoor", label: "Outdoor" },
  { value: "other", label: "Other" },
];

export const ACCOMMODATION_TYPES: {
  value: AccommodationType;
  label: string;
}[] = [
  { value: "master_bedroom", label: "Master Bedroom" },
  { value: "full_apartment", label: "Full Apartment" },
];

export const GUEST_TYPES: { value: GuestType; label: string }[] = [
  { value: "international", label: "International" },
  { value: "local", label: "Local" },
  { value: "all", label: "All Guests" },
];

export const STAY_TYPES: { value: StayType; label: string }[] = [
  { value: "short_term", label: "Short Term" },
  { value: "long_term", label: "Long Term" },
  { value: "weekly", label: "Weekly" },
];

export const FEATURE_TYPES: { value: FeatureType; label: string }[] = [
  { value: "outdoor", label: "Outdoor" },
  { value: "indoor", label: "Indoor" },
  { value: "service", label: "Service" },
  { value: "unique", label: "Unique" },
];

export const CATEGORY_LABELS: Record<GalleryCategory, string> = {
  property_showcase: "Property Showcase",
  amenities: "Amenities",
  location: "Location",
  events: "Events",
  lifestyle: "Lifestyle",
  dining: "Dining",
  activities: "Activities",
  other: "Other",
};
