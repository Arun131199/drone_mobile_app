import api from "./api";

export const sendOtp = async (identifier, otpType) => {
  const res = await api.post("/otp/send", { identifier, otpType });
  return res.data;
};

export const verifyOtp = async (identifier, otp, otpType) => {
  const res = await api.post("/otp/verify", { identifier, otp, otpType });
  return res.data;
};

export const registerUser = async (payload) => {
  // payload: { name, email, mobile, password, confirmPassword, profileImage }
  const res = await api.post("/auth/register", payload);
  return res.data;
};

export const loginUser = async (email, password) => {
  const res = await api.post("/auth/login", { email, password });
  return res.data;
};

export const googleAuth = async (idToken) => {
  const res = await api.post("/auth/google", { idToken });
  return res.data;
};

export const refreshAccessToken = async (refreshToken) => {
  const res = await api.post("/auth/refresh", { refreshToken });
  return res.data;
};