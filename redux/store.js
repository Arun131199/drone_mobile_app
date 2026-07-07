import { configureStore } from "@reduxjs/toolkit";
import bookingReducer from "./bookingSlice";
import authReducer from "./authSlice";
import wishlistReducer from "./wishlistSlice";
import cartReducer from "./cartSlice";
import addressReducer from "./addressSlice"
import courseReducer from "./courseSlice"

export const store = configureStore({
    reducer: {
        booking: bookingReducer,
        auth: authReducer,
        wishlist: wishlistReducer,
        cart: cartReducer,
        address:addressReducer,
        course:courseReducer
    }
});