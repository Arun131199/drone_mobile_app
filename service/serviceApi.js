import api from "./api";

export const getAllServices = async () => {
  const res = await api.get("/v1/services");
  return res.data?.data ?? [];
};

export const getServiceById = async (id) => {
  const res = await api.get(`/v1/services/${id}`);
  return res.data?.data ?? null;
};

export const getServicePackages = async (serviceId, includeInactive = false) => {
  const res = await api.get(`/v1/services/${serviceId}/packages`, {
    params: { includeInactive },
  });
  return res.data?.data ?? [];
};

export const getServiceCategories = async () => {
  const res = await api.get("/v1/service-categories");
  return res.data?.data ?? [];
};

export const getServicesByCategory = async (categoryId) => {
  const res = await api.get(`/v1/service-categories/${categoryId}/services`);
  return res.data?.data ?? [];
};