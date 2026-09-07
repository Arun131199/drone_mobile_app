import AsyncStorage from "@react-native-async-storage/async-storage";
import { createSlice } from "@reduxjs/toolkit";

const initialState = {
    items: [],
    totalQuantity: 0,
    totalAmount: 0,
};

const cartSlice = createSlice({
    name: "cart",
    initialState,
    reducers: {
        addToCart: (state, action) => {
            const existingItem = state.items.find((item) => item.id === action.payload.id);
            const incomingQuantity = Number(action.payload.quantity) || 1;

            if (existingItem) {
                existingItem.quantity += incomingQuantity;
            } else {
                state.items.push({ ...action.payload, quantity: incomingQuantity });
            }

            state.totalQuantity = state.items.reduce((sum, item) => sum + item.quantity, 0);
            state.totalAmount = state.items.reduce((sum, item) => sum + item.quantity * item.price, 0);
        },
        removeFromCart: (state, action) => {
            state.items = state.items.filter((item) => item.id !== action.payload);
            state.totalQuantity = state.items.reduce((sum, item) => sum + item.quantity, 0);
            state.totalAmount = state.items.reduce((sum, item) => sum + item.quantity * item.price, 0);
        },
        updateCartQuantity: (state, action) => {
            const { id, quantity } = action.payload;
            const existingItem = state.items.find((item) => item.id === id);

            if (!existingItem) return;

            if (quantity <= 0) {
                state.items = state.items.filter((item) => item.id !== id);
            } else {
                existingItem.quantity = quantity;
            }

            state.totalQuantity = state.items.reduce((sum, item) => sum + item.quantity, 0);
            state.totalAmount = state.items.reduce((sum, item) => sum + item.quantity * item.price, 0);
        },
        clearCart: (state) => {
            state.items = [];
            state.totalQuantity = 0;
            state.totalAmount = 0;
        },
        setCart: (state, action) => {
            state.items = action.payload.items || [];
            state.totalQuantity = action.payload.totalQuantity || 0;
            state.totalAmount = action.payload.totalAmount || 0;
        },
    },
});

export const persistCart = async (cartState) => {
    try {
        await AsyncStorage.setItem("cartState", JSON.stringify(cartState));
    } catch (error) {
        console.log("Failed to persist cart state", error);
    }
};

export const restoreCart = async () => {
    try {
        const storedCart = await AsyncStorage.getItem("cartState");
        return storedCart ? JSON.parse(storedCart) : null;
    } catch (error) {
        console.log("Failed to restore cart state", error);
        return null;
    }
};

export const { addToCart, removeFromCart, updateCartQuantity, clearCart, setCart } = cartSlice.actions;
export default cartSlice.reducer;
