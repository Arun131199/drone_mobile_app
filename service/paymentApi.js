import axios from "axios";

const PAYMENT_BASE_URL = " https://vayuratha-razorpay-api-856495932297.asia-south1.run.app/api/payment";

export const createRazorpayOrder = async (amount, customerInfo) => {
  const res = await axios.post(`${PAYMENT_BASE_URL}/create-order`, {
    amount,
    name: customerInfo?.name || "Customer",
    email: customerInfo?.email || "customer@example.com",
    phone: customerInfo?.phone,
    course_name: "Product Order",
    education: "N/A",
    address: customerInfo?.address || "N/A",
    testMode: "Online",
    bookingType: "product_order",
  });
  return res.data;
};
export const verifyRazorpayPayment = async (paymentData) => {
  const res = await axios.post(`${PAYMENT_BASE_URL}/verify`, paymentData);
  return res.data;
};