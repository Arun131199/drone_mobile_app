import { createSlice } from "@reduxjs/toolkit";

const initialState = {
    items: [],
};

const wishlistSlice = createSlice({
    name: "wishlist",
    initialState,
    reducers: {
                toggleWishlistItem: (state, action) => {
            const existingItem = state.items.find(
                (item) => item.id === action.payload.id && item.type === action.payload.type
            );

            if (existingItem) {
                state.items = state.items.filter(
                    (item) => !(item.id === action.payload.id && item.type === action.payload.type)
                );
            } else {
                state.items.push(action.payload);
            }
        },
        removeWishlistItem: (state, action) => {
            state.items = state.items.filter(
                (item) => !(item.id === action.payload.id && item.type === action.payload.type)
            );
        },
        clearWishlist: (state) => {
            state.items = [];
        },
    },
});

export const { toggleWishlistItem, removeWishlistItem, clearWishlist } = wishlistSlice.actions;
export default wishlistSlice.reducer;
