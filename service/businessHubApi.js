import api from "./api";

const unwrapResponse = (response, fallbackMessage = "Business enquiry failed") => {
    const result = response?.data;
    if (!result?.success) {
        throw new Error(result?.message || fallbackMessage);
    }
    return result.data;
};

export const createBusinessEnquiryApi = async ({
    serviceType,
    organisation,
    requirement,
}) => {
    const response = await api.post("/business-enquiries", {
        serviceType,
        organisation: organisation.trim(),
        requirement: requirement.trim(),
    });
    return unwrapResponse(response, "Failed to send enquiry");
};