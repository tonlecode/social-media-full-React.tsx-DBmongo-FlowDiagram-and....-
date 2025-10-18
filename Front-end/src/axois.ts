import axios from "axios";
import { base_url } from "./base_url";

const getToken = () => {
  return localStorage.getItem("token");
};

const AxiosInstance = axios.create({
  baseURL: base_url,
  timeout: 30000, // 30 seconds timeout
  headers: {
    Authorization: "Bearer " + getToken(),
  },
  validateStatus: function (status) {
    return status >= 200 && status < 500; // Handle all responses, reject only network errors
  },
});

// Add request interceptor to log requests and handle auth
AxiosInstance.interceptors.request.use(
  (config) => {
    const token = getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    // Log the request details
    console.log("Request:", {
      url: config.url,
      method: config.method,
      headers: config.headers,
      data: config.data instanceof FormData ? "FormData" : config.data,
    });

    return config;
  },
  (error) => {
    console.error("Request Error:", error);
    return Promise.reject(error);
  }
);

// Add response interceptor to log responses and handle errors
AxiosInstance.interceptors.response.use(
  (response) => {
    if (response.status >= 400) {
      // Handle client errors
      const error = new Error(response.data.message || "Request failed");
      error.name = "ApiError";
      console.error("API Error:", {
        status: response.status,
        data: response.data,
      });
      return Promise.reject(error);
    }

    console.log("Response:", {
      status: response.status,
      data: response.data,
    });
    return response;
  },
  (error) => {
    if (error.response) {
      console.error("Response Error:", {
        status: error.response.status,
        data: error.response.data,
        message: error.response.data?.message || error.message,
      });
    } else if (error.request) {
      console.error("Network Error:", error.message);
    } else {
      console.error("Error:", error.message);
    }
    return Promise.reject(error);
  }
);
export { AxiosInstance };
