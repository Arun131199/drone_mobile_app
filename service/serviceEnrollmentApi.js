import api from "./api";

export const submitServiceBooking = async (data) => {
  const res = await api.post("/v1/service-enrollments", data);
  return res.data;
};

export const getMyServiceBookings = async (email) => {
  const res = await api.post("/v1/service-enrollments/search", {
    search: email,
    page: 0,
    size: 100,
  });
  return res.data?.data?.content ?? [];
};