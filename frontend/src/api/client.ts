import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:8000";

export const apiClient = axios.create({
  baseURL: API_URL,
});

export const assetUrl = (path: string | null | undefined) => {
  if (!path) return null;
  if (path.startsWith("http")) return path;
  return `${API_URL}${path}`;
};

const TOKEN_KEY = "deepika_admin_token";

export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (token: string) => localStorage.setItem(TOKEN_KEY, token);
export const clearToken = () => localStorage.removeItem(TOKEN_KEY);

let onSessionExpired: (() => void) | null = null;
export const setSessionExpiredHandler = (handler: (() => void) | null) => {
  onSessionExpired = handler;
};

apiClient.interceptors.request.use((config) => {
  const token = getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    // Login's 401 means "wrong credentials", not "session expired" — it
    // carries no token to invalidate. Every other 401 means the bearer
    // token itself was rejected, so clear the session.
    const isLoginRequest: boolean = (error.config?.url ?? "").endsWith("/api/auth/login");
    if (error.response?.status === 401 && !isLoginRequest) {
      clearToken();
      onSessionExpired?.();
    }
    return Promise.reject(error);
  },
);
