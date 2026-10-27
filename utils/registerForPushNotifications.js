import * as Device from "expo-device";
import Constants from "expo-constants";
import { Platform } from "react-native";
import { getNotifications } from "./notificationsSafe";

export const registerForPushNotificationsAsync = async () => {
  if (Platform.OS === "web") return null;

  const Notifications = getNotifications();

  if (!Notifications) {
    throw new Error(
      "Push notifications need an installed APK or development build."
    );
  }

  if (!Device.isDevice) {
    throw new Error("Please test notifications on a physical phone.");
  }

  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("default", {
      name: "App Notifications",
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: "#eab308",
    });
  }

  let { status } = await Notifications.getPermissionsAsync();

  if (status !== "granted") {
    ({ status } = await Notifications.requestPermissionsAsync());
  }

  if (status !== "granted") {
    return null;
  }

  const projectId =
    Constants.expoConfig?.extra?.eas?.projectId ??
    Constants.easConfig?.projectId;

  if (!projectId) {
    throw new Error("EAS project ID is missing.");
  }

  const response = await Notifications.getExpoPushTokenAsync({ projectId });

  return response.data;
};