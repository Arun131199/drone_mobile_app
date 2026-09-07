import api from "./api";

export const getAllProducts = async (userId) => {
  const res = await api.get("/v1/products", { params: userId ? { userId } : {} });
  return res.data?.data ?? [];
};

export const getProductById = async (id, userId) => {
  const res = await api.get(`/v1/products/${id}`, { params: userId ? { userId } : {} });
  return res.data?.data ?? null;
};

export const getNewArrivals = async (userId) => {
  const res = await api.get("/v1/products/new-arrivals", { params: userId ? { userId } : {} });
  return res.data?.data ?? [];
};

export const getProductReviews = async (productId) => {
  const res = await api.get(`/v1/products/${productId}/reviews`);
  return res.data?.data ?? [];
};

export const addProductReview = async (productId, review, imageUri) => {
  const formData = new FormData();
  formData.append("data", JSON.stringify(review));

  if (imageUri) {
    const filename = imageUri.split("/").pop();
    const match = /\.(\w+)$/.exec(filename);
    const type = match ? `image/${match[1]}` : "image/jpeg";
    formData.append("image", { uri: imageUri, name: filename, type });
  }

  const res = await api.post(`/v1/products/${productId}/reviews`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return res.data;
};

export const placeOrder = async (orderPayload) => {
  const res = await api.post("/v1/products/orders", orderPayload);
  return res.data;
};

export const getUserOrders = async (userId) => {
  const res = await api.get(`/v1/products/orders/user/${userId}`);
  return res.data?.data ?? [];
};