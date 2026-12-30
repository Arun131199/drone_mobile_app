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

/** Ends this phone's session on the server. The app logs out even when this fails. */
export const logoutUser = async (refreshToken) => {
  if (!refreshToken) return;
  await api.post("/auth/logout", { refreshToken }, { timeout: 5000 }).catch(() => {});
};

export const sendOtps = async (identifier, otpType) => {
  const res = await api.post("/otp/send", { identifier, otpType });
  return res.data;
};

export const verifyOtpCode = async (identifier, otp, otpType) => {
  const res = await api.post("/otp/verify", { identifier, otp, otpType });
  return res.data;
};

export const updateUserProfile = async (data) => {
  const res = await api.put("/auth/profile", data);
  return res.data;
};

/** Sends the picked photo to our server and gives its link. */
export const uploadProfilePhoto = async (localUri) => {
  const name = localUri.split("/").pop() || "photo.jpg";
  const ext = (/\.(\w+)$/.exec(name)?.[1] || "jpg").toLowerCase();
  const formData = new FormData();
  formData.append("photo", { uri: localUri, name, type: `image/${ext === "jpg" ? "jpeg" : ext}` });

  const res = await api.post("/auth/profile/photo", formData, {
    headers: { "Content-Type": "multipart/form-data" },
    timeout: 60000,
  });
  if (!res.data?.data) throw new Error("The photo could not be uploaded. Please try again");
  return res.data.data;
};

export const sendForgotPasswordOtp = async (email) => {
  const res = await api.post("/otp/send", { identifier: email, otpType: "EMAIL" });
  return res.data;
};

export const resetPassword = async (email, otp, newPassword) => {
  const res = await api.post("/auth/reset-password", { email, otp, newPassword });
  return res.data;
};

export const googleAuthUser = async (idToken) => {
    const response = await api.post('/auth/google', { idToken });
    return response.data;
};

export const deleteMyAccount = async () => {
    const res = await api.delete("/auth/account");
    return res.data;
}