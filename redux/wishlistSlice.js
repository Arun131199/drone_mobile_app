import { errorText } from "../utils/errorText";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import {
  getWishlistApi,
  toggleWishListApi,
  removeWishListApi,
  clearWishlistApi,
} from "../service/wishlistApi";

// Backend enum format (Note: Backend WishlistItemType enum singular 'PRODUCT'/'SERVICE'/'COURSE' ah irundha 'S' remove pannikonga)
const toBackendType = (type) => {
  const t = String(type || "").toLowerCase();
  if (t.includes("course")) return "COURSES";
  if (t.includes("service")) return "SERVICE";
  return "PRODUCTS";
};
const toUiType = (type) => {
  const t = String(type || "").toLowerCase();
  if (t.includes("course")) return "course";
  if (t.includes("service")) return "service";
  return "product";
};

// Selling price: the discount price when the product has one; the full price is kept to show it struck out
const sellingPrice = (item) => {
  const full = Number(item.unitPrice ?? item.price ?? 0);
  const offer = Number(item.discountPrice ?? 0);
  return offer > 0 && (!full || offer < full) ? offer : full;
};

const normalizeWishlistItem = (item) => ({
  ...item,
  id: item.itemId ?? item.id,
  type: toUiType(item.itemType ?? item.type),
  backendType: item.itemType ?? toBackendType(item.type),
  name: item.itemName ?? item.name ?? item.productName ?? item.courseName ?? item.service_name,
  price: sellingPrice(item),
  originalPrice: sellingPrice(item) < Number(item.unitPrice ?? item.price ?? 0) ? Number(item.unitPrice ?? item.price) : item.originalPrice,
  primaryImage: item.image ?? item.primaryImage ?? item.primaryImageUrl,
  primaryImageUrl: item.image ?? item.primaryImageUrl ?? item.primaryImage,
  images: item.image ? [item.image] : item.images || [],
});

export const fetchWishlist = createAsyncThunk(
  "wishlist/fetchWishlist",
  async (userId, { rejectWithValue }) => {
    try {
      const data = await getWishlistApi(userId);
      const list = Array.isArray(data) ? data : data?.items || [];
      return list.map(normalizeWishlistItem);
    } catch (error) {
      return rejectWithValue(errorText(error));
    }
  }
);

export const toggleWishlist = createAsyncThunk(
  "wishlist/toggleWishlist",
  async ({ userId, itemId, itemType }, { dispatch, rejectWithValue }) => {
    try {
      const backendType = toBackendType(itemType);
      await toggleWishListApi(userId, itemId, backendType);
      return await dispatch(fetchWishlist(userId)).unwrap();
    } catch (error) {
      return rejectWithValue(errorText(error));
    }
  }
);

export const removeWishlist = createAsyncThunk(
  "wishlist/removeWishlist",
  async ({ userId, itemId, itemType }, { dispatch, rejectWithValue }) => {
    try {
      const backendType = toBackendType(itemType);
      await removeWishListApi(userId, backendType, itemId);
      return await dispatch(fetchWishlist(userId)).unwrap();
    } catch (error) {
      return rejectWithValue(errorText(error));
    }
  }
);

export const clearUserWishlist = createAsyncThunk(
  "wishlist/clearUserWishlist",
  async (userId, { rejectWithValue }) => {
    try {
      await clearWishlistApi(userId);
      return [];
    } catch (error) {
      return rejectWithValue(errorText(error));
    }
  }
);

const wishlistSlice = createSlice({
  name: "wishlist",
  initialState: {
    items: [],
    loading: false,
    error: null,
  },
  reducers: {
    resetWishlist: (state) => {
      state.items = [];
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchWishlist.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchWishlist.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchWishlist.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(toggleWishlist.fulfilled, (state, action) => {
        state.items = action.payload;
      })
      .addCase(removeWishlist.fulfilled, (state, action) => {
        state.items = action.payload;
      })
      .addCase(clearUserWishlist.fulfilled, (state) => {
        state.items = [];
      });
  },
});

export const { resetWishlist } = wishlistSlice.actions;
export default wishlistSlice.reducer;