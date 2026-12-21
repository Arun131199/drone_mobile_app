import api, { refreshSession } from "./api";
import * as FileSystem from "expo-file-system/legacy";
import * as Sharing from "expo-sharing";
import AsyncStorage from "@react-native-async-storage/async-storage"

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

/** Whether the logged-in customer may review: { canReview, reason, message, maxPhotos, maxVideos } */
export const getReviewEligibility = async (productId) => {
  const res = await api.get(`/v1/products/${productId}/reviews/eligibility`);
  return res.data?.data ?? { canReview: false };
};

/** media: [{ uri, type: "image" | "video", mimeType, fileName }] */
export const addProductReview = async (productId, review, media = []) => {
  const formData = new FormData();
  formData.append("data", JSON.stringify(review));

  media.forEach((m, i) => {
    const isVideo = m.type === "video";
    const fallbackExt = isVideo ? "mp4" : "jpg";
    const name = m.fileName || m.uri.split("/").pop() || `review_${i}.${fallbackExt}`;
    const ext = (/\.(\w+)$/.exec(name)?.[1] || fallbackExt).toLowerCase();
    const type = m.mimeType || (isVideo ? `video/${ext === "mov" ? "quicktime" : ext}` : `image/${ext === "jpg" ? "jpeg" : ext}`);
    formData.append("media", { uri: m.uri, name, type });
  });

  const res = await api.post(`/v1/products/${productId}/reviews`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
    timeout: 180000, // videos take a while on mobile data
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

export const cancelOrder = async (orderId, userId, reason) => {
  const res = await api.patch(`/v1/products/orders/${orderId}/cancel`, { userId, reason });
  return res.data;
};

export const createReplacement = async (orderId, userId, reason, imageUris) => {
  const formData = new FormData();
  formData.append("userId", userId);
  formData.append("reason", reason);

  (imageUris || []).forEach((uri, index) => {
    const filename = uri.split("/").pop();
    const match = /\.(\w+)$/.exec(filename);
    const type = match ? `image/${match[1]}` : "image/jpeg";
    formData.append("images", { uri, name: filename || `image${index}.jpg`, type });
  });

  const res = await api.post(`/v1/products/replacements/${orderId}`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return res.data;
};

export const getMyReplacements = async (userId) => {
  const res = await api.get(`/v1/products/replacements/user/${userId}`);
  return res.data?.data ?? [];
};

export const getOrderById = async (orderId) => {
  const res = await api.get(`/v1/products/orders/${orderId}`);
  return res.data;
};

export const emailInvoice = async (orderId) => {
  const res = await api.post(`/v1/products/orders/${orderId}/invoice/email`);
  return res.data;
};

export const downloadInvoice = async (orderId) => {
  const fileUri = `${FileSystem.documentDirectory}invoice_${orderId}.pdf`;

  const download = (token) => FileSystem.downloadAsync(
    `${api.defaults.baseURL}/v1/products/orders/${orderId}/invoice`,
    fileUri,
    { headers: token ? { Authorization: `Bearer ${token}` } : {} }
  );

  const storedAuth = await AsyncStorage.getItem("authState");
  let downloadResult = await download(storedAuth ? JSON.parse(storedAuth)?.user?.token : null);

  if (downloadResult.status === 401) {
    const token = await refreshSession();
    if (token) downloadResult = await download(token);
  }

  if (downloadResult.status !== 200) {
    throw new Error(`Download failed with status ${downloadResult.status}`);
  }

  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(downloadResult.uri, { mimeType: "application/pdf", dialogTitle: "Invoice" });
  }
  return downloadResult.uri;
};