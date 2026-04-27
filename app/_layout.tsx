import { useEffect, useCallback } from "react";
import { Slot, useRouter, useSegments } from "expo-router";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { storage } from "@/lib/storage";
import { useAuthStore } from "@/store/authStore";
import React from "react";

// ─── Env guard — fail loudly in dev if a URL is missing ──────────────────────
const REQUIRED_ENV = [
  "EXPO_PUBLIC_API_GATEWAY_URL",
  "EXPO_PUBLIC_HOME_API_URL",
  "EXPO_PUBLIC_SOCIAL_API_URL",
  "EXPO_PUBLIC_BOOKING_API_URL",
  "EXPO_PUBLIC_NOTIFICATION_API_URL",
] as const;

REQUIRED_ENV.forEach((key) => {
  if (!process.env[key]) {
    throw new Error(`[Config] Missing required env variable: ${key}`);
  }
});

// ─── Auth guard ───────────────────────────────────────────────────────────────
function AuthGuard() {
  const { isAuthenticated, needsCompletion, setTokens } = useAuthStore();
  const router = useRouter();
  const segments = useSegments();

  const handleRouting = useCallback(async () => {
    const token = await storage.getAccessToken();

    // Hydrate Zustand from SecureStore on first load
    if (token && !isAuthenticated) {
      setTokens(token);
    }

    const inAuthGroup = segments[0] === "auth";
    const inRegisterPage = segments[1] === "register";

    // No token at all — send to phone entry
    if (!token && !inAuthGroup) {
      router.replace("/auth/phone");
      return;
    }

    // Token exists but profile is incomplete — keep on register page only
    if (token && needsCompletion && !inRegisterPage) {
      router.replace("/auth/register");
      return;
    }

    // Token exists, profile complete, but sitting on an auth page — go home
    if (token && !needsCompletion && inAuthGroup) {
      router.replace("/(tabs)");
      return;
    }
  }, [isAuthenticated, needsCompletion, segments]);

  useEffect(() => {
    handleRouting();
  }, [handleRouting]);

  return <Slot />;
}

// ─── Root layout ──────────────────────────────────────────────────────────────
export default function RootLayout() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthGuard />
    </QueryClientProvider>
  );
}
