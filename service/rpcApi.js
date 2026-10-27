import api from "./api";

const UPLOAD_TIMEOUT_MS = 180000; // 3 minutes

export const submitRpcEnrollment = async (data) => {
  const formData = new FormData();

  formData.append("username", data.username);
  formData.append("email", data.email);
  formData.append("mobile", data.mobile);
  formData.append("address", data.address);
  formData.append("city", data.city);
  formData.append("state", data.state);
  formData.append("postalCode", data.postalCode);
  formData.append("age", String(data.age));
  formData.append("gender", data.gender);
  formData.append("country", data.country || "India");

  formData.append("tenthMarksheet", {
    uri: data.tenthMarksheet.uri,
    name: data.tenthMarksheet.name,
    type: data.tenthMarksheet.type || "application/pdf",
  });

  formData.append("aadhaarCard", {
    uri: data.aadhaarCard.uri,
    name: data.aadhaarCard.name,
    type: data.aadhaarCard.type || "application/pdf",
  });

  formData.append("passport", {
    uri: data.passport.uri,
    name: data.passport.name,
    type: data.passport.type || "application/pdf",
  });

  const response = await api.post(
    "/v1/rpce-enroll/enroll",
    formData,
    { timeout: UPLOAD_TIMEOUT_MS }
  );

  return response.data;
};

export const createRpcPaymentOrder = async (enrollmentId) => {
  const response = await api.post(`/v1/rpce-enroll/${enrollmentId}/payment/create`);
  return response.data;
};

export const verifyRpcPayment = async (data) => {
  const response = await api.post("/v1/rpce-enroll/payment/verify",data);
  return response.data;
};

export const getRpcSlots = async () => {
  const response = await api.get("/v1/rpce-enroll/slots");
  return response.data;
};

export const selectRpcSlot = async (enrollmentId,slotId) => {
  const response = await api.post(`/v1/rpce-enroll/${enrollmentId}/slot`,{slotId,});
  return response.data;
};