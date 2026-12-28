import axios from "axios";
import { BASE_URL } from "../constant";
import { handleLogout } from "../global/auth";

const api = axios.create({
  baseURL: BASE_URL,
  withCredentials: true,
});

let refreshPromise = null;

const refreshAccessToken = () => {
  if (!refreshPromise) {
    refreshPromise = api.post("/v1/refresh_token").finally(() => {
      refreshPromise = null;
    });
  }

  return refreshPromise;
};

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const originalRequest = error.config;
    if (!originalRequest) {
      return Promise.reject(error);
    }

    const requestUrl = originalRequest.url || "";
    const apiStatus = error?.response?.data?.status || "";
    const apiMessage = error?.response?.data?.message || "";
    const isUnauthorized =
      error?.response?.status === 401 || apiStatus.includes("Unauthorized");

    if (requestUrl.includes("/v1/refresh_token")) {
      handleLogout();
      return Promise.reject(error);
    }

    if (requestUrl.includes("/v1/logout")) {
      return Promise.reject(error);
    }

    // Logika Refresh: Hanya jika 401, ada pesan spesifik 'expired', dan belum pernah di-retry
    const isTokenExpired =
      apiMessage.includes("invalid or expired token") ||
      apiMessage.includes("sign in to proceed");

    if (isUnauthorized && isTokenExpired && !originalRequest._retry) {
      originalRequest._retry = true;

      await refreshAccessToken();

      // ulangi request asli yang tadi gagal
      return api(originalRequest);
    }

    return Promise.reject(error);
  },
);

export default api;
