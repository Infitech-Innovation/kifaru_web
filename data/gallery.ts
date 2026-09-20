// data/gallery-data.ts

import { GalleryPhoto } from "@/types/gallery.types";

export const galleryPhotos: GalleryPhoto[] = [
  {
    id: 1,
    image:
      "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1400&q=85",
    title: "Coastal Property View",
    category: "property_showcase",
    order: 1,
    is_featured: true,
    is_active: true,
    created_at: new Date("2026-01-01"),
  },
  {
    id: 2,
    image:
      "https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1400&q=85",
    title: "Mountain Location",
    category: "location",
    order: 2,
    is_featured: true,
    is_active: true,
    created_at: new Date("2026-01-02"),
  },
  {
    id: 3,
    image:
      "https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=1400&q=85",
    title: "Lakeside Activities",
    category: "activities",
    order: 3,
    is_featured: true,
    is_active: true,
    created_at: new Date("2026-01-03"),
  },
  {
    id: 4,
    image:
      "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1400&q=85",
    title: "Scenic Surroundings",
    category: "location",
    order: 4,
    is_featured: true,
    is_active: true,
    created_at: new Date("2026-01-04"),
  },
  {
    id: 5,
    image:
      "https://images.unsplash.com/photo-1511497584788-876760111969?auto=format&fit=crop&w=1400&q=85",
    title: "Outdoor Lifestyle",
    category: "lifestyle",
    order: 5,
    is_featured: true,
    is_active: true,
    created_at: new Date("2026-01-05"),
  },
  {
    id: 6,
    image:
      "https://images.unsplash.com/photo-1497436072909-f5e4be1713c0?auto=format&fit=crop&w=1400&q=85",
    title: "Waterfront Amenities",
    category: "amenities",
    order: 6,
    is_featured: false,
    is_active: true,
    created_at: new Date("2026-01-06"),
  },
  {
    id: 7,
    image:
      "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=1400&q=85",
    title: "Nature Walk",
    category: "activities",
    order: 7,
    is_featured: false,
    is_active: true,
    created_at: new Date("2026-01-07"),
  },
  {
    id: 8,
    image:
      "https://images.unsplash.com/photo-1472214103451-9374bd1c798e?auto=format&fit=crop&w=1400&q=85",
    title: "Private Event Setting",
    category: "events",
    order: 8,
    is_featured: false,
    is_active: true,
    created_at: new Date("2026-01-08"),
  },
  {
    id: 9,
    image:
      "https://images.unsplash.com/photo-1439853949127-fa647821eba0?auto=format&fit=crop&w=1400&q=85",
    title: "Dining With a View",
    category: "dining",
    order: 9,
    is_featured: false,
    is_active: true,
    created_at: new Date("2026-01-09"),
  },
  {
    id: 10,
    image:
      "https://images.unsplash.com/photo-1464278533981-50106e6176b1?auto=format&fit=crop&w=1400&q=85",
    title: "Additional Gallery Image",
    category: "other",
    order: 10,
    is_featured: false,
    is_active: true,
    created_at: new Date("2026-01-10"),
  },
];