import { create } from "zustand";
import type { AvailableSlot } from "@/types/booking.types";

interface BookingState {
  selectedDoctorId: string | null;
  selectedSlot: AvailableSlot | null;
  setDoctorId: (id: string) => void;
  setSlot: (slot: AvailableSlot) => void;
  reset: () => void;
}

export const useBookingStore = create<BookingState>((set) => ({
  selectedDoctorId: null,
  selectedSlot: null,
  setDoctorId: (id) => set({ selectedDoctorId: id }),
  setSlot: (slot) => set({ selectedSlot: slot }),
  reset: () => set({ selectedDoctorId: null, selectedSlot: null }),
}));
