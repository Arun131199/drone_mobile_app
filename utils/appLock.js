import AsyncStorage from "@react-native-async-storage/async-storage";
import { DeviceEventEmitter } from "react-native";

const KEY = "appLockEnabled";
const CHANGED = "appLockChanged";

export const isAppLockOn = async () => (await AsyncStorage.getItem(KEY)) === "true";

/** Saves the setting and tells the running app, so it works without a restart. */
export const setAppLockOn = async (isOn) => {
    await AsyncStorage.setItem(KEY, JSON.stringify(isOn));
    DeviceEventEmitter.emit(CHANGED, isOn);
};

export const onAppLockChange = (listener) => DeviceEventEmitter.addListener(CHANGED, listener);
