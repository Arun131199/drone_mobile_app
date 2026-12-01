import api from "./api"

export const syncEngagement =async(payload)=>{
    const response=await api.post("/v1/engagement/sync",payload);
    return response?.data;
}