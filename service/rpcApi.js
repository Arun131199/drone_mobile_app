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

  // A paper that is not chosen again is taken from the earlier application "savedFrom"
  for (const field of ["tenthMarksheet", "aadhaarCard", "passport"]) {
    const file = data[field];
    if (file?.uri) formData.append(field, { uri: file.uri, name: file.name, type: file.type || "application/pdf" });
  }
  if (data.savedFrom) formData.append("savedFrom", data.savedFrom);

  const response = await api.post(
    "/v1/rpce-enroll/enroll",
    formData,
    { timeout: UPLOAD_TIMEOUT_MS }
  );

  return response.data;
};

/** option: "FULL", "INITIAL" (when the RPTO allows it) or "BALANCE" (after an initial payment). */
export const createRpcPaymentOrder = async (enrollmentId, option = "FULL", couponCode = null, addOnSlotId = null, comboId = null, courseId = null) => {
  const params = { option, ...(couponCode ? { couponCode } : {}), ...(addOnSlotId ? { addOnSlotId } : {}), ...(comboId ? { comboId } : {}), ...(courseId ? { courseId } : {}) };
  const response = await api.post(`/v1/rpce-enroll/${enrollmentId}/payment/create`, null, { params });
  return response.data;
};

export const verifyRpcPayment = async (data) => {
  const response = await api.post("/v1/rpce-enroll/payment/verify",data);
  return response.data;
};

export const getRpcSlots = async (rptoId) => {
  const response = await api.get("/v1/rpce-enroll/slots", { params: rptoId ? { rptoId } : {} });
  return response.data;
};

/** Training centres with their fee and next batch date. Distances are worked out on the phone. */
export const getRptos = async () => {
  const response = await api.get("/v1/rpce-enroll/rptos");
  return response.data?.data ?? [];
};

/** The logged-in customer's paid RPC bookings, with any balance still to pay. */
export const getMyRpcBookings = async () => {
  const response = await api.get("/v1/rpce-enroll/my");
  return response.data?.data ?? [];
};

/** Each student's papers once, the newest of every kind: [{ from, studentName, documents: [{ type, label, enrollmentId }] }] */
export const getMyDocuments = async () => {
  const response = await api.get("/v1/rpce-enroll/my/documents");
  return response.data?.data ?? [];
};

/** One of those files, as a Blob. */
export const openMyDocument = async (enrollmentId, type) => {
  const response = await api.get(`/v1/rpce-enroll/my/documents/${enrollmentId}/${type}`, { responseType: "blob" });
  return response.data;
};

export const selectRpcSlot = async (enrollmentId,slotId) => {
  const response = await api.post(`/v1/rpce-enroll/${enrollmentId}/slot`,{slotId,});
  return response.data;
};