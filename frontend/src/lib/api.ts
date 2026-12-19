import axios from 'axios';

/** Friendly message from any axios/network error. */
export function getErrorMessage(error: unknown, fallback = 'Something went wrong'): string {
  if (axios.isAxiosError(error)) {
    const msg = (error.response?.data as { message?: string } | undefined)?.message;
    if (msg) return msg;
    if (error.code === 'ECONNABORTED') return 'The server took too long to answer. Please try again.';
    if (!error.response) return 'Can’t reach the server. Check your internet connection.';
  }
  return fallback;
}
