import api from "./api";

export const globalSearch = async (query) => {
  const res = await api.get("/v1/search", { params: { query } });
  return res.data?.data ?? [];
};

export const getServiceById = async (id) => {
  const res = await api.get(`/v1/services/${id}`);
  return res.data?.data ?? null;
};