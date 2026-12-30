import api from "./api";

/** Where a coupon is used. The server checks the coupon is allowed there. */
export const COUPON_TARGET = {
  RPC: "RPC",
  COURSE: "COURSE",
  SERVICE: "SERVICE",
  PRODUCT: "PRODUCT",
};

/**
 * Checks a coupon (one added in the dashboard, or a mobile-test coupon) on this price.
 * withCourse: an RPC booking with an add-on course, where a course coupon works too.
 * Returns { code, title, originalAmount, discountAmount, finalAmount, message }.
 * The price shown is only a preview: the server works out the real price again when you pay.
 */
export const checkCoupon = async (code, target, amount, withCourse = false) => {
  const res = await api.post("/mobile/coupons/check", {
    code: String(code || "").trim(),
    target,
    amount: Number(amount) || 0,
    withCourse,
  });
  const data = res?.data?.data;
  if (!data) throw new Error(res?.data?.message || "Invalid coupon");
  return {
    ...data,
    originalAmount: Number(data.originalAmount) || 0,
    discountAmount: Number(data.discountAmount) || 0,
    finalAmount: Number(data.finalAmount) || 0,
  };
};

/** Offers for the Home banner (guests get them too). endsInSeconds is null when there is no end date. */
export const getHomeOffers = async () => {
  const res = await api.get("/mobile/coupons/home");
  return res?.data?.data ?? [];
};

/** The first-time offer for this user, or null. */
export const getWelcomeOffer = async () => {
  const res = await api.get("/mobile/coupons/welcome");
  return res?.data?.data ?? null;
};

/** The user closed or claimed the popup, so it is not shown again. */
export const markWelcomeOfferSeen = async (couponId, claimed) => {
  await api.post(`/mobile/coupons/welcome/${couponId}/seen`, null, { params: { claimed: !!claimed } });
};
