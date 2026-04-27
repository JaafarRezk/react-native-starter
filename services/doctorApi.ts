import { homeClient } from "@/lib/apiClient";
import { ENDPOINTS } from "@/constants/api";

export const doctorApi = {
  getDoctors: (params?: Record<string, unknown>) =>
    homeClient.get(ENDPOINTS.DOCTORS, { params }),

  // Search based on the search folder in backend (deals with /search routes)
  searchAll: (params?: Record<string, unknown>) =>
    homeClient.get(ENDPOINTS.SEARCH_ALL, { params }),

  getSimilarDoctors: (params?: Record<string, unknown>) => 
    homeClient.get(ENDPOINTS.SIMILAR_DOCTORS, { params }),

  getDoctorById: (id: string) => homeClient.get(ENDPOINTS.DOCTOR_DETAIL(id)),

  getAvailableSlots: (params: { doctorId: string; date?: string }) =>
    homeClient.get(ENDPOINTS.AVAILABLE_SLOTS, { params }),
};
