import { memo, useEffect, useState } from "react";
import { Animated, Easing, StyleSheet, View } from "react-native";
import Svg, { Path } from "react-native-svg";

const SHOULDER = 10; // rounding where the top edge turns down into the curve

/** A strip whose top edge dips in a circle of `radius` in its middle. */
function stripPath(width, height, radius) {
    const reach = radius + SHOULDER;
    const half = Math.sqrt(reach * reach - SHOULDER * SHOULDER);
    const tx = (half * radius) / reach;
    const ty = (SHOULDER * radius) / reach;
    const x = width / 2;
    return (
        `M0 0 L${x - half} 0` +
        ` A${SHOULDER} ${SHOULDER} 0 0 1 ${x - tx} ${ty}` +
        ` A${radius} ${radius} 0 0 0 ${x + tx} ${ty}` +
        ` A${SHOULDER} ${SHOULDER} 0 0 1 ${x + half} 0` +
        ` L${width} 0 L${width} ${height} L0 ${height} Z`
    );
}

// Drawn once. Only its position changes, so a tab switch costs no drawing at all
const Strip = memo(function Strip({ width, height, radius, color }) {
    const d = stripPath(width, height, radius);
    return (
        <Svg width={width} height={height}>
            <Path d={d} fill={color} />
            <Path d={d} fill="none" stroke="#0F172A" strokeOpacity={0.07} strokeWidth={2} />
        </Svg>
    );
});

/**
 * Bar background with a curve that slides to the selected tab. `center` is that tab's middle.
 * The strip is twice as wide as the bar with the curve in its middle, and slides behind the bar's rounded window.
 */
export default function TabBarShape({ width, height, center, radius, color }) {
    const [position] = useState(() => new Animated.Value(center));

    useEffect(() => {
        const slide = Animated.timing(position, {
            toValue: center,
            duration: 220,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: true,
        });
        slide.start();
        return () => slide.stop();
    }, [center, position]);

    return (
        <View style={[styles.window, { width, height }]} pointerEvents="none">
            <Animated.View
                renderToHardwareTextureAndroid
                style={{ width: width * 2, height, transform: [{ translateX: Animated.subtract(position, width) }] }}
            >
                <Strip width={width * 2} height={height} radius={radius} color={color} />
            </Animated.View>
        </View>
    );
}

const styles = StyleSheet.create({
    window: {
        position: "absolute",
        left: 0,
        top: 0,
        borderRadius: 20,
        overflow: "hidden",
        boxShadow: "0px 2px 14px rgba(15, 23, 42, 0.16)",
    },
});
