import type { PaginatedResponse } from "./common.types";

// export type UserRole =
//   | "admin"
//   | "staff"
//   | "concierge"
//   | "property_manager"
//   | "guest"
//   | "external";

export type UserRole = "admin" | "staff" | "concierge" | "property_manager" | "guest";

export interface User {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  phone_number?: string;
  whatsapp_number?: string;
  preferred_language?: string;
  country_of_residence?: string;
  is_returning_guest?: boolean;
  role?: UserRole;
  special_preferences?: Record<string, unknown>;
  is_active?: boolean;
  is_verified?: boolean;
  assigned_properties?: unknown[];
  date_joined?: string;
  last_login?: string | null;
}

export interface FetchUsersParams {
  role?: string;
  is_active?: string;
  is_verified?: string;
  search?: string;
  ordering?: string;
}

export type UsersPaginatedResponse<T> = PaginatedResponse<T>;

// types/dashboard.ts
export interface UsersByRole {
  admin: number;
  staff: number;
  concierge: number;
  property_manager: number;
  guest: number;
}

export interface DashboardData {
  total_users: number;
  active_users: number;
  verified_users: number;
  users_by_role: UsersByRole;
}
