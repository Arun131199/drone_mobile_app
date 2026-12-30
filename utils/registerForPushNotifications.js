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

    // Sounds of a channel can't be changed once it exists on a phone: for a new sound, use a new id
    // here and in ExpoPushServiceImpl on the server.
    await Notifications.setNotificationChannelAsync("vone_booking_v1", {
      name: "Orders & Bookings",
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: "#eab308",
      sound: "v_one_female.wav",
    });
    await Notifications.setNotificationChannelAsync("vone_general_v1", {
      name: "Offers & Reminders",
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: "#eab308",
      sound: "vone_ting.wav",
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