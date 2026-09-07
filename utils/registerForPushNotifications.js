import * as Device from "expo-device";
import Constants from "expo-constants";
import { Platform } from "react-native";

export const registerForPushNotificationsAsync = async () => {
  if (Constants.appOwnership === "expo") {
    console.log("Expo Go detected — push notifications skipped");
    return null;
  }

  const Notifications = require("expo-notifications");

  let token = null;

  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("default", {
      name: "default",
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: "#eab308",
    });
  }

  if (!Device.isDevice) {
    console.log("Push notifications require a physical device");
    return null;
  }

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== "granted") {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== "granted") {
    console.log("Push notification permission not granted");
    return null;
  }

  try {
    const projectId = Constants.expoConfig?.extra?.eas?.projectId;
    const response = await Notifications.getExpoPushTokenAsync({ projectId });
    token = response.data;
  } catch (error) {
    console.log("Failed to get push token", error);
  }

  return token;
};