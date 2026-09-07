import api from "./api";

export const getAllCourses = async (userId) => {
  const res = await api.get("/v1/courses", { params: userId ? { userId } : {} });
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