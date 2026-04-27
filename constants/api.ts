const HOME = process.env.EXPO_PUBLIC_HOME_API_URL!;
const SOCIAL = process.env.EXPO_PUBLIC_SOCIAL_API_URL!;
const BOOKING = process.env.EXPO_PUBLIC_BOOKING_API_URL!;

export const ENDPOINTS = {
  // -- Auth  (goes through gateway) ------------------------
  REQUEST_OTP: `${HOME}/auth-service/request-otp`,
  VERIFY_OTP: `${HOME}/auth-service/verify-otp`,
  RESEND_OTP: `${HOME}/auth-service/resend-otp`,
  COMPLETE_REGISTRATION: `${HOME}/auth-service/complete-registration`,
  LOGOUT: `${HOME}/auth-service/logout`,
  REFRESH_TOKEN: `${HOME}/auth-service/refresh`,

  // -- Questions & Social (social service) -----------------
  QUESTIONS: `${SOCIAL}/questions`,
  QUESTION_DETAIL: (id: string) => `${SOCIAL}/questions/${id}`,
  CREATE_QUESTION: `${SOCIAL}/questions`,
  ANSWER_QUESTION: (id: string) => `${SOCIAL}/questions/${id}/answer`,
  SPECIALIZATIONS_DROPDOWN: `${SOCIAL}/specializations/dropdown`,
  SPECIALIZATIONS_PAGINATED: `${SOCIAL}/specializations/paginated`,

  // -- Search & Doctors (home service) ---------------------
  DOCTORS: `${HOME}/doctors`,
  SEARCH_ALL: `${HOME}/search`,
  SIMILAR_DOCTORS: `${HOME}/search/similar`,
  DOCTOR_DETAIL: (id: string) => `${HOME}/doctors/${id}`,
  AVAILABLE_SLOTS: `${HOME}/slots/available`,

  // -- Bookings  (booking service) -------------------------
  CREATE_BOOKING: `${BOOKING}/bookings`,
  MY_BOOKINGS: `${BOOKING}/bookings/my`,
} as const;
