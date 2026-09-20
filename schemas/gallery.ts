import { z } from "zod";
import type { GalleryCategory } from "@/types/category.types";

const galleryCategories = [
  "lifestyle",
  "property_showcase",
  "amenities",
  "location",
  "events",
  "dining",
  "activities",
  "other",
] as const satisfies readonly GalleryCategory[];

const maxImageSize = 5 * 1024 * 1024;
const allowedImageTypes = ["image/jpeg", "image/png", "image/webp"];

const imageSchema = z
  .custom<File | null>((value) => value === null || value instanceof File, {
    message: "Select a valid image file.",
  })
  .refine((file) => !file || allowedImageTypes.includes(file.type), {
    message: "Use a JPG, PNG, or WebP image.",
  })
  .refine((file) => !file || file.size <= maxImageSize, {
    message: "Image must be 5MB or smaller.",
  });

export const createGallerySchema = (hasExistingImage = false) =>
  z
    .object({
      image: imageSchema,
      title: z.string().trim().min(1, "Title is required."),
      category: z.enum(galleryCategories, {
        message: "Choose a gallery category.",
      }),
      order: z.number().int().min(1, "Order must be at least 1."),
      is_featured: z.boolean(),
      is_active: z.boolean(),
    })
    .superRefine((values, context) => {
      if (!hasExistingImage && !values.image) {
        context.addIssue({
          code: "custom",
          path: ["image"],
          message: "Add an image before saving.",
        });
      }
    });

export type GalleryFormValues = z.infer<ReturnType<typeof createGallerySchema>>;
