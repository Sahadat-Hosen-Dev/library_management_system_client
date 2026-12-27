import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  timeout: 15000,
});

export const SESSION_EXPIRED_EVENT = "session-expired";

// Adds the token to every request except login and register
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("access_token");

  if (token && !config.url?.startsWith("/auth/")) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

api.interceptors.response.use(undefined, (error) => {
  const token = localStorage.getItem("access_token");
  const sentToken = error.config?.headers?.Authorization;

  // Only the token in use now counts, so a late or repeated 401 is ignored
  if (
    error.response?.status === 401 &&
    token &&
    sentToken === `Bearer ${token}`
  ) {
    localStorage.removeItem("access_token");
    localStorage.removeItem("user");
    window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));
  }

  return Promise.reject(error);
});

export default api;
