import React, { useEffect, useRef, useState } from 'react';
import {
    View,
    Image,
    StyleSheet,
    Animated,
    Easing,
    Dimensions,
    Text,
    StatusBar,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';

const { width, height } = Dimensions.get('window');

// Brand colors
const COLORS = {
    black: '#000000',
    charcoal: '#1A1A1A',
    yellow: '#FFBE00',
    yellowLight: '#FFD700',
    white: '#FFFFFF',
    gray: '#8E8E93',
};

// Particle component for floating dots
const Particle = ({ delay, size, x, y, duration }) => {
    const opacity = useRef(new Animated.Value(0)).current;
    const translateY = useRef(new Animated.Value(0)).current;
    const translateX = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        Animated.loop(
            Animated.parallel([
                Animated.sequence([
                    Animated.delay(delay),
                    Animated.timing(opacity, {
                        toValue: 1,
                        duration: 500,
                        easing: Easing.out(Easing.cubic),
                        useNativeDriver: true,
                    }),
                ]),
                Animated.loop(
                    Animated.sequence([
                        Animated.timing(translateY, {
                            toValue: -20,
                            duration: duration,
                            easing: Easing.inOut(Easing.sin),
                            useNativeDriver: true,
                        }),
                        Animated.timing(translateY, {
                            toValue: 20,
                            duration: duration,
                            easing: Easing.inOut(Easing.sin),
                            useNativeDriver: true,
                        }),
                    ])
                ),
                Animated.loop(
                    Animated.sequence([
                        Animated.timing(translateX, {
                            toValue: 10,
                            duration: duration * 1.5,
                            easing: Easing.inOut(Easing.sin),
                            useNativeDriver: true,
                        }),
                        Animated.timing(translateX, {
                            toValue: -10,
                            duration: duration * 1.5,
                            easing: Easing.inOut(Easing.sin),
                            useNativeDriver: true,
                        }),
                    ])
                ),
            ])
        ).start();
    }, []);

    return (
        <Animated.View
            style={[
                styles.particle,
                {
                    width: size,
                    height: size,
                    borderRadius: size / 2,
                    left: x,
                    top: y,
                    opacity,
                    transform: [
                        { translateY },
                        { translateX },
                    ],
                },
            ]}
        />
    );
};

// Pulse ring component
const PulseRing = ({ delay, size, color }) => {
    const scale = useRef(new Animated.Value(0.5)).current;
    const opacity = useRef(new Animated.Value(0.8)).current;

    useEffect(() => {
        Animated.loop(
            Animated.sequence([
                Animated.delay(delay),
                Animated.parallel([
                    Animated.timing(scale, {
                        toValue: 1.5,
                        duration: 2000,
                        easing: Easing.out(Easing.cubic),
                        useNativeDriver: true,
                    }),
                    Animated.timing(opacity, {
                        toValue: 0,
                        duration: 2000,
                        easing: Easing.out(Easing.cubic),
                        useNativeDriver: true,
                    }),
                ]),
                Animated.parallel([
                    Animated.timing(scale, {
                        toValue: 0.5,
                        duration: 0,
                        useNativeDriver: true,
                    }),
                    Animated.timing(opacity, {
                        toValue: 0.8,
                        duration: 0,
                        useNativeDriver: true,
                    }),
                ]),
            ])
        ).start();
    }, []);

    return (
        <Animated.View
            style={[
                styles.pulseRing,
                {
                    width: size,
                    height: size,
                    borderRadius: size / 2,
                    borderColor: color,
                    transform: [{ scale }],
                    opacity,
                },
            ]}
        />
    );
};

