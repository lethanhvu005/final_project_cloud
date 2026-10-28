import axios from "axios";
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:4000/api",
  timeout: 20000,
});
export function errorMessage(error) {
  const data = error.response?.data;
  return (
    data?.errors?.map((e) => `${e.field}: ${e.message}`).join(" • ") ||
    data?.message ||
    "Không thể kết nối máy chủ. Kiểm tra backend và kết nối mạng."
  );
}
