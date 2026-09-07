import api from "./api";

export const getUserAddresses = async (userId) => {
  const res = await api.get(`/v1/users/${userId}/address`);
  return res.data?.data ?? [];
};

export const getAddressById = async (userId, addressId) => {
  const res = await api.get(`/v1/users/${userId}/address/${addressId}`);
  return res.data?.data ?? null;
};

export const getDefaultAddress = async (userId) => {
  const res = await api.get(`/v1/users/${userId}/address/default`);
  return res.data?.data ?? null;
};

export const addUserAddress = async (userId, address) => {
  const res = await api.post(`/v1/users/${userId}/address`, address);
  return res.data;
};

export const updateUserAddress = async (userId, addressId, address) => {
  const res = await api.put(`/v1/users/${userId}/address/${addressId}`, address);
  return res.data;
};

export const setDefaultAddress = async (userId, addressId) => {
  const res = await api.patch(`/v1/users/${userId}/address/${addressId}/default`);
  return res.data;
};

export const deleteUserAddress = async (userId, addressId) => {
  const res = await api.delete(`/v1/users/${userId}/address/${addressId}`);
  return res.data;
};