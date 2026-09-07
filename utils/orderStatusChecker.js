import AsyncStorage from "@react-native-async-storage/async-storage";
import { getUserOrders } from "../service/productApi";

const STORAGE_KEY = "lastKnownOrderStatuses";

export const checkForOrderUpdates = async (userId) => {
  if (!userId) return [];

  try {
    const orders = await getUserOrders(userId);
    const stored = await AsyncStorage.getItem(STORAGE_KEY);
    const lastKnown = stored ? JSON.parse(stored) : {};

    const updates = [];
    const newKnown = { ...lastKnown };

    orders.forEach((order) => {
      const previousStatus = lastKnown[order.orderId];
      if (previousStatus && previousStatus !== order.orderStatus) {
        updates.push({
          orderId: order.orderId,
          oldStatus: previousStatus,
          newStatus: order.orderStatus,
        });
      }
      newKnown[order.orderId] = order.orderStatus;
    });

    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(newKnown));
    return updates;
  } catch (error) {
    console.log("Failed to check order updates", error);
    return [];
  }
};