import React from "react";
import { Dimensions, Image, StyleSheet } from "react-native";
import Animated, {
    useAnimatedStyle,
    useSharedValue,
    withRepeat,
    withTiming,
    Easing,
} from "react-native-reanimated";

import cloud1 from "../../assets/splash_screen/cloud_1.png";
import cloud2 from "../../assets/splash_screen/cloud_2.png";
import cloud3 from "../../assets/splash_screen/cloud_3.png";


const { width, height } = Dimensions.get("window");

export default function MovingClouds() {
    const cloud1X = useSharedValue(-250);
    const cloud2X = useSharedValue(width);
    const cloud3Y = useSharedValue(0);

    React.useEffect(() => {
        cloud1X.value = withRepeat(
            withTiming(width + 250, {
                duration: 25000,
                easing: Easing.linear,
            }),
            -1,
            false
        );

        cloud2X.value = withRepeat(
            withTiming(-300, {
                duration: 35000,
                easing: Easing.linear,
            }),
            -1,
            false
        );

        cloud3Y.value = withRepeat(
            withTiming(12, {
                duration: 3000,
            }),
            -1,
            true
        );
    }, []);

    const cloud1Style = useAnimatedStyle(() => ({
        transform: [{ translateX: cloud1X.value }],
    }));

    const cloud2Style = useAnimatedStyle(() => ({
        transform: [{ translateX: cloud2X.value }],
    }));

    const cloud3Style = useAnimatedStyle(() => ({
        transform: [{ translateY: cloud3Y.value }],
    }));

    return (
        <>
            <Animated.Image
                source={cloud1}
                style={[styles.cloud1, cloud1Style]}
                resizeMode="contain"
            />

            <Animated.Image
                source={cloud2}
                style={[styles.cloud2, cloud2Style]}
                resizeMode="contain"
            />

            <Animated.Image
                source={cloud3}
                style={[styles.cloud3, cloud3Style]}
                resizeMode="contain"
            />
        </>
    );
}

const styles = StyleSheet.create({
    cloud1: {
        position: "absolute",
        top: 80,
        width: 180,
        height: 90,
    },

    cloud2: {
        position: "absolute",
        top: 170,
        width: 220,
        height: 110,
    },

    cloud3: {
        position: "absolute",
        top: 280,
        right: 40,
        width: 150,
        height: 80,
    },
});