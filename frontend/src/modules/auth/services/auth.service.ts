/**
 * Authentication API calls: login, register, logout and OAuth (Google / GitHub).
 */
import API, { API_BASE_URL } from "../../../shared/services/api";

// 🔐 LOGIN
export const loginUser = async (data: {
  email: string;
  password: string;
}) => {
  const res = await API.post("/auth/login", data);

  const token = res.data.token || res.data.accessToken;

  localStorage.setItem("token", token);
  localStorage.setItem("role", res.data.role);
  localStorage.setItem("userId", String(res.data.userId));
  localStorage.setItem("name", res.data.name);

  return res.data;
};

// 📝 REGISTER
export const registerUser = async (data: {
  name: string;
  email: string;
  password: string;
  role: "STUDENT" | "TEACHER";
}) => {
  const res = await API.post("/auth/register", data);
  return res.data;
};

// 🚪 LOGOUT
export const logoutUser = () => {
  localStorage.removeItem("token");
};

/* =========================
   OAUTH (Google / GitHub)
========================= */

// Full-page redirect — the backend handles the OAuth exchange with the provider
// and sends the browser back to /oauth/callback with a token (or an error) in
// the query string. `role` only matters the first time this email signs in
// (it picks STUDENT vs TEACHER for the new account); it's ignored for returning users.
export const startOAuthLogin = (
  provider: "google" | "github",
  role?: "STUDENT" | "TEACHER"
) => {
  const query = role ? `?role=${role}` : "";
  window.location.href = `${API_BASE_URL}/oauth2/authorization/${provider}${query}`;
};

// Persists the token from an OAuth callback exactly like loginUser() does, so
// the rest of the app can't tell an OAuth session from a password one.
export const completeOAuthLogin = (params: {
  token: string;
  role: string;
  userId: string;
  name: string;
}) => {
  localStorage.setItem("token", params.token);
  localStorage.setItem("role", params.role);
  localStorage.setItem("userId", params.userId);
  localStorage.setItem("name", params.name);
};
