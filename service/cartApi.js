
import api from "./api";

const unwrapResponse = (response) => {
  const result = response?.data;

  if (!result?.success) {
    throw new Error(result?.message || "Cart request failed");
  }

  return result.data;
};

export const getCartApi = async (userId) => {
  const response = await api.get(`/v1/cart/${userId}`);
  return unwrapResponse(response);
};


export const addCartItemApi = async (userId,itemId,itemType = "PRODUCTS",quantity = 1) => {
  if (!Number.isInteger(quantity) || quantity < 1) {
    throw new Error("Quantity must be at least 1");
  }
  const cart = await getCartApi(userId);
  const existingItem = cart?.items?.find((item) =>Number(item.itemId) === Number(itemId) &&item.itemType === itemType);
  let result;
  if (existingItem) {
    const newQuantity = existingItem.quantity + quantity;
    const response = await api.put(`/v1/cart/quantity/${userId}/${itemType}/${itemId}/${newQuantity}`);
    result = unwrapResponse(response);
  } else {
    const response = await api.post(`/v1/cart/add/${userId}/${itemType}/${itemId}`);
    result = unwrapResponse(response);
    if (quantity > 1) {
      const quantityResponse = await api.put(`/v1/cart/quantity/${userId}/${itemType}/${itemId}/${quantity}`);
      result = unwrapResponse(quantityResponse);
    }
  }
  return result;
};

export const updateCartQuantityApi = async (userId,itemId,itemType,quantity) => {
  const response = await api.put(`/v1/cart/quantity/${userId}/${itemType}/${itemId}/${quantity}`);
  return unwrapResponse(response);
};

export const removeCartItemApi = async ( userId,itemId,itemType) => {
  const response = await api.delete(`/v1/cart/remove/${userId}/${itemType}/${itemId}`); 
  return unwrapResponse(response);
};

export const clearCartApi = async (userId) => {
  const response = await api.delete(`/v1/cart/clear/${userId}`);
  return unwrapResponse(response);
};
