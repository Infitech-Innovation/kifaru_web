import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type {
  DashboardData,
  FetchUsersParams,
  User,
  UsersPaginatedResponse,
} from "@/types/user.types";
import type { AxiosError } from "axios";
import { deleteUser, forgetPassword, getAdminStats, getAdminUsers, getProfile, loginUser, registerUser, resetPassword, updateProfile } from "@/services/auth.endpoint";
import { ForgetPassInput, MessageResponse, ResetPassInputs } from "@/types";
import { useAuthStore } from "@/store/useAuthStore";

//query keys
export const USERS_QUERY_KEY = ["admin-users"];
export const USERPROFILE_QUERY_KEY = ["user-profile"];
export const ADMIN_STATS_DASH = ["admin-stats-dash"];

//register user
export const useRegister = () => {
  return useMutation({
    mutationFn: registerUser,
  });
};

//login user
export const useLogin = () => {
  return useMutation({
    mutationFn: loginUser,
  });
};

//get profile
export const useGetProfile = () => {
  return useQuery({
    queryKey: USERPROFILE_QUERY_KEY,
    queryFn: ({ signal }) => getProfile(signal),
    retry: 1,
  });
};

//forget password
export const useForgetPassword = () => {
  return useMutation<MessageResponse, AxiosError, ForgetPassInput>({
    meta: { adminSuccessMessage: "Password reset link requested" },
    mutationFn: forgetPassword,
  });
};

//reset password
export const useResetPassword = () => {
  return useMutation<{ message: string }, Error, ResetPassInputs>({
    mutationFn: resetPassword,
  });
};

// update profile
export function useUpdateProfile() {
  const queryClient = useQueryClient();

  return useMutation({
    meta: { adminSuccessMessage: "Profile updated successfully" },
    mutationFn: updateProfile,
    onSuccess: (updatedUser) => {
      queryClient.setQueryData(USERPROFILE_QUERY_KEY, updatedUser);
      useAuthStore.getState().setUser(updatedUser);
    },
  });
}

//get guest list
export function useAdminUsers(params?: FetchUsersParams) {
  return useQuery<UsersPaginatedResponse<User>, Error>({
    queryKey: params ? [...USERS_QUERY_KEY, params] : USERS_QUERY_KEY,
    queryFn: ({ signal }) => getAdminUsers(params, signal),
    enabled: true,
    retry: false,
    staleTime: 60_000,
  });
}

//admin delete user
export function useDeleteUser() {
  return useMutation({
    meta: { adminSuccessMessage: "Guest removed successfully" },
    mutationFn: deleteUser,
  });
}

//admin stats
export const useDashboardStats = () => {
  return useQuery<DashboardData>({
    queryKey: ADMIN_STATS_DASH,
    queryFn: getAdminStats,
    staleTime: 1000 * 60 * 5,
  });
};
