import { PaginatedResponse } from "./common.types";

//  gallery photo
export interface GalleryPhoto {
  id: number;
  image: string;
  title: string;
  category: import("./category.types").GalleryCategory;
  order: number;
  is_featured: boolean;
  is_active: boolean;
  created_at: Date;
}

export interface GalleryFormData {
  image: File | null;
  title: string;
  category: import("./category.types").GalleryCategory;
  order: number;
  is_featured: boolean;
  is_active: boolean;
}

export type PropertyGalleryResponse<T> = PaginatedResponse<T>;
export type GalleryUpdatePayload = Partial<GalleryFormData>;