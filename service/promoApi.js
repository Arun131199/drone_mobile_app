import api from "./api";

/** Every running ad for the pilot tracking page. */
export const getTripPromos = async () => {
  const res = await api.get("/v1/app-promos/trip");
  return res.data?.data ?? [];
};

/** kind: "seen" | "tap" */
export const countPromo = (id, kind) => api.post(`/v1/app-promos/${id}/${kind}`);
