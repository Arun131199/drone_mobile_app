import axios from "axios";
import { Alert } from "react-native";
import { integrityHeaders } from "../utils/appIntegrity";
import { loadAuth } from "../utils/authStorage";

// const BASE_URL = "https://api.vayuratha.com/api";
const BASE_URL = "http://192.168.88.11:8083/api";

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
});


const NO_REFRESH_PATHS = ["/auth/login", "/auth/google", "/auth/register", "/auth/refresh", "/auth/logout", "/auth/reset-password"];

const getStoredUser = async () => (await loadAuth())?.user ?? null;

let refreshInProgress = null;

const requestNewToken = async () => {
  const user = await getStoredUser();
  if (!user) return null; 

  const { store } = require("../redux/store");
  const { loginSuccess, logout, persistAuth } = require("../redux/authSlice");

  try {
    if (!user.refreshToken) throw new Error("No refresh token available");

    const res = await axios.post(
      `${BASE_URL}/auth/refresh`,
      { refreshToken: user.refreshToken, keepSession: "true" },
      { timeout: 15000 }
    );
    if (!res.data?.success || !res.data.data?.token) throw new Error("Refresh failed");

    // The user logged out (or switched account) while we were waiting
    const current = await getStoredUser();
    if (current?.refreshToken !== user.refreshToken) return current?.token ?? null;

    const newUser = { ...current, ...res.data.data };
    // Save before anything else: the next request reads its token from storage
    await persistAuth({ user: newUser, isLoggedIn: true });
    store.dispatch(loginSuccess(newUser));
    return newUser.token;
  } catch (error) {
    const status = error?.response?.status;
    const sessionEnded =
      !user.refreshToken ||
      status === 401 ||
      status === 403 ||
      (status === 404 && error.response?.data?.success === false); // account deleted

    // Weak network or server down: stay logged in and try again on the next request
    if (!sessionEnded) return null;

    const current = await getStoredUser();
    if (current?.refreshToken !== user.refreshToken) return current?.token ?? null;

    await persistAuth({ user: null, isLoggedIn: false });
    store.dispatch(logout());
    Alert.alert("Please login again", "You have been logged out. Please login to continue.", [{ text: "OK" }]);
    return null;
  }
};

/** A fresh token, or null when there is none. Calls made together share one request. */
export const refreshSession = () => {
  if (!refreshInProgress) {
    refreshInProgress = requestNewToken().finally(() => {
      refreshInProgress = null;
    });
  }
  return refreshInProgress;
};

api.interceptors.request.use(
  async (config) => {
    try {
      const token = (await getStoredUser())?.token;

      if (token) {
        config.headers = config.headers || {};
        config.headers.Authorization = `Bearer ${token}`;
      }

      Object.assign(config.headers, await integrityHeaders(config.method, config.url));

      return config;
    } catch (error) {
      return Promise.reject(error);
    }
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,

  async (error) => {
    const request = error.config;

    if (
      error.response?.status !== 401 ||
      !request ||
      request._retry ||
      NO_REFRESH_PATHS.some((path) => request.url?.includes(path))
    ) {
      return Promise.reject(error);
    }

    const usedToken = String(request.headers?.Authorization || "").replace("Bearer ", "");
    const savedToken = (await getStoredUser().catch(() => null))?.token;

    // Another request may have fetched a new token while this one was on its way
    const token =
      savedToken && savedToken !== usedToken
        ? savedToken
        : await refreshSession().catch(() => null);

    if (!token) return Promise.reject(error);

    request._retry = true;
    return api(request); // the request interceptor adds the saved token
  }
);

export default api;

export { BASE_URL };