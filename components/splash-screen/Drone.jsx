import React, { useEffect } from "react";
import { Image, StyleSheet } from "react-native";
import Animated, {
    useAnimatedStyle,
    useSharedValue,
    withRepeat,
    withTiming,
    Easing,
} from "react-native-reanimated";
import drone_shadow from "../../assets/splash_screen/drone_shadow.png";
import drone from "../../assets/splash_screen/drone.png"

export default function Drone() {
    const translateX = useSharedValue(-400);
    const translateY = useSharedValue(0);

    const shadowScale = useSharedValue(1);
    const shadowOpacity = useSharedValue(0.25);

    useEffect(() => {
        translateX.value = withTiming(0, {
            duration: 3500,
            easing: Easing.out(Easing.exp),
        });

        translateY.value = withRepeat(
            withTiming(-10, {
                duration: 1800,
                easing: Easing.inOut(Easing.ease),
            }),
            -1,
            true
        );

        shadowScale.value = withRepeat(
            withTiming(0.9, {
                duration: 1800,
            }),
            -1,
            true
        );

        shadowOpacity.value = withRepeat(
            withTiming(0.15, {
                duration: 1800,
            }),
            -1,
            true
        );
    }, []);

    const droneStyle = useAnimatedStyle(() => ({
        transform: [
            { translateX: translateX.value },
            { translateY: translateY.value },
        ],
    }));

    const shadowStyle = useAnimatedStyle(() => ({
        transform: [
            { scale: shadowScale.value },
            { translateX: translateX.value },
        ],
        opacity: shadowOpacity.value,
    }));

    return (
        <>
            <Animated.Image
                source={drone_shadow}
                style={[styles.shadow, shadowStyle]}
                resizeMode="contain"
            />

            <Animated.Image
                source={drone}
                style={[styles.drone, droneStyle]}
                resizeMode="contain"
            />
        </>
    );
}

const styles = StyleSheet.create({
    drone: {
        position: "absolute",
        top: 160,
        alignSelf: "center",
        width: 300,
        height: 220,
    },

    shadow: {
        position: "absolute",
        top: 390,
        alignSelf: "center",
        width: 220,
        height: 70,
    },
});