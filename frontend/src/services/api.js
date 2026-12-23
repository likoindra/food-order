import axios from "axios";
import { clearCredentials, setCredentials } from "../features/auth/authSlice";

const API_BASE_URL = process.env.API_BASE_URL || "/api";

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

const refreshClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  withCredentials: true,
});

let getState = () => ({
  auth: {
    accessToken: null,
  },
});

let dispatch = () => {};

export const configureApi = (dependencies) => {
  if (
    typeof dependencies?.getState !== "function" ||
    typeof dependencies?.dispatch !== "function"
  ) {
    throw new Error("Invalid API dependencies.");
  }

  getState = dependencies.getState;
  dispatch = dependencies.dispatch;
};

let refreshPromise = null;

const authEndpoints = [
  "/auth/login",
  "/auth/register",
  "/auth/refresh",
  "/auth/logout",
];

// Request interceptor
api.interceptors.request.use(
  (config) => {
    const accessToken = getState().auth.accessToken;

    if (accessToken) {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${accessToken}`;
    }

    return config;
  },
  (error) => Promise.reject(error),
);

// Refresh session logic
export const refreshSession = async () => {
  if (!refreshPromise) {
    refreshPromise = refreshClient
      .post("/auth/refresh")
      .then((response) => {
        const data = response.data?.data;

        if (!data?.user || !data?.accessToken) {
          throw new Error("User or accessToken is missing");
        }

        dispatch(
          setCredentials({
            user: data.user,
            accessToken: data.accessToken,
          }),
        );

        return data;
      })
      .catch((error) => {
        dispatch(clearCredentials());
        throw error;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }

  return refreshPromise;
};

// Response interceptor
api.interceptors.response.use(
  (response) => response,

  async (error) => {
    const originalRequest = error.config;

    if (!originalRequest || error.response?.status !== 401) {
      return Promise.reject(error);
    }

    const requestUrl = originalRequest.url || "";

    // const isAuthEndpoint = authEndpoints.some((endpoint) =>
    //   requestUrl.includes(endpoint),
    // );

    const requestPath = requestUrl.split("?")[0];

    const isAuthEndpoint = authEndpoints.includes(requestPath);

    if (isAuthEndpoint || originalRequest._retry) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    try {
      const data = await refreshSession();

      originalRequest.headers = originalRequest.headers || {};
      originalRequest.headers.Authorization = `Bearer ${data.accessToken}`;

      return api(originalRequest);
    } catch (refreshError) {
      return Promise.reject(refreshError);
    }
  },
);

export default api;
