import { bookingClient } from "@/lib/apiClient";
import { ENDPOINTS } from "@/constants/api";
import type {
  CreateBookingPayload,
  GetSlotsParams,
  AvailableSlot,
} from "@/types/booking.types";

interface SlotsResponse {
  slots: AvailableSlot[];
  total: number;
}

interface BookingResponse {
  success: boolean;
  message: string;
}

export const bookingApi = {
  createBooking: (payload: CreateBookingPayload) =>
    bookingClient.post<BookingResponse>(ENDPOINTS.CREATE_BOOKING, payload),

  getAvailableSlots: (params: GetSlotsParams) =>
    bookingClient.get<SlotsResponse>(ENDPOINTS.AVAILABLE_SLOTS, { params }),

  getMyBookings: () =>
    bookingClient.get<{ bookings: any[] }>(ENDPOINTS.MY_BOOKINGS),
};
