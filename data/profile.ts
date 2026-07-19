import type { User } from "@/types/user";

export const PROFILE: User = {
  id: 14,
  email: "amara.otieno@example.com",
  first_name: "Amara",
  last_name: "Otieno",
  phone_number: "+254 712 445 908",
  whatsapp_number: "+254 712 445 908",
  role: "external",
  preferred_language: "English",
  country_of_residence: "Kenya",
  is_returning_guest: true,
  special_preferences: {
    room: "Quiet room away from service areas",
    dining: "Seafood dinners, low spice",
    arrival: "Late check-in support",
  },
  is_active: true,
  is_verified: true,
  assigned_properties: [],
  date_joined: "2025-11-18T08:30:00Z",
  last_login: "2026-07-19T12:15:00Z",
};
