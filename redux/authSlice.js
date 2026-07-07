import { createSlice } from "@reduxjs/toolkit";
import AsyncStorage from "@react-native-async-storage/async-storage";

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

export const persistAuth = async (authState) => {
    try {
        await AsyncStorage.setItem("authState", JSON.stringify(authState));
    } catch (error) {
        console.log("Failed to persist auth state", error);
    }
};

export const restoreAuth = async () => {
    try {
        const storedAuth = await AsyncStorage.getItem("authState");
        return storedAuth ? JSON.parse(storedAuth) : null;
    } catch (error) {
        console.log("Failed to restore auth state", error);
        return null;
    }
};
