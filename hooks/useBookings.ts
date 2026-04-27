import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { bookingApi } from "@/services/bookingApi";
import { useBookingStore } from "@/store/bookingStore";
import type { GetSlotsParams } from "@/types/booking.types";

export function useAvailableSlots(params: GetSlotsParams) {
  return useQuery({
    queryKey: ["slots", params],
    queryFn: () => bookingApi.getAvailableSlots(params).then((r) => r.data),
    // Only fires when a doctorId is actually present
    enabled: !!params.doctorId,
    // Slots change throughout the day — keep them fresh
    staleTime: 1000 * 60, // 1 minute
    retry: 1,
  });
}

export function useCreateBooking() {
  const { reset } = useBookingStore();
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn: bookingApi.createBooking,
    onSuccess: (res) => {
      // 1. Clear the selected slot from the store
      reset();

      // 2. Invalidate "my bookings" cache so the list re-fetches
      queryClient.invalidateQueries({ queryKey: ["bookings", "my"] });

      // 3. Navigate to bookings tab to show the new booking
      router.replace("/(tabs)/bookings");
    },
    onError: (error: any) => {
      // 409 = slot already taken, 403 = booking rules violated
      console.error(
        "[useCreateBooking]",
        error?.response?.data?.message ?? error.message,
      );
    },
  });
}

export function useMyBookings() {
  return useQuery({
    queryKey: ["bookings", "my"],
    queryFn: () => bookingApi.getMyBookings().then((r) => r.data),
    staleTime: 1000 * 60 * 2,
  });
}
