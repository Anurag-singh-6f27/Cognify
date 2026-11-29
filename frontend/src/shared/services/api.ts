import axios from "axios";
import { clearSession } from "../utils/session";

export const API_BASE_URL = "http://localhost:8080";

const API = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// 🔥 AUTO ATTACH TOKEN
API.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

// 🚪 AUTO LOGOUT ON EXPIRED/INVALID TOKEN
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && window.location.pathname !== "/") {
      clearSession();
      window.location.href = "/";
    }
    return Promise.reject(error);
  }
);

export default API;