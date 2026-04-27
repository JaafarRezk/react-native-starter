import { create } from "zustand";

interface AuthState {
  accessToken: string | null;
  isAuthenticated: boolean;
  needsCompletion: boolean;
  userId: string | null;
  setTokens: (access: string, userId?: string) => void;
  setAccessToken: (token: string) => void;
  setNeedsCompletion: (v: boolean) => void;
  logout: () => void;
  phone: string | null;
  setPhone: (phone: string) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  accessToken: null,
  isAuthenticated: false,
  needsCompletion: false,
  userId: null,
  phone: null,
  setPhone: (phone) => set({ phone }),

  setTokens: (access, userId) =>
    set({ accessToken: access, isAuthenticated: true, userId: userId ?? null }),

  setAccessToken: (token) => set({ accessToken: token }),

  setNeedsCompletion: (v) => set({ needsCompletion: v }),

  logout: () =>
    set({
      accessToken: null,
      isAuthenticated: false,
      needsCompletion: false,
      userId: null,
    }),
}));
