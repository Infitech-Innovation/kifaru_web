import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { cookieStorage } from "@/lib/cookies-storage";
import type { User } from "@/types/user.types";

const normalizeUserRole = (role?: string) => {
  if (role === "external") return "guest";
  if (role === "admin" || role === "staff" || role === "concierge" || role === "property_manager" || role === "guest") {
    return role;
  }
  return "guest";
};

interface AuthState {
  // User data
  user: User | null;
  access: string | null;
  refresh: string | null;

  // Auth methods
  setAuthData: (user: User, access: string, refresh: string) => void;
  setUser: (user: User) => void;
  logout: () => void;

  // Getters
  isAuthenticated: () => boolean;
  getRedirectPath: () => string;
}

type PersistedAuthState = Pick<AuthState, "user" | "access" | "refresh">;

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      access: null,
      refresh: null,

      /**
       * Set user authentication data after login/register
       * @param user - Authenticated user
       * @param access - Auth access from server
       * @param refresh - Auth refresh token from server
       */
      setAuthData: (user, access, refresh) => {
        set({
          user: { ...user, role: normalizeUserRole(user.role) },
          access,
          refresh,
        });
      },

      /**
       * Update user data (after profile update)
       * @param user - Updated user object
       */
      setUser: (user) => {
        set({ user: { ...user, role: normalizeUserRole(user.role) } });
      },

      /**
       * Clear all auth data on logout
       */
      logout: () => {
        set({
          user: null,
          access: null,
          refresh: null,
        });
      },

      /**
       * Check if user is authenticated
       */
      isAuthenticated: () => {
        const { user, access, refresh } = get();
        return !!user && !!access && !!refresh;
      },

      getRedirectPath: () => (get().user?.role === "admin" ? "/admin" : "/profile/booking"),

      // getRedirectPath: () => {
      //   const { user } = get();
      //   if (!user) return "/login";
      //   return getDashboardForRole(user.role);
      // },
    }),
    {
      name: "auth-store",
      storage: createJSONStorage(() => cookieStorage),
      partialize: (state): PersistedAuthState => ({
        user: state.user,
        access: state.access,
        refresh: state.refresh,
      }),
      version: 1,
    },
  ),
);

// Export selector hooks for better performance
export const useUser = () => useAuthStore((state) => state.user);
export const useAuthToken = () => useAuthStore((state) => state.access);
export const useRefreshToken = () => useAuthStore((state) => state.refresh);
