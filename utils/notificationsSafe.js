import { Platform } from "react-native";
import { requireOptionalNativeModule } from "expo-modules-core";

let cached;

export const isPushNativeModuleAvailable = () =>
  requireOptionalNativeModule("ExpoTopicSubscriptionModule") != null;

export const getNotifications = () => {
  if (Platform.OS === "web") return null;
  if (cached !== undefined) return cached;

  if (!isPushNativeModuleAvailable()) {
    cached = null;
    return cached;
  }

  try {
    cached = require("expo-notifications");
  } catch (error) {
    console.error("expo-notifications load failed:", error);
    cached = null;
  }
  return cached;
};