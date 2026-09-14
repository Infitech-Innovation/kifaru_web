import type { Property } from "@/types/property.types";
import { homeProperties } from "@/data/web-home";

export type PropertyReview = {
  id: number;
  property: number;
  reviewer_name: string;
  rating: number;
  comment: string;
  avatar: string;
  country: string;
  created_at: string;
};

const detailSeeds = [
  {
    bedrooms: 5,
    bathrooms: 5,
    guests: 10,
    meters: 420,
    terrace: 90,
    price: "380",
    category: "beachfront" as const,
    tagline: "A polished oceanfront home for slow mornings and hosted coastal stays.",
  },
  {
    bedrooms: 6,
    bathrooms: 6,
    guests: 12,
    meters: 560,
    terrace: 140,
    price: "520",
    category: "retreat" as const,
    tagline: "A private South Coast retreat made for families, founders, and deep rest.",
  },
  {
    bedrooms: 4,
    bathrooms: 4,
    guests: 8,
    meters: 310,
    terrace: 55,
    price: "240",
    category: "coworking" as const,
    tagline: "A connected base for impact travelers, teams, and focused workdays.",
  },
  {
    bedrooms: 4,
    bathrooms: 3,
    guests: 8,
    meters: 340,
    terrace: 75,
    price: "310",
    category: "retreat" as const,
    tagline: "A lush garden house for private dinners, easy routines, and coastal calm.",
  },
  {
    bedrooms: 3,
    bathrooms: 3,
    guests: 6,
    meters: 260,
    terrace: 45,
    price: "210",
    category: "urban" as const,
    tagline: "A heritage-led stay close to stories, food, art, and local rhythm.",
  },
  {
    bedrooms: 5,
    bathrooms: 4,
    guests: 10,
    meters: 390,
    terrace: 110,
    price: "330",
    category: "retreat" as const,
    tagline: "A warm pool residence for group retreats and relaxed family stays.",
  },
  {
    bedrooms: 3,
    bathrooms: 3,
    guests: 6,
    meters: 280,
    terrace: 60,
    price: "270",
    category: "retreat" as const,
    tagline: "A quiet wellness villa with restorative spaces and attentive care.",
  },
  {
    bedrooms: 4,
    bathrooms: 4,
    guests: 8,
    meters: 330,
    terrace: 80,
    price: "295",
    category: "beachfront" as const,
    tagline: "A bright coastal base for ocean days and effortless movement around town.",
  },
];

const amenityGroups = {
  kitchen: [
    { icon: "kitchen", title: "Equipped kitchen" },
    { icon: "services", title: "Private dining support" },
    { icon: "services", title: "Breakfast on request" },
  ],
  bedrooms: [
    { icon: "bedroom", title: "Premium bedding" },
    { icon: "bedroom", title: "Air-conditioned rooms" },
    { icon: "security", title: "Secure storage" },
  ],
  living: [
    { icon: "livingroom", title: "Indoor lounge" },
    { icon: "livingroom", title: "Fast Wi-Fi" },
    { icon: "services", title: "Workspace setup" },
  ],
  outdoor: [
    { icon: "outdoor", title: "Outdoor seating" },
    { icon: "outdoor", title: "Garden or terrace" },
    { icon: "services", title: "Local concierge" },
  ],
};

