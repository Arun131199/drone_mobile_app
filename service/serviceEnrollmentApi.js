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

export const createServiceRazorpayOrder = async (packageId) => {
  const res = await api.post("/v1/service-enrollments/payment/create-order", { packageId });
  return res.data;
};

export const verifyServiceRazorpayPayment = async ({
  razorpayOrderId,
  razorpayPaymentId,
  razorpaySignature,
}) => {
  const res = await api.post("/v1/service-enrollments/payment/verify", {
    razorpayOrderId,
    razorpayPaymentId,
    razorpaySignature,
  });
  return res.data;
};

export const getBookingTracking = async (id) => {
    const res = await api.get(`/api/v1/service-enrollments/${id}/tracking`);
    return res.data?.data ?? null;
};

export const getBookingReview = async (id) => {
    const res = await api.get(`/v1/service-enrollments/${id}/review`);
    return res.data?.data ?? null;
};

export const submitBookingReview = async (id, body) => {
    const res = await api.post(`/v1/service-enrollments/${id}/review`, body);
    return res.data?.data ?? null;
};
