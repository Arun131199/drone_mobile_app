import { createSlice } from "@reduxjs/toolkit"
import { Alert } from "react-native";

const initialState={
    addressItem:[]
}

const addressSlice=createSlice({
    name:"address",
    initialState,
    reducers:{
        addAddress:(state,action)=>{
            const existingAddress=state.addressItem.find((item)=>item.id===action.payload.id);
            if(existingAddress){
                Alert.alert(
                    "Address Already pressent"
                )
            }else{
                state.addressItem.push(action.payload)
            }
        },
        updateAddress:(state,action)=>{
            const index = state.addressItem.findIndex((item)=>item.id===action.payload.id);
            if(index !== -1){
                state.addressItem[index] = { ...state.addressItem[index], ...action.payload };
            }
        },
        removeAddress:(state,action)=>{
            state.addressItem=state.addressItem.filter((item)=>item.id!==action.payload.id);
        },
        clearAddress:(state)=>{
            state.addressItem=[]
        }
    }
})

export const {addAddress,updateAddress,removeAddress,clearAddress}=addressSlice.actions;
export default addressSlice.reducer;