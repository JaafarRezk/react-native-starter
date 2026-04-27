import { socialClient } from "@/lib/apiClient";
import { ENDPOINTS } from "@/constants/api";

export const specializationApi = {
  getDropdown: () => socialClient.get(ENDPOINTS.SPECIALIZATIONS_DROPDOWN),
  getPaginated: (page = 1, limit = 10) =>
    socialClient.get(ENDPOINTS.SPECIALIZATIONS_PAGINATED, { params: { page, limit } }),
};
