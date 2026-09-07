import api from "./api";

export const submitRpcEnrollment = async (data) => {
  const res = await api.post("/v1/rpce-enroll/enroll", data);
  return res.data;
};