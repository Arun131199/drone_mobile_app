import api from "./api";

export const createRazorpayOrder = async (
  amount,
  customerInfo = {},
  paymentType = "PRODUCT",
  referenceId = null
) => {
  try {
  

    const response = await api.post("/v1/payment/create-order", {
      amount: Number(amount),
      paymentType,
      referenceId,
    });
    const body = response.data;

    if (!body?.success) {
      throw new Error(body?.message || "Payment order creation failed");
    }

    return {
      ...body,
      ...(body.data || {}),
    };
  } catch (error) {
    throw error;
  }
};

export const verifyRazorpayPayment = async (
  paymentData,
  paymentType = "PRODUCT",
  referenceId = null
) => {
  try {
    const response = await api.post("/v1/payment/verify", {
      razorpayOrderId: paymentData?.razorpay_order_id,
      razorpayPaymentId: paymentData?.razorpay_payment_id,
      razorpaySignature: paymentData?.razorpay_signature,
      paymentType,
      referenceId,
    });

    const body = response.data;

    if (!body?.success) {
      throw new Error(body?.message || "Payment verification failed");
    }

    return {
      ...body,
      ...(body.data || {}),
    };
  } catch (error) {
    throw error;
  }
};