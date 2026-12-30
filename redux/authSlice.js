import { createSlice } from "@reduxjs/toolkit";
import { loadAuth, saveAuth } from "../utils/authStorage";

const initialState = {
    user: null,
    isLoggedIn: false,
};

const authSlice = createSlice({
    name: "auth",
    initialState,
    reducers: {
        loginSuccess: (state, action) => {
            state.user = action.payload;
            state.isLoggedIn = true;
        },
        logout: (state) => {
            state.user = null;
            state.isLoggedIn = false;
        },
        updateProfile: (state, action) => {
            state.user = {
                ...state.user,
                ...action.payload,
            };
        },
        deleteAccount:(state)=>{
            state.user=null;
            state.isLoggedIn=false
        }
    },
});

export const { loginSuccess, logout, updateProfile,deleteAccount } = authSlice.actions;
export default authSlice.reducer;

export const persistAuth = saveAuth;
export const restoreAuth = loadAuth;