export default function SplashScreen({ onFinish }) {
    const [particles] = useState(() => {
        const items = [];
        for (let i = 0; i < 20; i++) {
            items.push({
                id: i,
                x: Math.random() * width,
                y: Math.random() * height,
                size: Math.random() * 4 + 2,
                delay: Math.random() * 2000,
                duration: 2000 + Math.random() * 2000,
            });
        }
        return items;
    });

    // Logo animations
    const logoOpacity = useRef(new Animated.Value(0)).current;
    const logoScale = useRef(new Animated.Value(0.7)).current;
    const logoRotate = useRef(new Animated.Value(0)).current;
    const glowOpacity = useRef(new Animated.Value(0)).current;
    const glowPulse = useRef(new Animated.Value(0.8)).current;

    // Tagline animations
    const taglineOpacity = useRef(new Animated.Value(0)).current;
    const taglineTranslateY = useRef(new Animated.Value(30)).current;
    const taglineScale = useRef(new Animated.Value(0.8)).current;

    // Subtitle animation
    const subtitleOpacity = useRef(new Animated.Value(0)).current;
    const subtitleTranslateY = useRef(new Animated.Value(20)).current;

    // Divider animations
    const lineWidth = useRef(new Animated.Value(0)).current;

    // Brand name animation
    const brandOpacity = useRef(new Animated.Value(0)).current;
    const brandTranslateY = useRef(new Animated.Value(20)).current;

    // Loading progress
    const progress = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        // Glow pulse animation
        Animated.loop(
            Animated.sequence([
                Animated.timing(glowPulse, {
                    toValue: 1.2,
                    duration: 1500,
                    easing: Easing.inOut(Easing.sin),
                    useNativeDriver: true,
                }),
                Animated.timing(glowPulse, {
                    toValue: 0.8,
                    duration: 1500,
                    easing: Easing.inOut(Easing.sin),
                    useNativeDriver: true,
                }),
            ])
        ).start();

        // Main animation sequence
        Animated.sequence([
            // Logo animation
            Animated.parallel([
                Animated.timing(logoOpacity, {
                    toValue: 1,
                    duration: 1000,
                    easing: Easing.out(Easing.cubic),
                    useNativeDriver: true,
                }),
                Animated.timing(logoScale, {
                    toValue: 1,
                    duration: 1200,
                    easing: Easing.out(Easing.back(1.5)),
                    useNativeDriver: true,
                }),
                Animated.timing(logoRotate, {
                    toValue: 1,
                    duration: 1200,
                    easing: Easing.out(Easing.cubic),
                    useNativeDriver: true,
                }),
                Animated.timing(glowOpacity, {
                    toValue: 1,
                    duration: 1500,
                    easing: Easing.out(Easing.quad),
                    useNativeDriver: true,
                }),
            ]),

            // Brand name
            Animated.parallel([
                Animated.timing(brandOpacity, {
                    toValue: 1,
                    duration: 600,
                    easing: Easing.out(Easing.cubic),
                    useNativeDriver: true,
                }),
                Animated.timing(brandTranslateY, {
                    toValue: 0,
                    duration: 600,
                    easing: Easing.out(Easing.cubic),
                    useNativeDriver: true,
                }),
            ]),

            // Divider line
            Animated.timing(lineWidth, {
                toValue: width * 0.35,
                duration: 500,
                easing: Easing.out(Easing.cubic),
                useNativeDriver: false,
            }),

            // Tagline
            Animated.parallel([
                Animated.timing(taglineOpacity, {
                    toValue: 1,
                    duration: 700,
                    easing: Easing.out(Easing.cubic),
                    useNativeDriver: true,
                }),
                Animated.timing(taglineTranslateY, {
                    toValue: 0,
                    duration: 700,
                    easing: Easing.out(Easing.cubic),
                    useNativeDriver: true,
                }),
                Animated.timing(taglineScale, {
                    toValue: 1,
                    duration: 700,
                    easing: Easing.out(Easing.cubic),
                    useNativeDriver: true,
                }),
            ]),

            // Subtitle
            Animated.parallel([
                Animated.timing(subtitleOpacity, {
                    toValue: 1,
                    duration: 600,
                    easing: Easing.out(Easing.cubic),
                    useNativeDriver: true,
                }),
                Animated.timing(subtitleTranslateY, {
                    toValue: 0,
                    duration: 600,
                    easing: Easing.out(Easing.cubic),
                    useNativeDriver: true,
                }),
            ]),

            // Loading progress
            Animated.timing(progress, {
                toValue: 1,
                duration: 800,
                easing: Easing.inOut(Easing.cubic),
                useNativeDriver: false,
            }),

            // Hold
            Animated.delay(400),
        ]).start(() => {
            if (onFinish) onFinish();
        });
    }, []);

    const rotate = logoRotate.interpolate({
        inputRange: [0, 1],
        outputRange: ['-10deg', '0deg'],
    });

    const progressWidth = progress.interpolate({
        inputRange: [0, 1],
        outputRange: ['0%', '100%'],
    });

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor={COLORS.black} />

            {/* Background Gradient */}
            <LinearGradient
                colors={['#000000', '#0A0A0A', '#1A1A1A']}
                style={StyleSheet.absoluteFillObject}
            />

            {/* Animated background particles */}
            {particles.map((p) => (
                <Particle
                    key={p.id}
                    x={p.x}
                    y={p.y}
                    size={p.size}
                    delay={p.delay}
                    duration={p.duration}
                />
            ))}

            {/* Glow effects */}
            <Animated.View
                style={[
                    styles.glowOuter,
                    {
                        opacity: glowOpacity.interpolate({
                            inputRange: [0, 1],
                            outputRange: [0, 0.4],
                        }),
                        transform: [{ scale: glowPulse }],
                    },
                ]}
            />
            <Animated.View
                style={[
                    styles.glowInner,
                    {
                        opacity: glowOpacity.interpolate({
                            inputRange: [0, 1],
                            outputRange: [0, 0.6],
                        }),
                        transform: [{ scale: glowPulse }],
                    },
                ]}
            />

            {/* Pulse rings */}
            <PulseRing delay={500} size={width * 0.3} color={COLORS.yellow} />
            <PulseRing delay={1000} size={width * 0.25} color={COLORS.yellowLight} />
            <PulseRing delay={1500} size={width * 0.2} color={COLORS.yellow} />

            {/* Logo with animation */}
            <Animated.View
                style={{
                    opacity: logoOpacity,
                    transform: [
                        { scale: logoScale },
                        { rotate },
                    ],
                    alignItems: 'center',
                    zIndex: 1,
                }}
            >
                <Image
                    source={require("../assets/logo.png")}
                    style={styles.logo}
                    resizeMode="contain"
                />
            </Animated.View>

            {/* Brand Name */}
            <Animated.View
                style={{
                    opacity: brandOpacity,
                    transform: [{ translateY: brandTranslateY }],
                    marginTop: -10,
                    zIndex: 1,
                }}
            >
                <Text style={styles.brandName}>VAYURATHA</Text>
            </Animated.View>

            {/* Divider line with gradient */}
            <Animated.View style={[styles.dividerContainer, { width: lineWidth }]}>
                <LinearGradient
                    colors={['transparent', COLORS.yellow, 'transparent']}
                    style={StyleSheet.absoluteFillObject}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                />
            </Animated.View>

            {/* Tagline */}
            <Animated.View
                style={{
                    opacity: taglineOpacity,
                    transform: [
                        { translateY: taglineTranslateY },
                        { scale: taglineScale },
                    ],
                    zIndex: 1,
                }}
            >
                <Text style={styles.tagline}>
                    TAKING FLIGHT, DEFINING TOMORROW
                </Text>
            </Animated.View>

            {/* Subtitle */}
            <Animated.View
                style={{
                    opacity: subtitleOpacity,
                    transform: [{ translateY: subtitleTranslateY }],
                    marginTop: 12,
                    zIndex: 1,
                }}
            >
                <Text style={styles.subtitle}>
                    Drone Training & Certification
                </Text>
            </Animated.View>

            {/* Loading Progress Bar */}
            <Animated.View style={styles.progressContainer}>
                <Animated.View
                    style={[
                        styles.progressBar,
                        { width: progressWidth }
                    ]}
                />
            </Animated.View>

            {/* Version info */}
            <Text style={styles.versionText}>v2.0.0</Text>

            {/* Decorative corner accents */}
            <View style={[styles.cornerAccent, styles.topLeft]} />
            <View style={[styles.cornerAccent, styles.topRight]} />
            <View style={[styles.cornerAccent, styles.bottomLeft]} />
            <View style={[styles.cornerAccent, styles.bottomRight]} />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.black,
        alignItems: 'center',
        justifyContent: 'center',
    },

    glowOuter: {
        position: 'absolute',
        width: width * 1.2,
        height: width * 1.2,
        borderRadius: width * 0.6,
        backgroundColor: COLORS.yellow,
        opacity: 0.2,
        shadowColor: COLORS.yellow,
        shadowOpacity: 0.5,
        shadowRadius: 100,
        shadowOffset: { width: 0, height: 0 },
    },

    glowInner: {
        position: 'absolute',
        width: width * 0.8,
        height: width * 0.8,
        borderRadius: width * 0.4,
        backgroundColor: COLORS.yellow,
        opacity: 0.3,
        shadowColor: COLORS.yellow,
        shadowOpacity: 0.8,
        shadowRadius: 120,
        shadowOffset: { width: 0, height: 0 },
    },

    pulseRing: {
        position: 'absolute',
        borderWidth: 2,
        opacity: 0,
    },

    logo: {
        width: width * 0.45,
        height: width * 0.45,
    },

    brandName: {
        color: COLORS.white,
        fontSize: 20,
        fontWeight: '800',
        letterSpacing: 8,
        marginTop: 4,
        textShadowColor: COLORS.yellow,
        textShadowOffset: { width: 0, height: 0 },
        textShadowRadius: 10,
    },

    dividerContainer: {
        height: 2,
        marginTop: 14,
        marginBottom: 12,
        borderRadius: 1,
        overflow: 'hidden',
    },

    tagline: {
        color: '#CFCFCF',
        fontSize: 12,
        letterSpacing: 4,
        fontWeight: '600',
        textAlign: 'center',
    },

    subtitle: {
        color: '#8E8E93',
        fontSize: 14,
        fontWeight: '400',
        letterSpacing: 1,
        textAlign: 'center',
    },

    progressContainer: {
        position: 'absolute',
        bottom: 80,
        width: width * 0.6,
        height: 3,
        backgroundColor: '#2A2A2A',
        borderRadius: 2,
        overflow: 'hidden',
    },

    progressBar: {
        height: '100%',
        backgroundColor: COLORS.yellow,
        borderRadius: 2,
    },

    versionText: {
        position: 'absolute',
        bottom: 40,
        color: '#4A4A4A',
        fontSize: 12,
        letterSpacing: 1,
    },

    particle: {
        position: 'absolute',
        backgroundColor: COLORS.yellow,
        opacity: 0.3,
    },

    cornerAccent: {
        position: 'absolute',
        width: 20,
        height: 20,
        borderColor: COLORS.yellow,
        opacity: 0.2,
    },

    topLeft: {
        top: 40,
        left: 30,
        borderTopWidth: 2,
        borderLeftWidth: 2,
    },

    topRight: {
        top: 40,
        right: 30,
        borderTopWidth: 2,
        borderRightWidth: 2,
    },

    bottomLeft: {
        bottom: 40,
        left: 30,
        borderBottomWidth: 2,
        borderLeftWidth: 2,
    },

    bottomRight: {
        bottom: 40,
        right: 30,
        borderBottomWidth: 2,
        borderRightWidth: 2,
    },
});