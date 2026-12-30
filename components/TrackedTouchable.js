import React from "react";
import {
  Pressable,
  RefreshControl,
  Modal,
  TouchableOpacity,
  TouchableWithoutFeedback,
} from "react-native";
import { Analytics } from "../service/analytics";
import ThemedSwitch from "./ThemedSwitch";

export const trackAction = (actionName, callback, trackParams) => (...args) => {
  Analytics.logButton(actionName, trackParams);
  return callback?.(...args);
};

const createTrackedControl = (Component, callbackName, actionType) =>
  React.forwardRef(({ trackName, trackParams, ...props }, ref) => {
    const callback = props[callbackName];
    const handleAction = (value) => {
      const buttonName = trackName || props.testID || "unlabeled_action";
      return trackAction(buttonName, callback, {
        action_type: actionType,
        ...(actionType === "switch_toggle" ? { value: Boolean(value) } : {}),
        ...(trackParams || {}),
      })(value);
    };

    return (
      <Component
        {...props}
        ref={ref}
        {...(callback ? { [callbackName]: handleAction } : {})}
      />
    );
  });

export const TrackedTouchableOpacity = createTrackedControl(
  TouchableOpacity,
  "onPress",
  "tap"
);
export const TrackedPressable = createTrackedControl(Pressable, "onPress", "tap");
export const TrackedTouchableWithoutFeedback = createTrackedControl(
  TouchableWithoutFeedback,
  "onPress",
  "tap"
);
export const TrackedSwitch = createTrackedControl(
  ThemedSwitch,
  "onValueChange",
  "switch_toggle"
);
export const TrackedRefreshControl = createTrackedControl(
  RefreshControl,
  "onRefresh",
  "refresh"
);
export const TrackedModal = createTrackedControl(
  Modal,
  "onRequestClose",
  "modal_dismiss"
);

export default TrackedTouchableOpacity;
