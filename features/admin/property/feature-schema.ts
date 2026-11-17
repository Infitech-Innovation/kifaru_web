import { z } from "zod";
import { FEATURE_TYPES } from "@/types/category.types";

export const propertyFeatureSchema = z.object({
  feature_type: z.enum(FEATURE_TYPES.map((type) => type.value)),
  name: z.string().trim().min(1, "Enter a feature name."),
  description: z.string().trim(),
  icon: z.string().trim(),
});
