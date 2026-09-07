import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { store } from "../redux/store";
import { loginSuccess, logout } from "../redux/authSlice";


const BASE_URL = "http://192.168.88.7:8083/api";

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
});

let isRefreshing = false;
let pendingRequests = [];

const processPendingRequests = (newToken) => { 
  pendingRequests.forEach((callback) => {
    callback(newToken);
  }); 
    pendingRequests = []; 
};

api.interceptors.request.use(
  async (config) => {
    try {
      const storedAuth = await AsyncStorage.getItem("authState");
      if (storedAuth) {
        const parsed = JSON.parse(storedAuth);
        const token = parsed?.user?.token;
        if (token) {
          config.headers = config.headers || {};
          config.headers.Authorization = `Bearer ${token}`;
        }
      }
    } catch (error) {
      throw new Error(error)
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (!error.response) { 
      if (error.request) {
        console.log( "No response from server. Check BASE_URL / network.", error.message );
      }else{
        console.log("Request setup error:", error.message);
      }
      return Promise.reject(error);
    }
    if (error.response?.status === 401 && !originalRequest._retry && !originalRequest.url?.includes("/auth/")) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          pendingRequests.push((newToken) => {
            if (newToken) {
              originalRequest.headers.Authorization = `Bearer ${newToken}`;
              resolve(api(originalRequest));
            } else {
              reject(error);
            }
          });
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const storedAuth = await AsyncStorage.getItem("authState");
        const parsed = storedAuth ? JSON.parse(storedAuth) : null;
        const refreshTokenValue = parsed?.user?.refreshToken;

        if (!refreshTokenValue) {
          throw new Error("No refresh token available");
        }

        const refreshRes = await axios.post(`${BASE_URL}/auth/refresh`, { refreshToken: refreshTokenValue });

        if (refreshRes.data?.success) {
          const newUserData = refreshRes.data.data;

          store.dispatch(loginSuccess(newUserData));

          processPendingRequests(newUserData.token);
          originalRequest.headers.Authorization = `Bearer ${newUserData.token}`;
          return api(originalRequest);
        } else {
          throw new Error("Refresh failed");
        }
      } catch (refreshError) {
        processPendingRequests(null);
        store.dispatch(logout());
        console.log("Session expired. Please login again.");
        return Promise.reject(error);
      } finally {
        isRefreshing = false;
      }
    }

    if (error.response) {
      console.log("API Error:", error.response.status, error.response.data);
    } else if (error.request) {
      console.log("No response from server. Check BASE_URL / network.", error.message);
    } else {
      console.log("Request setup error:", error.message);
    }
    return Promise.reject(error);
  }
);

export default api;
export { BASE_URL };