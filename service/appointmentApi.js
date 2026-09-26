import api from "./api";

export const bookAppointment = async (data) => {
  const res = await api.post("/v1/appointments", data);
  return res.data;
};

export const getMyAppointments = async (userId) => {
  const res = await api.get(`/v1/appointments/user/${userId}`);
  return res.data?.data ?? [];
};