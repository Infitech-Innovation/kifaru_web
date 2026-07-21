import { z } from "zod";

export const contactFormSchema = z.object({
  name: z.string().trim().min(1, "Full name is required."),
  email: z
    .string()
    .trim()
    .min(1, "Email address is required.")
    .email("Enter a valid email address."),
  phone: z.string().trim().optional(),
  message: z.string().trim().min(1, "Message is required."),
});

export type ContactFormValues = z.infer<typeof contactFormSchema>;
