import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

// withCredentials ensures the HttpOnly cookie is sent/received automatically.
const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: { "Content-Type": "application/json" },
});

const AuthService = {
  register: (payload) => api.post("/auth/register", payload).then((r) => r.data),
  login: (payload) => api.post("/auth/login", payload).then((r) => r.data),
  logout: () => api.post("/auth/logout").then((r) => r.data),
  setup2FA: () => api.post("/auth/2fa/setup").then((r) => r.data),
  verify2FA: (otp) => api.post("/auth/2fa/verify", { otp }).then((r) => r.data),

  getProfile: () => api.get("/user/profile").then((r) => r.data),
  updateProfile: (payload) => api.put("/user/profile", payload).then((r) => r.data),
  changePassword: (payload) => api.put("/user/change-password", payload).then((r) => r.data),
  getLoginHistory: () => api.get("/user/login-history").then((r) => r.data),
};

export default AuthService;
