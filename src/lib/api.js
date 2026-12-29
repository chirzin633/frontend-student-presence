import axios from "axios";
import { getToken, clearToken } from "./auth";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  headers: {
    Accept: "application/json",
    "Content-Type": "application/json",
  },
  timeout: 15000,
});

api.interceptors.request.use((config) => {
  const token = getToken();

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  if (config.data instanceof FormData) {
    delete config.headers["Content-Type"];
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,

  (error) => {
    if (error.response?.status === 401) {
      clearToken();

      if (window.location.pathname !== "/login") {
        window.location.assign("/login");
      }
    }

    return Promise.reject(error);
  },
);

export function errorMessage(error) {
  const d = error?.response?.data;
  if (d?.errors) {
    const first = Object.values(d.errors).flat()[0];
    if (first) return first;
  }
  return d?.message || "Terjadi kesalahan. Coba lagi.";
}

export async function blobErrorMessage(error) {
  const d = error?.response?.data;
  if (d instanceof Blob) {
    try {
      const parsed = JSON.parse(await d.text());
      return parsed?.message || "Terjadi kesalahan.";
    } catch {
      /* ignore */
    }
  }
  return errorMessage(error);
}

export function isForbidden(error) {
  return error?.response?.status === 403;
}
export function isNotFound(error) {
  return error?.response?.status === 404;
}
export function isUnauthenticated(error) {
  return error?.response?.status === 401;
}
