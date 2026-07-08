import axios, { type AxiosError } from "axios";

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ?? "http://localhost:4000/api";

export const httpClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
  },
});

/**
 * Attaches the active facility/role context to every request.
 * The backend has no JWT auth layer — role & facility scoping happens via
 * this header, matching how the seed/controllers key data off facilityId.
 * See src/store/session.ts for where these values are set.
 */
httpClient.interceptors.request.use((config) => {
  const facilityId = localStorage.getItem("shc.facilityId");
  const role = localStorage.getItem("shc.role");
  if (facilityId) config.headers["x-facility-id"] = facilityId;
  if (role) config.headers["x-user-role"] = role;
  return config;
});

export interface NormalizedApiError {
  status: number | null;
  message: string;
}

httpClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError<{ message?: string }>) => {
    const normalized: NormalizedApiError = {
      status: error.response?.status ?? null,
      message:
        error.response?.data?.message ??
        error.message ??
        "Unable to reach the Smart Health backend.",
    };
    return Promise.reject(normalized);
  }
);
