import { useEffect, useMemo, useRef, useState } from "react";
import { Animated, PanResponder, ScrollView, StyleSheet, View } from "react-native";

const OPEN_TOP = 0.2; // part of the page the map keeps when the sheet is up
const PEEK = 26; // a little of the next part shows, so people see there is more

/**
 * A map with a sheet over it. Down: only `header` and `top` show. Up (drag or tap on the header): the rest scrolls.
 * `children` is a function that gets whether the sheet is up. `onRest` tells how much of the map the lowered sheet covers.
 */
export default function TripSheet({ map, header, top, children, backgroundColor, bottomInset = 0, onRest }) {
    const [height, setHeight] = useState(0);
    const [headerHeight, setHeaderHeight] = useState(0);
    const [topHeight, setTopHeight] = useState(0);
    const [open, setOpen] = useState(false);
    const scrollRef = useRef(null);
    const y = useRef(new Animated.Value(0)).current;

    const up = Math.round(height * OPEN_TOP);
    const ready = height > 0 && headerHeight > 0 && topHeight > 0;
    const covered = Math.min(headerHeight + topHeight + PEEK + bottomInset, height - up);
    const down = height - covered;
    const rest = open ? up : down;

    useEffect(() => {
        if (ready) onRest?.(covered);
    }, [ready, covered, onRest]);

    // also runs when the content or the screen changes size
    useEffect(() => {
        if (!ready) return;
        Animated.spring(y, { toValue: rest, useNativeDriver: true, bounciness: 0, speed: 16 }).start();
        if (!open) scrollRef.current?.scrollTo({ y: 0, animated: false });
    }, [ready, rest, open, y]);

    const [headerPan, bodyPan] = useMemo(() => {
        const settle = (moved, speed) => {
            const next = Math.abs(speed) > 0.4 ? speed < 0 : Math.abs(moved) > 60 ? moved < 0 : open;
            setOpen(next);
            // same place as before: the effect above does not run, so go back here
            if (next === open) Animated.spring(y, { toValue: rest, useNativeDriver: true, bounciness: 0, speed: 16 }).start();
        };
        // The header also takes taps. One handler for both, so a drag can never count as a tap too.
        const handlers = (taps) => PanResponder.create({
            onStartShouldSetPanResponder: () => taps,
            onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dy) > 6 && Math.abs(g.dy) > Math.abs(g.dx),
            onPanResponderGrant: () => y.stopAnimation(),
            onPanResponderMove: (_, g) => y.setValue(Math.min(down, Math.max(up, rest + g.dy))),
            onPanResponderRelease: (_, g) => {
                if (taps && Math.abs(g.dy) < 6 && Math.abs(g.dx) < 6) setOpen(!open);
                else settle(g.dy, g.vy);
            },
            onPanResponderTerminate: () => settle(0, 0),
        }).panHandlers;
        return [handlers(true), handlers(false)];
    }, [open, rest, up, down, y]);

    return (
        <View style={styles.page} onLayout={(e) => setHeight(e.nativeEvent.layout.height)}>
            {map}
            <Animated.View
                style={[styles.sheet, { height: height - up, backgroundColor, opacity: ready ? 1 : 0, transform: [{ translateY: y }] }]}
            >
                <View
                    {...headerPan}
                    onLayout={(e) => setHeaderHeight(e.nativeEvent.layout.height)}
                    accessible
                    accessibilityRole="button"
                    accessibilityState={{ expanded: open }}
                    accessibilityHint={open ? "Shows more of the map" : "Shows more details"}
                    accessibilityActions={[{ name: "activate" }]}
                    onAccessibilityAction={() => setOpen(!open)}
                >
                    <View style={styles.bar} />
                    {header}
                </View>
                {/* Lowered, a drag anywhere moves the sheet. Up, it scrolls. */}
                <View style={styles.body} {...(open ? null : bodyPan)}>
                    <ScrollView
                        ref={scrollRef}
                        scrollEnabled={open}
                        showsVerticalScrollIndicator={false}
                        contentContainerStyle={{ paddingHorizontal: 18, paddingBottom: bottomInset + 24 }}
                    >
                        <View onLayout={(e) => setTopHeight(e.nativeEvent.layout.height)}>{top}</View>
                        {children(open)}
                    </ScrollView>
                </View>
            </Animated.View>
        </View>
    );
}

const styles = StyleSheet.create({
    page: { flex: 1, overflow: "hidden" },
    sheet: {
        position: "absolute",
        left: 0,
        right: 0,
        top: 0,
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        elevation: 12,
        shadowColor: "#000000",
        shadowOpacity: 0.14,
        shadowRadius: 10,
        shadowOffset: { width: 0, height: -3 },
    },
    bar: { alignSelf: "center", width: 42, height: 5, borderRadius: 3, backgroundColor: "#CBD5E1", marginTop: 9, marginBottom: 12 },
    body: { flex: 1 },
});
