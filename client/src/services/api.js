import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
  headers: { "Content-Type": "application/json" },
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error.response?.data?.errors?.[0] ||
      error.response?.data?.message ||
      "Unable to reach the SkillSync server.";
    return Promise.reject(new Error(message));
  }
);

export default api;
