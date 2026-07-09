import axios from "axios";
import { API_URL } from "./constant";

export const $http = axios.create({
  baseURL: API_URL,
  withCredentials: true,
});

$http.interceptors.request.use((config) => {
  const token = localStorage.getItem("ticket_admin_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});
