import React, { useEffect } from "react";
import { Dimensions, Image, StyleSheet } from "react-native";
import Animated, {
    useAnimatedStyle,
    useSharedValue,
    withTiming,
    withRepeat,
    Easing,
} from "react-native-reanimated";
import drone from "../../assets/splash_screen/logo.png"

const { width } = Dimensions.get("window");

export default function LogoScreen() {
    // Drone starts outside the screen
    const translateX = useSharedValue(-350);
    const translateY = useSharedValue(0);

    useEffect(() => {
        translateX.value = withTiming(0, {
            duration: 3500,
            easing: Easing.out(Easing.exp),
        });

        // Hover forever
        translateY.value = withRepeat(
            withTiming(-10, {
                duration: 1800,
                easing: Easing.inOut(Easing.ease),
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

    return (
        <Animated.View style={[styles.container, droneStyle]}>
            <Image
                source={drone}
                style={styles.drone}
                resizeMode="contain"
            />
        </Animated.View>
    );
}

const styles = StyleSheet.create({
    container: {
        position: "absolute",
        top: 360,
        alignSelf: "center",
    },

    drone: {
        width: 300,
        height: 220,
    },
});