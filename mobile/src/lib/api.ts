import { create, isAxiosError } from "axios";

// Backend address. Set EXPO_PUBLIC_API_URL in .env.local (dev) or the EAS build env (production).
export const API_URL =
  process.env.EXPO_PUBLIC_API_URL ?? "http://localhost:5001";

export const api = create({ baseURL: API_URL, timeout: 70000 });

/** Friendly message from any axios/network error. */
export function getErrorMessage(
  error: unknown,
  fallback = "Something went wrong",
): string {
  if (isAxiosError(error)) {
    const msg = (error.response?.data as { message?: string } | undefined)
      ?.message;
    if (msg) return msg;
    if (error.code === "ECONNABORTED")
      return "The server took too long to answer. Please try again.";
    if (!error.response)
      return "Can’t reach the server. Check your internet connection.";
  }
  return fallback;
}
