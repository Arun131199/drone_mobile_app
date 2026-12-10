import api from "./api";

const unwrapResponse = (response, fallbackMessage = "Repair request failed") => {
    const result = response?.data;
    if (!result?.success) {
        throw new Error(result?.message || fallbackMessage);
    }
    return result.data;
};

export const createRepairRequestApi = async ({
    droneModel,
    problemType,
    description,
    serviceMethod,
}) => {
    const response = await api.post("/repairs", {
        droneModel,
        problemType,
        description: description?.trim() || null,
        serviceMethod,
    });
    return unwrapResponse(response, "Failed to submit repair request");
};

export const getMyRepairRequestsApi = async () => {
    const response = await api.get("/repairs/my");
    return unwrapResponse(response, "Failed to load repair requests");
};