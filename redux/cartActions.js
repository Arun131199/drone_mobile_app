import { Alert } from "react-native";
import {
  addCartItemApi,
  removeCartItemApi,
  updateCartQuantityApi,
} from "../service/cartApi";
import { fetchCart } from "./cartSlice";

// Item type names the backend expects. Change them here if your backend uses different names.
export const TYPE_TO_API = {
  product: "PRODUCTS",
  service: "SERVICE",
  course: "COURSES",
};

export const toApiItemType = (type) => TYPE_TO_API[type ?? "product"] ?? "PRODUCTS";

export const getItemId = (item) => item?.id ?? item?.courseId ?? item?.productId;

const getUserId = (getState) => getState().auth.user?.id ?? null;

const showError = (error, fallback) => {
  console.error(error);
  Alert.alert("Cart", error?.response?.data?.message || error?.message || fallback);
};

export const addToCart = (item) => async (dispatch, getState) => {
  const userId = getUserId(getState);

  if (!userId) {
    Alert.alert("Login required", "Please login to add items to your cart.");
    return { ok: false };
  }

  if (item?.type === "service") {
    Alert.alert(
      "Not available",
      "Services must be booked directly, not added to cart."
    );
    return { ok: false };
  }

  try {
    await addCartItemApi(
      userId,
      getItemId(item),
      toApiItemType(item.type),
      Number(item.quantity) || 1
    );
    await dispatch(fetchCart(userId));
    return { ok: true };
  } catch (error) {
    showError(error, "Unable to add this item to your cart.");
    return { ok: false };
  }
};

export const updateCartQuantity = ({ id, type, quantity }) => async (dispatch, getState) => {
  const userId = getUserId(getState);
  if (!userId) return { ok: false };

  try {
    if (quantity <= 0) {
      await removeCartItemApi(userId, id, toApiItemType(type));
    } else {
      await updateCartQuantityApi(userId, id, toApiItemType(type), quantity);
    }
    await dispatch(fetchCart(userId));
    return { ok: true };
  } catch (error) {
    showError(error, "Unable to update the quantity.");
    return { ok: false };
    
  }
};

export const removeFromCart = ({ id, type }) => async (dispatch, getState) => {
  const userId = getUserId(getState);
  if (!userId) return { ok: false };

  try {
    await removeCartItemApi(userId, id, toApiItemType(type));
    await dispatch(fetchCart(userId));
    return { ok: true };
  } catch (error) {
    showError(error, "Unable to remove this item.");
    return { ok: false };
  }
};