import type { MessageResponse } from "./common.types";
import type { User } from "./user.types";

export interface LoginResponse extends User {
  access_token: string;
  refresh_token: string;
  message?: string;
}

export interface RegisterResponse {
  message: string;
  data: User;
}

export interface LoginFormInputs {
  email: string;
  password: string;
}

export interface RegisterFormInputs extends LoginFormInputs {
  first_name: string;
  last_name: string;
  phone_number?: string;
  whatsapp_number?: string;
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
