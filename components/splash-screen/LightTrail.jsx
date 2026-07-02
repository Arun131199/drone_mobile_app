import { useEffect } from "react";
import { StyleSheet } from "react-native";
import Animated, {
    useSharedValue,
    useAnimatedStyle,
    withTiming,
    withDelay,
    Easing,
} from "react-native-reanimated";

import logotail from "../../assets/splash_screen/light_trail.png"

export default function LightTrail() {
    const opacity = useSharedValue(0);
    const scale = useSharedValue(0.5);

    useEffect(() => {
        opacity.value = withDelay(
            500,
            withTiming(1, {
                duration: 1000,
                easing: Easing.out(Easing.ease),
            })
        );

        scale.value = withDelay(
            500,
            withTiming(1, {
                duration: 1000,
                easing: Easing.out(Easing.ease),
            })
        );
    }, []);

    const animatedStyle = useAnimatedStyle(() => ({
        opacity: opacity.value,
        transform: [{ scale: scale.value }],
    }));

    return (
        <Animated.Image
            source={logotail}
            style={[styles.trail, animatedStyle]}
            resizeMode="contain"
        />
    );
}

const styles = StyleSheet.create({
    trail: {
        position: "absolute",
        top: 240,
        alignSelf: "center",
        width: 320,
        height: 320,
    },
});