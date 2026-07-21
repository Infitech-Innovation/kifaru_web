import { z } from "zod";

const weakSequentialPasswords = ["123456", "1234567", "12345678", "123456789", "password"];

export const signupSchema = z
  .object({
    first_name: z.string().trim().min(1, "First name is required."),
    last_name: z.string().trim().min(1, "Last name is required."),
    email: z
      .string()
      .trim()
      .min(1, "Email is required.")
      .email("Enter a valid email address."),
    phone_number: z.string().trim().min(1, "Phone number is required."),
    whatsapp_number: z.string().trim().optional(),
    password: z
      .string()
      .min(6, "Password must be at least 6 characters long.")
      .max(24, "Password must be at most 24 characters long.")
      .refine((value) => !/\s/.test(value), "Password cannot contain spaces.")
      .refine((value) => /[0-9]/.test(value), "Password must contain at least one number.")
      .refine((value) => /[A-Z]/.test(value), "Password must contain at least one uppercase letter.")
      .refine(
        (value) => !weakSequentialPasswords.includes(value.toLowerCase()),
        "Password is too weak. Avoid simple sequential words or numbers.",
      ),
    password_confirm: z.string().min(1, "Confirm your password."),
  })
  .refine((values) => values.password === values.password_confirm, {
    message: "Passwords do not match.",
    path: ["password_confirm"],
  });

export type SignupFormValues = z.infer<typeof signupSchema>;
