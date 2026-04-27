import { gatewayClient } from "@/lib/apiClient";
import { ENDPOINTS } from "@/constants/api";
import type {
  RequestOtpPayload,
  VerifyOtpPayload,
  CompleteRegistrationPayload,
  AuthTokens,
} from "@/types/auth.types";

export const authApi = {
  requestOtp: (payload: RequestOtpPayload) =>
    gatewayClient.post<{ success: boolean; message: string }>(
      ENDPOINTS.REQUEST_OTP,
      payload,
    ),

  verifyOtp: (payload: VerifyOtpPayload) =>
    gatewayClient.post<AuthTokens>(ENDPOINTS.VERIFY_OTP, payload),

  resendOtp: (phone: string) =>
    gatewayClient.post<{ success: boolean; message: string }>(
      ENDPOINTS.RESEND_OTP,
      { phone },
    ),

  completeRegistration: (payload: CompleteRegistrationPayload) => {
    const form = new FormData();

    form.append("phone", payload.phone);
    form.append("username", payload.username);
    form.append("gender", payload.gender);
    form.append("city", payload.city);
    form.append("DataofBirth", payload.DataofBirth);

    // Append image only when provided (optional field)
    if (payload.image) {
      form.append("image", {
        uri: payload.image.uri,
        name: payload.image.name,
        type: payload.image.type,
      } as any);
    }

    return gatewayClient.post<{
      success: boolean;
      message: string;
      user: Record<string, unknown>;
    }>(ENDPOINTS.COMPLETE_REGISTRATION, form, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },

  logout: () =>
    gatewayClient.post<{ success: boolean; message: string }>(ENDPOINTS.LOGOUT),

  refreshToken: (refreshToken: string) =>
    gatewayClient.post<{ accessToken: string; refreshToken: string }>(
      ENDPOINTS.REFRESH_TOKEN,
      { refreshToken },
    ),
};
