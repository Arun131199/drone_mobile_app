
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

import {
  getCartApi,
  addCartItemApi,
  updateCartQuantityApi,
  removeCartItemApi,
  clearCartApi,
} from "../service/cartApi";

// Normalize backend response for React Native UI
const normalizeCartItem = (item) => ({
  cartItemId: item.cartItemId,
  id: item.itemId,
  type: item.itemType,
  itemCode: item.itemCode,
  name: item.itemName,
  description: item.description,
  price: Number(item.unitPrice || 0),
  images: item.image ? [item.image] : [],
  image: item.image,
  quantity: Number(item.quantity || 1),
  subtotal: Number(item.subtotal || 0),
  addedAt: item.addedAt,
});

const normalizeCart = (data) => {
  const items = (data?.items || []).map(normalizeCartItem);

  return {
    items,
    totalQuantity: items.reduce(
      (sum, item) => sum + item.quantity,
      0
    ),
    totalAmount: Number(data?.totalAmount || 0),
    totalItems: items.length,
  };
};

// Fetch cart
export const fetchCart = createAsyncThunk(
  "cart/fetchCart",
  async (userId, { rejectWithValue }) => {
    try {
      const response = await getCartApi(userId);
      return normalizeCart(response);
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || error.message
      );
    }
  }
);

// Add product/course
export const addCartItem = createAsyncThunk(
  "cart/addCartItem",
  async (
    {
      userId,
      itemId,
      itemType = "PRODUCTS",
      quantity = 1,
    },
    { dispatch, rejectWithValue }
  ) => {
    try {
      await addCartItemApi(
        userId,
        itemId,
        itemType,
        quantity
      );

      const result = await dispatch(fetchCart(userId)).unwrap();

      return result;
    } catch (error) {
      return rejectWithValue(error.message || "Unable to add item");
    }
  }
);

// Update quantity
export const updateCartItem = createAsyncThunk(
  "cart/updateCartItem",
  async (
    { userId, itemId, itemType, quantity },
    { dispatch, rejectWithValue }
  ) => {
    try {
      await updateCartQuantityApi(
        userId,
        itemId,
        itemType,
        quantity
      );

      return await dispatch(fetchCart(userId)).unwrap();
    } catch (error) {
      return rejectWithValue(error.message || "Unable to update quantity");
    }
  }
);

// Remove item
export const removeCartItem = createAsyncThunk(
  "cart/removeCartItem",
  async (
    { userId, itemId, itemType },
    { dispatch, rejectWithValue }
  ) => {
    try {
      await removeCartItemApi(userId, itemId, itemType);

      return await dispatch(fetchCart(userId)).unwrap();
    } catch (error) {
      return rejectWithValue(error.message || "Unable to remove item");
    }
  }
);

// Clear cart
export const clearUserCart = createAsyncThunk(
  "cart/clearUserCart",
  async (userId, { rejectWithValue }) => {
    try {
      await clearCartApi(userId);

      return normalizeCart({
        items: [],
        totalAmount: 0,
      });
    } catch (error) {
      return rejectWithValue(error.message || "Unable to clear cart");
    }
  }
);

const initialState = {
  items: [],
  totalQuantity: 0,
  totalAmount: 0,
  totalItems: 0,
  loading: false,
  error: null,
};

const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    setCart: (state, action) => {
      const normalized = normalizeCart(action.payload);

      state.items = normalized.items;
      state.totalQuantity = normalized.totalQuantity;
      state.totalAmount = normalized.totalAmount;
      state.totalItems = normalized.totalItems;
    },

    resetCart: (state) => {
      state.items = [];
      state.totalQuantity = 0;
      state.totalAmount = 0;
      state.totalItems = 0;
      state.error = null;
    },
  },

  extraReducers: (builder) => {
    builder
      .addCase(fetchCart.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCart.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload.items;
        state.totalQuantity = action.payload.totalQuantity;
        state.totalAmount = action.payload.totalAmount;
        state.totalItems = action.payload.totalItems;
      })
      .addCase(fetchCart.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      .addCase(addCartItem.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(addCartItem.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload.items;
        state.totalQuantity = action.payload.totalQuantity;
        state.totalAmount = action.payload.totalAmount;
        state.totalItems = action.payload.totalItems;
      })
      .addCase(addCartItem.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      .addCase(updateCartItem.fulfilled, (state, action) => {
        state.items = action.payload.items;
        state.totalQuantity = action.payload.totalQuantity;
        state.totalAmount = action.payload.totalAmount;
        state.totalItems = action.payload.totalItems;
      })

      .addCase(removeCartItem.fulfilled, (state, action) => {
        state.items = action.payload.items;
        state.totalQuantity = action.payload.totalQuantity;
        state.totalAmount = action.payload.totalAmount;
        state.totalItems = action.payload.totalItems;
      })

      .addCase(clearUserCart.fulfilled, (state, action) => {
        state.items = action.payload.items;
        state.totalQuantity = 0;
        state.totalAmount = 0;
        state.totalItems = 0;
      });
  },
});

export const { setCart, resetCart } = cartSlice.actions;

export default cartSlice.reducer;