export const propertyDetails: Property[] = homeProperties.map((property, index) => {
  const seed = detailSeeds[index];
  const images = property.images.length > 0 ? property.images : [property.image];

  return {
    id: property.id,
    name: property.name,
    slug: property.slug,
    tagline: seed.tagline,
    location: property.location,
    location_description: `${property.name} sits in ${property.location}, ${property.country}, close to the coastal routines, local hosting, food culture, and quiet pockets that make a Kifaru stay feel grounded rather than generic.`,
    country: property.country,
    property_category: seed.category,
    price: seed.price,
    description: `${property.description} The property is prepared for guests who want beauty without friction: thoughtful arrival support, practical comfort, flexible indoor-outdoor spaces, and a team that helps shape each stay around the purpose of the trip.`,
    bedrooms: seed.bedrooms,
    bathrooms: seed.bathrooms,
    square_meters: seed.meters,
    terrace_size: seed.terrace,
    max_guests: seed.guests,
    min_nights: index % 2 === 0 ? 2 : 3,
    check_in_time: "15:00",
    check_out_time: "11:00",
    prepayment_percentage: 50,
    cancellation_days: 14 + index,
    background_image: property.image,
    wifi_password: "Shared on arrival",
    amenities: amenityGroups,
    property_images: images.map((image, imageIndex) => ({
      id: property.id * 10 + imageIndex,
      image,
      category: imageIndex === 0 ? "outdoor" : imageIndex === 1 ? "living_room" : "bedroom",
      order: imageIndex + 1,
    })),
    pricing_options: [
      {
        id: property.id * 10 + 1,
        accommodation_type: "full_apartment",
        guest_type: "all",
        stay_type: "short_term",
        number_of_guests: seed.guests,
        min_nights: index % 2 === 0 ? 2 : 3,
        max_nights: 14,
        price_per_night: seed.price,
        weekly_price: String(Number(seed.price) * 6),
        includes_breakfast: true,
        includes_fullboard: false,
      },
      {
        id: property.id * 10 + 2,
        accommodation_type: "master_bedroom",
        guest_type: "all",
        stay_type: "weekly",
        number_of_guests: Math.max(2, Math.floor(seed.guests / 2)),
        min_nights: 5,
        max_nights: 30,
        price_per_night: String(Math.round(Number(seed.price) * 0.62)),
        weekly_price: String(Math.round(Number(seed.price) * 3.7)),
        includes_breakfast: false,
        includes_fullboard: false,
      },
    ],
    features: [
      {
        id: property.id * 10 + 1,
        feature_type: "service",
        name: "Dedicated care",
        description: "Arrival support, local guidance, and responsive guest coordination.",
        icon: "services",
      },
      {
        id: property.id * 10 + 2,
        feature_type: "indoor",
        name: "Comfortable living",
        description: "Well-kept rooms, easy work corners, and shared spaces that remain calm.",
        icon: "livingroom",
      },
      {
        id: property.id * 10 + 3,
        feature_type: "outdoor",
        name: "Coastal access",
        description: "Outdoor moments shaped around light, privacy, and relaxed movement.",
        icon: "outdoor",
      },
    ],
    contacts: [
      {
        id: property.id,
        name: "Kifaru Guest Desk",
        role: "Reservations",
        email: "hello@kifaru.com",
        phone: "+254 700 000 000",
        whatsapp: "+254700000000",
      },
    ],
    highlights: [
      { title: "Curated Arrival", image: images[0] },
      { title: "Private Comfort", image: images[1] ?? images[0] },
      { title: "Local Access", image: images[2] ?? images[0] },
      { title: "Slow Coastal Days", image: property.image },
    ],
    average_rating: 4.7 + (index % 3) * 0.1,
  };
});

export const propertyReviews: PropertyReview[] = propertyDetails.flatMap((property) => [
  {
    id: property.id * 100 + 1,
    property: property.id,
    reviewer_name: "Amara Otieno",
    rating: 5,
    comment: "The stay felt personal from the first message. Everything was calm, organized, and beautifully handled.",
    avatar: "/images/testimonial-float.webp",
    country: "Kenya",
    created_at: "2026-03-16",
  },
  {
    id: property.id * 100 + 2,
    property: property.id,
    reviewer_name: "Jonas Meyer",
    rating: 5,
    comment: "A rare mix of privacy, comfort, and practical support. We could focus on the trip instead of logistics.",
    avatar: "/images/contactbg-3.webp",
    country: "Belgium",
    created_at: "2026-04-08",
  },
  {
    id: property.id * 100 + 3,
    property: property.id,
    reviewer_name: "Nia Roberts",
    rating: 4,
    comment: "The property was beautiful, but the thoughtful local guidance is what made the experience memorable.",
    avatar: "/images/hero-bg.webp",
    country: "United Kingdom",
    created_at: "2026-05-22",
  },
]);

export function getPropertyBySlug(slug: string) {
  return propertyDetails.find((property) => property.slug === slug);
}

export function getPropertyReviews(propertyId: number) {
  return propertyReviews.filter((review) => review.property === propertyId);
}
