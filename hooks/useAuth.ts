import { useMutation } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { authApi } from "@/services/authApi";
import { storage } from "@/lib/storage";
import { useAuthStore } from "@/store/authStore";

export function useRequestOtp() {
  return useMutation({
    mutationFn: authApi.requestOtp,
  });
}

export function useVerifyOtp() {
  const router = useRouter();
  const { setTokens, setNeedsCompletion } = useAuthStore();

  return useMutation({
    mutationFn: authApi.verifyOtp,
    onSuccess: async (res) => {
      const { access_token, refresh_token, needsCompletion, entityId } =
        res.data;

      // 1. Persist tokens securely on device
      await storage.setTokens(access_token, refresh_token);

      // 2. Put access token + userId in Zustand (in-memory, fast)
      setTokens(access_token, entityId);

      // 3. Flag whether the user still needs to fill in profile
      setNeedsCompletion(needsCompletion);

      // 4. Navigate — new user goes to registration, existing user goes to tabs
      router.replace(needsCompletion ? "/auth/register" : "/(tabs)");
    },
    onError: (error: any) => {
      // 401 = wrong code, 400 = expired/used
      console.error(
        "[useVerifyOtp]",
        error?.response?.data?.message ?? error.message,
      );
    },
  });
}

export function useResendOtp() {
  return useMutation({
    mutationFn: (phone: string) => authApi.resendOtp(phone),
  });
}

export function useCompleteRegistration() {
  const router = useRouter();
  const { setNeedsCompletion } = useAuthStore();

  return useMutation({
    mutationFn: authApi.completeRegistration,
    onSuccess: () => {
      // Profile is now complete — clear the flag and go home
      setNeedsCompletion(false);
      router.replace("/(tabs)");
    },
    onError: (error: any) => {
      console.error(
        "[useCompleteRegistration]",
        error?.response?.data?.message ?? error.message,
      );
    },
  });
}

export function useLogout() {
  const { logout } = useAuthStore();
  const router = useRouter();

  return useMutation({
    mutationFn: authApi.logout,
    // onSettled runs whether the API call succeeded or failed
    // This is intentional — we always want to clear local state on logout
    onSettled: async () => {
      await storage.clearTokens();
      logout(); // clears Zustand state
      router.replace("/auth/phone");
    },
  });
}
