import type { Amenities } from "./amenity.types";
import type {
  AccommodationType,
  FeatureType,
  GuestType,
  ImageCategory,
  PropertyCategory,
  StayType,
} from "./category.types";
import type { PaginatedResponse } from "./common.types";

export interface PropertyImage {
  id?: number;
  image: File | string | null;
  category: ImageCategory;
  order: number;
}

export interface PricingOption {
  id?: number;
  accommodation_type: AccommodationType;
  guest_type: GuestType;
  stay_type: StayType;
  number_of_guests: number | 0;
  min_nights: number;
  max_nights: number | 0;
  price_per_night: string | null;
  weekly_price: string | null;
  includes_breakfast: boolean;
  includes_fullboard: boolean;
}

export interface Feature {
  id?: number;
  feature_type: FeatureType;
  name: string;
  description: string;
  icon: string;
}

export interface Contact {
  id?: number;
  name: string;
  role: string;
  email: string;
  phone: string;
  whatsapp: string;
}

export interface Highlight {
  title: string;
  image: File | string | null;
}

export interface Property {
  id: number;
  name: string;
  slug?: string;
  tagline: string;
  location: string;
  location_description: string;
  country: string;
  property_category: PropertyCategory;
  price: string;
  description: string;
  bedrooms: number;
  bathrooms: number;
  square_meters: number | null;
  terrace_size: number | null;
  max_guests: number | null;
  min_nights: number;
  check_in_time: string;
  check_out_time: string;
  prepayment_percentage: number;
  cancellation_days: number;
  background_image: string | File | null;
  wifi_password: string;
  amenities?: Amenities;
  property_images: PropertyImage[];
  pricing_options: PricingOption[];
  features: Feature[];
  contacts: Contact[];
  highlights: Highlight[];
  average_rating?: number | null;
  created_at?: string;
  updated_at?: string;
}

export type PropertyMutationPayload = Partial<Omit<Property, "id">> & {
  id?: number;
};

export const emptyPropertyForm: Property = {
  id: 0,
  name: "",
  location: "",
  location_description: "",
  country: "",
  tagline: "",
  property_category: "retreat",
  price: "",
  description: "",
  bedrooms: 0,
  bathrooms: 0,
  square_meters: null,
  terrace_size: null,
  max_guests: null,
  min_nights: 1,
  check_in_time: "15:00",
  check_out_time: "11:00",
  prepayment_percentage: 50,
  cancellation_days: 30,
  background_image: null,
  wifi_password: "",
  amenities: {},
  property_images: [],
  pricing_options: [],
  features: [],
  contacts: [],
  highlights: [],
  average_rating: null,
};

export type PropertyPaginatedResponse<T> = PaginatedResponse<T>;

// destinations
export interface PropertyDestinationProps {
  property: Property;
  index: number;
  isLeft: boolean;
  isHighlighted: boolean;
  onHover: (index: number | null) => void;
}
