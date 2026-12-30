import api from "./api";

export const getAllCourses = async (userId) => {
  const res = await api.get("/v1/courses", { params: { combos: true, ...(userId ? { userId } : {}) } });
  return res.data?.data ?? [];
};

export const getCourseById = async (id, userId) => {
  const res = await api.get(`/v1/courses/${id}`, { params: userId ? { userId } : {} });
  return res.data?.data ?? null;
};

export const enrollCourse = async (data) => {
  const res = await api.post("/v1/courses/enroll", data);
  return res.data;
};

export const getMyCourseEnrollments = async (userId) => {
  const res = await api.get(`/v1/courses/enrollments/user/${userId}`);
  return res.data?.data ?? [];
};

export const getMyCertificates = async (userId) => {
  const res = await api.get(`/v1/courses/certificates/${userId}`);
  return res.data?.data ?? [];
};

export const getUserCourseSummary = async (userId) => {
  const res = await api.get(`/v1/courses/summary/${userId}`);
  return res.data?.data ?? null;
};

export const getCourseSlots = async (courseId) => {
  try {
    const response = await api.get(`/v1/courses/${courseId}/slots`);
    return response.data?.data ?? [];
  } catch (error) {
    throw error;
  }
};

export const selectCourseSlot = async (enrollmentId, slotId) => {
  const res = await api.post(`/v1/courses/enrollments/${enrollmentId}/slot`, { slotId });
  return res.data;
};

/** Courses that can be paid together with the one being booked, each with its open batches. */
export const getAddOnCourses = async (courseId) => {
  const res = await api.get("/v1/courses/add-ons", { params: courseId ? { courseId } : {} });
  return res.data?.data ?? [];
};

export const createCoursePaymentOrder = async (enrollmentId, { couponCode, addOnSlotId, comboId } = {}) => {
  const res = await api.post(`/v1/courses/enrollments/${enrollmentId}/payment/create`, {}, {
    params: { ...(couponCode ? { couponCode } : {}), ...(addOnSlotId ? { addOnSlotId } : {}), ...(comboId ? { comboId } : {}) },
  });
  return res.data;
};

export const verifyCoursePayment = async (data) => {
  const res = await api.post("/v1/courses/payment/verify", data);
  return res.data;
};