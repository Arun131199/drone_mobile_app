import { errorText } from "../utils/errorText";
import api from "./api";

export const getErrorMessage = (
  error,
  fallback = "Something went wrong. Please try again."
) => {
  if (!error?.response) {
    return "Please check your internet connection and try again.";
  }
  return errorText(error, fallback);
};

const unwrap = (response) => response?.data?.data;

export const getDefaultTest = async () => {
  const response = await api.get("/mobile/tests/default");
  return unwrap(response);
};

export const initiateTestPayment = async (testId) => {
  const response = await api.post(`/mobile/tests/${testId}/payments`);
  return unwrap(response);
};

export const confirmTestPayment = async (paymentId, razorpayData) => {
  const response = await api.post(
    `/mobile/tests/payments/${paymentId}/confirm`,
    {
      orderId: razorpayData?.razorpay_order_id,
      gatewayPaymentId: razorpayData?.razorpay_payment_id,
      signature: razorpayData?.razorpay_signature,
    }
  );
  return unwrap(response);
};

export const startTestAttempt = async (testId) => {
  const response = await api.post(`/mobile/tests/${testId}/attempts`);
  // Server clock vs phone clock difference, so the timer is not affected by a wrong device time
  const serverTime = Date.parse(response.headers?.date ?? "");
  const serverOffsetMs = Number.isNaN(serverTime) ? 0 : serverTime - Date.now();
  return {
    ...unwrap(response),
    serverOffsetMs,
  };
};

export const submitTestAttempt = async (attemptId, answers) => {
  const response = await api.post(`/mobile/tests/attempts/${attemptId}/submit`, {
    answers,
  });
  return unwrap(response);
};

export const getTestResult = async (attemptId) => {
  const response = await api.get(`/mobile/tests/attempts/${attemptId}/result`);
  return unwrap(response);
};

export const getMyCoupons = async () => {
  const response = await api.get("/mobile/coupons/my");
  return unwrap(response) ?? [];
};

export const formatPrice = (price) => {
  const value = Number(price);
  if (Number.isNaN(value)) return "";
  return `₹${Number.isInteger(value) ? value : value.toFixed(2)}`;
};