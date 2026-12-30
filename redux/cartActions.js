import { errorText } from "../utils/errorText";
import { Alert } from "react-native";
import {
  addCartItemApi,
  getCartApi,
  removeCartItemApi,
  updateCartQuantityApi,
} from "../service/cartApi";
import { getProductById } from "../service/productApi";
import { fetchCart, setLocalQuantity } from "./cartSlice";
import { showLoginDialog } from "../components/AppDialog";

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
  Alert.alert("Cart", errorText(error, fallback));
};

export const addToCart = (item) => async (dispatch, getState) => {
  const userId = getUserId(getState);

  if (!userId) {
    showLoginDialog("Log in to add items to your cart.");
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

// Quantities still being saved, by product id: { target, saved }
const pendingQuantities = new Map();

/**
 * Sets how many of a product are in the cart (0 removes it). The screen changes at once and the
 * saves go one after another, so quick taps on + and - always end on the last number shown.
 */
export const setProductQuantity = (product, quantity) => async (dispatch, getState) => {
  const userId = getUserId(getState);
  if (!userId) return;

  const type = toApiItemType("product");
  const { id } = product;
  const current = getState().cart.items.find(
    (i) => i.type === type && Number(i.id) === Number(id)
  );
  const target = Math.max(0, quantity);

  dispatch(setLocalQuantity({
    item: { id, type, name: product.name, price: product.price, images: product.images || [], image: product.images?.[0] },
    quantity: target,
  }));

  const running = pendingQuantities.get(id);
  if (running) {
    running.target = target;
    return;
  }

  const job = { target, saved: current?.quantity ?? 0 };
  pendingQuantities.set(id, job);
  try {
    while (job.saved !== job.target) {
      const next = job.target;
      if (next === 0) await removeCartItemApi(userId, id, type);
      else if (job.saved === 0) await addCartItemApi(userId, id, type, next);
      else await updateCartQuantityApi(userId, id, type, next);
      job.saved = next;
    }
  } catch (error) {
    showError(error, "Unable to update your cart.");
  } finally {
    pendingQuantities.delete(id);
    // Load the real cart once nothing is left to save, so it can't replace a newer number
    if (pendingQuantities.size === 0 && getUserId(getState) === userId) {
      await dispatch(fetchCart(userId));
    }
  }
};

/**
 * Buy Now: makes sure the product is in the cart with at least this many. A product already in
 * the cart keeps its number when that is enough, so pressing Buy Now twice doesn't double it.
 */
export const ensureInCart = (product, quantity = 1) => async (dispatch, getState) => {
  if (!getUserId(getState) || product?.id == null) return;
  const type = toApiItemType("product");
  const current = getState().cart.items.find(
    (i) => i.type === type && Number(i.id) === Number(product.id)
  );
  const want = Math.max(1, Number(quantity) || 1);
  if ((current?.quantity ?? 0) >= want) return;
  await dispatch(setProductQuantity(product, want));
};

/**
 * Buy again: puts the products of an old order in the cart at today's price, as many as are in stock.
 * Returns { added, missing, fewer }: how many products are in the cart now, and the names that could not
 * be added or only partly.
 */
export const buyAgain = (orderItems) => async (dispatch, getState) => {
  const userId = getUserId(getState);
  const wanted = new Map();
  for (const { productId, productName, quantity } of orderItems) {
    if (productId == null) continue;
    const same = wanted.get(productId);
    wanted.set(productId, { name: productName, quantity: (same?.quantity ?? 0) + (Number(quantity) || 1) });
  }

  // Read everything first: without internet nothing is added
  const [cart, products] = await Promise.all([
    getCartApi(userId),
    Promise.all([...wanted.keys()].map((id) =>
      getProductById(id).catch((error) => {
        if (error?.response?.status === 404) return null;
        throw error;
      })
    )),
  ]);

  const type = toApiItemType("product");
  const result = { added: 0, missing: [], fewer: [] };
  try {
    for (const [index, [id, want]] of [...wanted].entries()) {
      const product = products[index];
      const stock = product && product.active !== false ? Number(product.stock) || 0 : 0;
      if (stock <= 0) {
        result.missing.push(product?.productName || want.name);
        continue;
      }
      const target = Math.min(want.quantity, stock);
      const inCart = cart?.items?.find((i) => i.itemType === type && Number(i.itemId) === Number(id));
      if (!inCart) await addCartItemApi(userId, id, type, target);
      else if (inCart.quantity < target) await updateCartQuantityApi(userId, id, type, target);
      if (target < want.quantity) result.fewer.push(product.productName || want.name);
      result.added += 1;
    }
  } finally {
    await dispatch(fetchCart(userId));
  }
  return result;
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