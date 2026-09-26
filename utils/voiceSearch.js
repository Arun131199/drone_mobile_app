import Constants from "expo-constants";

export const requestSpeechPermissions = async () => {
  if (Constants.appOwnership === "expo") {
    return false;
  }
  const { ExpoSpeechRecognitionModule } = require("expo-speech-recognition");
  const result = await ExpoSpeechRecognitionModule.requestPermissionsAsync();
  return result.granted;
};

export const startListening = () => {
  if (Constants.appOwnership === "expo") return;
  const { ExpoSpeechRecognitionModule } = require("expo-speech-recognition");
  ExpoSpeechRecognitionModule.start({
    lang: "en-IN",
    interimResults: true,
    continuous: false,
    requiresOnDeviceRecognition: false,
  });
};

export const stopListening = () => {
  if (Constants.appOwnership === "expo") return;
  const { ExpoSpeechRecognitionModule } = require("expo-speech-recognition");
  ExpoSpeechRecognitionModule.stop();
};
