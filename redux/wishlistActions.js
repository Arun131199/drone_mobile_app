import { errorText } from "../utils/errorText";
import { Alert } from "react-native";
import { toggleWishListApi } from "../service/wishlistApi";
import { getItemId, toApiItemType } from "./cartActions";
import { fetchWishlist } from "./wishlistSlice";
import { createAsyncThunk } from "@reduxjs/toolkit";

export const toggleWishlistItem = createAsyncThunk(
    "wishlist/toggleWishlistItem",
    async (
        { userId, itemId, itemType },
        { dispatch, rejectWithValue }
    ) => {
        try {
            if (!userId || !itemId || !itemType) {
                throw new Error(
                    `Invalid wishlist params: userId=${userId}, itemId=${itemId}, itemType=${itemType}`
                );
            }

            await toggleWishListApi(userId, itemType, itemId);

            return await dispatch(fetchWishlist(userId)).unwrap();
        } catch (error) {
            console.error("Wishlist toggle failed:", error);
            return rejectWithValue(
                errorText(error)
            );
        }
    }
);