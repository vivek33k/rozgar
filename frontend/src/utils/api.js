import axios from "axios";

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  timeout: 15000, // a request that never answers becomes an error state, not an endless spinner
});

API.interceptors.request.use((req) => {
  const token = localStorage.getItem("token");
  if (token) req.headers.Authorization = `Bearer ${token}`;
  return req;
});

// Expired or invalid session: clear it and send the user to login once.
API.interceptors.response.use(
  (res) => res,
  (err) => {
    const status = err.response?.status;
    const url = err.config?.url || "";
    if (status === 401 && !url.includes("/auth/login") && localStorage.getItem("token")) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      sessionStorage.setItem("rozgar_expired", "1");
      window.location.assign("/login");
    }
    return Promise.reject(err);
  }
);

export const BASE_URL = (import.meta.env.VITE_API_URL || "").replace(/\/api\/?$/, "");

export default API;
