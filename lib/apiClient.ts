import axios, { type AxiosInstance } from "axios";
import { storage } from "./storage";
import { useAuthStore } from "@/store/authStore";
import { ENDPOINTS } from "@/constants/api";

// Attach JWT + handle 401 refresh on any instance
function applyInterceptors(instance: AxiosInstance) {
  instance.interceptors.request.use(async (config) => {
    const token = await storage.getAccessToken();
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  });

  let isRefreshing = false;
  let queue: Array<(t: string) => void> = [];

  instance.interceptors.response.use(
    (res) => res,
    async (error) => {
      const original = error.config;
      if (error.response?.status !== 401 || original._retry) {
        return Promise.reject(error);
      }
      original._retry = true;

      if (isRefreshing) {
        return new Promise((resolve) => {
          queue.push((token) => {
            original.headers.Authorization = `Bearer ${token}`;
            resolve(instance(original));
          });
        });
      }

      isRefreshing = true;
      try {
        const refreshToken = await storage.getRefreshToken();
        const { data } = await axios.post(ENDPOINTS.REFRESH_TOKEN, {
          refreshToken,
        });
        await storage.setTokens(data.accessToken, data.refreshToken);
        useAuthStore.getState().setAccessToken(data.accessToken);
        queue.forEach((cb) => cb(data.accessToken));
        queue = [];
        original.headers.Authorization = `Bearer ${data.accessToken}`;
        return instance(original);
      } catch {
        await storage.clearTokens();
        useAuthStore.getState().logout();
        return Promise.reject(error);
      } finally {
        isRefreshing = false;
      }
    },
  );

  return instance;
}

const defaults = {
  headers: { "Content-Type": "application/json" },
  timeout: 15_000,
};

// One client per service — imported by service files
export const gatewayClient = applyInterceptors(axios.create(defaults));
export const homeClient = applyInterceptors(axios.create(defaults));
export const socialClient = applyInterceptors(axios.create(defaults));
export const bookingClient = applyInterceptors(axios.create(defaults));
