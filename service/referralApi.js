import api from "./api";

export const getMyReferral = async (userId) => {
  const response = await api.get(`/referrals/me/${userId}`);
  return response.data;
};

export const applyReferralCode = async (userId, code) => {
  const response = await api.post("/referrals/apply", { userId, code });
  return response.data;
};