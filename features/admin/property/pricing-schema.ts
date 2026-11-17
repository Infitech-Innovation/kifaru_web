import { z } from "zod";
import { ACCOMMODATION_TYPES, GUEST_TYPES, STAY_TYPES } from "@/types/category.types";

const count = z.coerce.number().int().min(1).max(4294967295);
const price = z.string().trim().regex(/^\d+(\.\d{1,2})?$/, "Enter a non-negative amount with up to two decimal places.")
  .refine((value) => Number.isFinite(Number(value)), "Enter a valid amount.");

export const propertyPricingSchema = z.object({
  accommodation_type: z.enum(ACCOMMODATION_TYPES.map((option) => option.value)),
  guest_type: z.enum(GUEST_TYPES.map((option) => option.value)),
  stay_type: z.enum(STAY_TYPES.map((option) => option.value)),
  number_of_guests: count,
  min_nights: count,
  max_nights: z.coerce.number().int().min(0).max(4294967295),
  price_per_night: price,
  weekly_price: price,
  includes_breakfast: z.boolean(),
  includes_fullboard: z.boolean(),
}).refine((value) => value.max_nights === 0 || value.max_nights >= value.min_nights, {
  path: ["max_nights"], message: "Maximum nights must be at least the minimum, or 0 for no limit.",
});
