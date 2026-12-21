import api from "./api"; 

export const getProductCategories = async () => {
    const res = await api.get("/v1/product-categories");
    return res.data?.data ?? [];
};