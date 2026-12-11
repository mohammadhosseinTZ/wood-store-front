// apiClient.js
import axios from "axios";
import Cookies from "js-cookie";
import { config } from "node:process";

// Create Axios instances for different base URLs
const createApiClient = (baseURL) => {
  const instance = axios.create({
    baseURL,
    headers: {
      "Content-Type": "application/json",
    },
  });

  // Request interceptor to add auth token
  instance.interceptors.request.use(
    (config) => {
      const token = Cookies.get("token");
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }

      if (config.data instanceof FormData) {
        config.headers["Content-Type"] = "multipart/form-data";
      } else {
        config.headers["Content-Type"] = "application/json";
      }
      return config;
    },
    (error) => {
      return Promise.reject(error);
    }
  );

  return instance;
};

// Export API clients for different services
export const mainApiClient = createApiClient(config.localapi);
// export const sendApiClient = createApiClient(config.localsendgpsapi);
// export const fetchApiClient = createApiClient(config.localfetchgpsapi);
