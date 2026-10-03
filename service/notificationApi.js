import api from "./api";

export const updatePushToken = async (userId, token) => {
  const res = await api.patch("/auth/push-token", {
    userId,
    token,
  });

  return res.data;
};

export const removePushToken = async (userId) => {
  const res = await api.patch("/auth/push-token", {
    userId,
    token: null,
  });

  return res.data;
};