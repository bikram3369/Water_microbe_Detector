import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000';

export const apiClient = axios.create({
  baseURL: API_BASE,
  timeout: 5000
});

apiClient.interceptors.request.use((config) => {
  const token = sessionStorage.getItem('pathowatch_access_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      sessionStorage.removeItem('pathowatch_access_token');
      window.dispatchEvent(new Event('pathowatch-auth-expired'));
    }
    return Promise.reject(error);
  }
);

export function getApiErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const detail = error.response?.data?.detail;
    if (typeof detail === 'string') return detail;
    if (Array.isArray(detail)) {
      return detail.map((item: { msg?: string }) => item.msg).filter(Boolean).join(', ');
    }
    return error.response ? `Request failed (${error.response.status}).` : 'The backend could not be reached.';
  }
  return error instanceof Error ? error.message : 'An unexpected error occurred.';
}
