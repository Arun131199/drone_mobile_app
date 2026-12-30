import React, { useEffect, useRef } from "react";
import { Animated, Pressable, StyleSheet } from "react-native";

const TRAVEL = 20;

/** The app's own on/off switch. Android's default one has a thumb bigger than its track and looks different on every phone. */
const ThemedSwitch = React.forwardRef(function ThemedSwitch(
    { value = false, onValueChange, disabled = false, trackColor, accessibilityLabel, style },
    ref
) {
    const position = useRef(new Animated.Value(value ? 1 : 0)).current;

    useEffect(() => {
        Animated.timing(position, { toValue: value ? 1 : 0, duration: 160, useNativeDriver: false }).start();
    }, [value, position]);

    return (
        <Pressable
            ref={ref}
            onPress={() => onValueChange?.(!value)}
            disabled={disabled}
            hitSlop={10}
            accessibilityRole="switch"
            accessibilityState={{ checked: Boolean(value), disabled }}
            accessibilityLabel={accessibilityLabel}
            style={[disabled && styles.disabled, style]}
        >
            <Animated.View
                style={[
                    styles.track,
                    {
                        backgroundColor: position.interpolate({
                            inputRange: [0, 1],
                            outputRange: [trackColor?.false ?? "#D1D5DB", trackColor?.true ?? "#eab308"],
                        }),
                    },
                ]}
            >
                <Animated.View
                    style={[
                        styles.thumb,
                        { transform: [{ translateX: position.interpolate({ inputRange: [0, 1], outputRange: [0, TRAVEL] }) }] },
                    ]}
                />
            </Animated.View>
        </Pressable>
    );
});

const styles = StyleSheet.create({
    track: { width: 46, height: 26, borderRadius: 13, padding: 3, justifyContent: "center" },
    thumb: {
        width: 20,
        height: 20,
        borderRadius: 10,
        backgroundColor: "#FFFFFF",
        elevation: 2,
        shadowColor: "#000",
        shadowOpacity: 0.2,
        shadowRadius: 2,
        shadowOffset: { width: 0, height: 1 },
    },
    disabled: { opacity: 0.5 },
});

export default ThemedSwitch;
