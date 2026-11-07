import React from "react";
import { TouchableOpacity } from "react-native";
import { Analytics } from "../service/analytics";

export default function TrackedTouchable({
  trackName,
  trackParams,
  onPress,
  children,
  ...rest
}) {
  const handlePress = (event) => {
    if (trackName) {
      Analytics.logButton(trackName, trackParams);
    }
    if (onPress) {
      onPress(event);
    }
  };

  return (
    <TouchableOpacity {...rest} onPress={handlePress}>
      {children}
    </TouchableOpacity>
  );
}