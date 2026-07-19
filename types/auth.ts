import type { MessageResponse } from "./common";
import { User } from "./user";

export interface AuthResponse {
  user: User;
  access_token: string;
  refresh_token: string;
  message?: string;
}

export interface LoginFormInputs {
  email: string;
  password: string;
}

export interface RegisterFormInputs extends LoginFormInputs {
  first_name: string;
  last_name: string;
  phone_number: string;
  whatsapp_number: string;
  password: string;
  password_confirm: string;
}

export interface ForgetPassInput {
  email: string;
}

export interface ResetPassInputs {
  password: string;
  password_confirm: string;
  uidb64: string;
  token: string;
}

export type PasswordResetResponse = MessageResponse;
