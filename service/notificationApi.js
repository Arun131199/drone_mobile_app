import api from "./api";

export const updatePushToken = async (userId, token) => {
  const res = await api.patch("/auth/push-token", {
    token,
    // this app version has the V-One sounds; older versions don't send this and keep the phone's default sound
    sounds: true,
  });

  return res.data;
};

// what the admin dashboard pushed to the logged-in customer, newest first
export const getPushedNotifications = async () => {
  const res = await api.get("/v1/engagement/notifications");
  return res.data?.data ?? [];
};

export const removePushToken = async (userId) => {
  const res = await api.patch("/auth/push-token", {
    token: null,
  });

  return res.data;
};