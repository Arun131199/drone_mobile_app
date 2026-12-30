import * as LocalAuthentication from "expo-local-authentication";

export const checkBiometricSupport = async () => {
  const hasHardware = await LocalAuthentication.hasHardwareAsync();
  const isEnrolled = await LocalAuthentication.isEnrolledAsync();
  return hasHardware && isEnrolled;
};

/** True when the phone has a fingerprint, a face or at least a PIN / pattern. */
export const phoneHasScreenLock = async () =>
  (await LocalAuthentication.getEnrolledLevelAsync()) !== LocalAuthentication.SecurityLevel.NONE;

export const authenticateWithBiometrics = async () => {
  try {
    const result = await LocalAuthentication.authenticateAsync({
      promptMessage: "Unlock Vayuratha",
      cancelLabel: "Cancel",
      disableDeviceFallback: false, // PIN/Pattern fallback allowed if biometric fails
    });
    return result.success;
    } catch {
    return false;
  }
};
