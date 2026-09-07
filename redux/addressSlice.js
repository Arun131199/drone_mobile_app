import { createSlice } from "@reduxjs/toolkit"

const initialState = {
    addressItem: []
}

const addressSlice = createSlice({
    name: "address",
    initialState,
    reducers: {
        setAddresses: (state, action) => {
            state.addressItem = action.payload || [];
        },
        addAddress: (state, action) => {
            state.addressItem.push(action.payload)
        },
        updateAddress: (state, action) => {
            const index = state.addressItem.findIndex((item) => item.id === action.payload.id);
            if (index !== -1) {
                state.addressItem[index] = { ...state.addressItem[index], ...action.payload };
            }
        },
        removeAddress: (state, action) => {
            state.addressItem = state.addressItem.filter((item) => item.id !== action.payload.id);
        },
        clearAddress: (state) => {
            state.addressItem = []
        }
    }
})

export const { setAddresses, addAddress, updateAddress, removeAddress, clearAddress } = addressSlice.actions;
export default addressSlice.reducer;