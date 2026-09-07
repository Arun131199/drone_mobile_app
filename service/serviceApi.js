import api from "./api";

export const getAllServices = async () => {
  const res = await api.get("/v1/services");
  return res.data?.data ?? [];
};

export const getServiceById = async (id) => {
  const res = await api.get(`/v1/services/${id}`);
  return res.data?.data ?? null;
};