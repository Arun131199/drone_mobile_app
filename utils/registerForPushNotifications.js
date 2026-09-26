import * as Device from "expo-device";
import Constants from "expo-constants";
import { Platform } from "react-native";

export const registerForPushNotificationsAsync = async () => {
  if (Platform.OS === "web") return null;

  if (Constants.appOwnership === "expo") {
    throw new Error(
      "Push notifications need an installed APK or development build. Use that instead of Expo Go."
    );
  }

  if (!Device.isDevice) {
    throw new Error("Please test notifications on a physical phone.");
  }

  const Notifications = require("expo-notifications");

  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("default", {
      name: "Order and booking updates",
      importance: Notifications.AndroidImportance.MAX,
      sound: "default",
      vibrationPattern: [0, 250, 250, 250],
      lightColor: "#eab308",
    });
  }

  let { status } = await Notifications.getPermissionsAsync();

  if (status !== "granted") {
    ({ status } = await Notifications.requestPermissionsAsync());
  }

  if (status !== "granted") return null;

  const projectId =
    Constants.expoConfig?.extra?.eas?.projectId ??
    Constants.easConfig?.projectId;

  if (!projectId) {
    throw new Error("EAS project ID is missing.");
  }

  const response = await Notifications.getExpoPushTokenAsync({
    projectId,
  });

  return response.data;
};