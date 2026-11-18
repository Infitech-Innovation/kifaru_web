import { api } from "@/lib/axios";
import type {
  User,
  UsersPaginatedResponse,
} from "../types/user.types";
import {
  LoginResponse,
  RegisterResponse,
  DashboardData,
  FetchUsersParams,
  ForgetPassInput,
  LoginFormInputs,
  MessageResponse,
  RegisterFormInputs,
  ResetPassInputs,
} from "@/types";

// endpoints
const REGISTER_URL = "/user/register/";
const LOGIN_URL = "/user/login/";
const PROFILE_URL = "/user/me/";
// const ADMIN_LOGIN_URL = "/admin/login/";
const LOGOUT_URL = "/user/logout/";
const FORGETPASS_URL = "/user/password-reset/";
const RESETPASS_URL = `/user/password-reset-confirm/{uidb64}/{token}/`;
const EDITPROFILE_URL = "/user/me/";
const GETUSERS_URL = "/user/admin/users/";
const DELETEUSER_URL = "/user/admin/users";
const GETADMINSTATS_URL = "/user/admin/stats/";

// get profile
export const getProfile = async (signal?: AbortSignal): Promise<User> => {
  const { data } = await api.get<User>(PROFILE_URL, { signal });
  return data;
};

//register user
export const registerUser = async (
  payload: RegisterFormInputs,
): Promise<RegisterResponse> => {
  const response = await api.post(REGISTER_URL, payload);
  return response.data as RegisterResponse;
};

//login user
export const loginUser = async (
  credentials: LoginFormInputs,
): Promise<LoginResponse> => {
  const response = await api.post(LOGIN_URL, credentials);
  return response.data as LoginResponse;
};

//logout user
export const logoutUser = async (): Promise<void> => {
  try {
    // Get refresh_token from cookie
    const refreshToken = document.cookie
      .split("; ")
      .find((row) => row.startsWith("refresh_token="))
      ?.slice("refresh_token=".length);

    // Send refresh_token to backend for logout
    if (refreshToken) {
      await api.post(LOGOUT_URL, { refresh_token: refreshToken });
    }
  } finally {
    // Clear all auth-related cookies, including persisted Zustand state
    document.cookie =
      "auth-store=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax";
    document.cookie =
      "auth-token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax";
    document.cookie =
      "refresh_token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax";
    window.localStorage.removeItem("auth-store");
  }
};

//forget password
export const forgetPassword = async (
  inputs: ForgetPassInput,
): Promise<MessageResponse> => {
  const { data } = await api.post<MessageResponse>(FORGETPASS_URL, inputs);
  return data;
};

//reset password
export const resetPassword = async (
  inputs: ResetPassInputs,
): Promise<{ message: string }> => {
  const { uidb64, token, password, password_confirm } = inputs;

  const url = RESETPASS_URL.replace("{uidb64}", uidb64).replace(
    "{token}",
    token,
  );

  const { data } = await api.patch(url, {
    password,
    password_confirm,
  });

  return data;
};

// edit user
export const updateProfile = async (data: FormData): Promise<User> => {
  const res = await api.patch<User>(EDITPROFILE_URL, data, {
    headers: { "Content-Type": "multipart/form-data" },
  });

  return res.data;
};

export const replaceProfile = async (data: FormData): Promise<User> => {
  const response = await api.put<User>(EDITPROFILE_URL, data, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return response.data;
};

//get guest list
export const getAdminUsers = async (
  params?: FetchUsersParams,
  signal?: AbortSignal,
): Promise<UsersPaginatedResponse<User>> => {
  const response = await api.get<UsersPaginatedResponse<User>>(GETUSERS_URL, {
    params,
    signal,
  });
  return response.data;
};

export const getNonAdminUserCount = async (signal?: AbortSignal): Promise<number> => {
  let params: URLSearchParams | undefined;
  const visited = new Set<string>();
  let count = 0;

  while (true) {
    const page = params?.toString() ?? "";
    if (visited.has(page)) throw new Error("The users API returned a repeated page.");
    visited.add(page);

    const { data } = await api.get<UsersPaginatedResponse<User>>(GETUSERS_URL, { params, signal });
    count += data.results.filter((user) => user.role !== "admin").length;
    if (!data.next) return count;
    params = new URL(data.next, "https://pagination.local").searchParams;
  }
};

export const getAdminUser = async (
  id: number,
  signal?: AbortSignal,
): Promise<User> => {
  const response = await api.get<User>(`${GETUSERS_URL}${id}/`, { signal });
  return response.data;
};

export const createAdminUser = async (
  payload: Record<string, unknown>,
): Promise<User> => {
  const response = await api.post<User>(`${GETUSERS_URL}create/`, payload);
  return response.data;
};

export const replaceAdminUser = async (
  id: number,
  payload: Omit<User, "id">,
): Promise<User> => {
  const response = await api.put<User>(`${GETUSERS_URL}${id}/`, payload);
  return response.data;
};

export const updateAdminUser = async (
  id: number,
  payload: Partial<User>,
): Promise<User> => {
  const response = await api.patch<User>(`${GETUSERS_URL}${id}/`, payload);
  return response.data;
};

//delete user
export const deleteUser = async (id: number): Promise<void> => {
  await api.delete(`${DELETEUSER_URL}/${id}/`);
};

//get admin stats
export const getAdminStats = async (): Promise<DashboardData> => {
  const { data } = await api.get(GETADMINSTATS_URL);
  return data;
};
