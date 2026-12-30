import api from "./api";

export const submitServiceBooking = async (data) => {
  const res = await api.post("/v1/service-enrollments", data);
  return res.data;
};

export const getBookingSlots = async () => {
  const res = await api.get("/v1/service-enrollments/slots");
  return res.data?.data ?? [];
};

export const getMyServiceBookings = async (email) => {
  const res = await api.post("/v1/service-enrollments/search", {
    search: email,
    page: 0,
    size: 100,
  });
  return res.data?.data?.content ?? [];
};

export const createServiceRazorpayOrder = async (packageId, couponCode = null) => {
  const res = await api.post("/v1/service-enrollments/payment/create-order",
    couponCode ? { packageId, couponCode } : { packageId });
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

export const getServiceEnrollmentById = async (id) => {
  const res = await api.get(`/v1/service-enrollments/${id}`);
  return res.data?.data ?? null;
};

export const getBookingTracking = async (id) => {
  const res = await api.get(`/v1/service-enrollments/${id}/tracking`);
  return res.data?.data ?? null;
};

/** The pilot's before and after photos: [{ id, stage: "BEFORE" | "AFTER", url }]. Empty until the job is completed. */
export const getBookingPhotos = async (id) => {
  const res = await api.get(`/v1/service-enrollments/${id}/photos`);
  return res.data?.data ?? [];
};

export const getBookingReview = async (id) => {
  const res = await api.get(`/v1/service-enrollments/${id}/review`);
  return res.data?.data ?? null;
};

export const submitBookingReview = async (id, body) => {
  const res = await api.post(`/v1/service-enrollments/${id}/review`, body);
  return res.data?.data ?? null;
};

export const getCancelPreview = async (id) => {
  const res = await api.get(`/v1/service-enrollments/${id}/cancel-preview`);
  return res.data?.data ?? null;
};

export const getRescheduleOptions = async (id) => {
  const res = await api.get(`/v1/service-enrollments/${id}/reschedule`);
  return res.data?.data ?? null;
};

export const rescheduleBooking = async (id, body) => {
  const res = await api.post(`/v1/service-enrollments/${id}/reschedule`, body);
  return res.data?.data ?? null;
};

export const createRescheduleOrder = async (id, body) => {
  const res = await api.post(`/v1/service-enrollments/${id}/reschedule/payment-order`, body);
  return res.data?.data ?? null;
};

export const confirmReschedulePayment = async (id, razorpayOrderId) => {
  const res = await api.post(`/v1/service-enrollments/${id}/reschedule/confirm`, { razorpayOrderId });
  return res.data?.data ?? null;
};

export const cancelBooking = async (id, body) => {
  const res = await api.post(`/v1/service-enrollments/${id}/cancel`, body);
  return res.data?.data ?? null;
};