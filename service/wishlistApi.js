
import api from "./api";

const unwrapResponse = (response) => {
  const result = response?.data;
  if (!result?.success) {
    throw new Error(result?.message || "Wishlist request failed");
  }
  return result.data;
};

export const getWishlistApi = async (userId) => {
  const response = await api.get(`/v1/wishlist/${userId}`);
  return unwrapResponse(response);
};

export const toggleWishListApi = async (userId, itemId, itemType) => {
  const response = await api.post(`/v1/wishlist/toggle/${userId}/${itemType}/${itemId}`);
  return unwrapResponse(response);
};

export const removeWishListApi = async (userId, itemType, itemId) => {
  const response = await api.delete(`/v1/wishlist/remove/${userId}/${itemType}/${itemId}`);
  return unwrapResponse(response);
};

export const clearWishlistApi = async (userId) => {
  const response = await api.delete(`/v1/wishlist/clear/${userId}`);
  return unwrapResponse(response);
};
