import React, { useState, useRef, useEffect } from "react";
import {
    View,
    Text,
    Image,
    TouchableOpacity,
    StyleSheet,
    Dimensions,
    Animated,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";

const { width } = Dimensions.get("window");

export default function CourseCard({
    courseName,
    primaryTitle,
    cardImage,
    item,
    onPress,
    onWishList,
    isWishlisted = false,
    buttonText = "Enroll Now",
    buttonColor = "#eab308",
    rating = 4.5,
    students = 0,
    price = "₹499",
    isFeatured = false,
    duration = "4 weeks",
    isHorizontal = true, // New prop to control layout mode
    containerStyle = {},
}) {
    const scaleAnim = useRef(new Animated.Value(1)).current;

    const handleWishlist = () => {
        if (onWishList) onWishList(item);
    };

    const handlePressIn = () => {
        Animated.spring(scaleAnim, {
            toValue: 0.96,
            useNativeDriver: true,
            speed: 200,
        }).start();
    };

    const handlePressOut = () => {
        Animated.spring(scaleAnim, {
            toValue: 1,
            useNativeDriver: true,
            speed: 200,
        }).start();
    };

    // Determine card width based on layout mode
    const cardWidth = isHorizontal ? width * 0.42 : width * 0.92;

    return (
        <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
            <TouchableOpacity
                activeOpacity={0.9}
                style={[
                    styles.card,
                    isFeatured && styles.featuredCard,
                    { width: cardWidth },
                    containerStyle,
                ]}
                onPress={onPress}
                onPressIn={handlePressIn}
                onPressOut={handlePressOut}
            >
                {/* Featured Badge */}
                {isFeatured && (
                    <View style={styles.featuredBadge}>
                        <Ionicons name="star" size={12} color="#fff" />
                        <Text style={styles.featuredText}>Featured</Text>
                    </View>
                )}

                {/* Image Section */}
                <View style={styles.imageContainer}>
                    <Image
                        source={typeof cardImage === "string" ? { uri: cardImage } : cardImage}
                        style={styles.image}
                        resizeMode="cover"
                    />

                    {/* Gradient Overlay */}
                    <LinearGradient
                        colors={['transparent', 'rgba(0,0,0,0.4)']}
                        style={styles.imageOverlay}
                    />

                    {/* Wishlist Button */}
                    <TouchableOpacity
                        style={styles.wishlistBtn}
                        onPress={handleWishlist}
                        activeOpacity={0.7}
                    >
                        <Ionicons
                            name={isWishlisted ? "heart" : "heart-outline"}
                            size={18}
                            color={isWishlisted ? "#EF4444" : "#FFFFFF"}
                        />
                    </TouchableOpacity>

                    {/* Duration Badge */}
                    <View style={styles.durationBadge}>
                        <Ionicons name="time-outline" size={12} color="#fff" />
                        <Text style={styles.durationText}>{duration}</Text>
                    </View>

                    {/* Rating Badge */}
                    <View style={styles.ratingBadge}>
                        <Ionicons name="star" size={12} color="#FBBF24" />
                        <Text style={styles.ratingText}>{rating}</Text>
                    </View>
                </View>

                {/* Content Section */}
                <View style={styles.content}>
                    <View style={styles.contentHeader}>
                        <Text style={styles.courseName} numberOfLines={1}>
                            {courseName}
                        </Text>
                        {/* Price tag */}
                        <View style={styles.priceTag}>
                            <Text style={styles.priceTagText}>{price}</Text>
                        </View>
                    </View>

                    <Text style={styles.primaryTitle} numberOfLines={2}>
                        {primaryTitle}
                    </Text>

                    {/* Students count and rating row */}
                    <View style={styles.statsContainer}>
                        {students > 0 && (
                            <View style={styles.studentsContainer}>
                                <Ionicons name="people-outline" size={13} color="#6B7280" />
                                <Text style={styles.studentsText}>
                                    {students >= 1000
                                        ? `${(students / 1000).toFixed(1)}k`
                                        : students}
                                </Text>
                            </View>
                        )}
                        <View style={styles.ratingContainer}>
                            <Ionicons name="star" size={13} color="#FBBF24" />
                            <Text style={styles.ratingTextSmall}>{rating}</Text>
                        </View>
                    </View>

                    {/* Button */}
                    <TouchableOpacity
                        style={[
                            styles.button,
                            { backgroundColor: buttonColor },
                        ]}
                        onPress={onPress}
                        activeOpacity={0.7}
                    >
                        <Text style={styles.buttonText}>
                            {buttonText}
                        </Text>
                        <Ionicons
                            name="arrow-forward"
                            size={15}
                            color="#fff"
                            style={styles.buttonIcon}
                        />
                    </TouchableOpacity>
                </View>
            </TouchableOpacity>
        </Animated.View>
    );
}

const styles = StyleSheet.create({
    card: {
        backgroundColor: "#FFFFFF",
        borderRadius: 16,
        overflow: "hidden",
        marginHorizontal: 6,
        marginVertical: 8,
        shadowColor: "#000",
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.06,
        shadowRadius: 8,
        elevation: 3,
        borderWidth: 1,
        borderColor: "#F1F5F9",
    },

    featuredCard: {
        borderWidth: 2,
        borderColor: "#eab308",
        shadowOpacity: 0.12,
        shadowRadius: 10,
        elevation: 5,
    },

    featuredBadge: {
        position: "absolute",
        top: 10,
        left: 10,
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#eab308",
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 20,
        zIndex: 10,
        elevation: 3,
    },

    featuredText: {
        color: "#fff",
        fontSize: 10,
        fontWeight: "700",
        marginLeft: 4,
        letterSpacing: 0.5,
    },

    imageContainer: {
        position: "relative",
        height: 140,
    },

    image: {
        width: "100%",
        height: "100%",
    },

    imageOverlay: {
        position: "absolute",
        bottom: 0,
        left: 0,
        right: 0,
        height: 50,
    },

    wishlistBtn: {
        position: "absolute",
        top: 8,
        right: 8,
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: "rgba(0,0,0,0.4)",
        justifyContent: "center",
        alignItems: "center",
        borderWidth: 1,
        borderColor: "rgba(255,255,255,0.2)",
        backdropFilter: "blur(4px)",
    },

    durationBadge: {
        position: "absolute",
        bottom: 8,
        left: 8,
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "rgba(0,0,0,0.6)",
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 12,
        backdropFilter: "blur(4px)",
    },

    durationText: {
        color: "#FFFFFF",
        fontSize: 10,
        fontWeight: "500",
        marginLeft: 4,
    },

    ratingBadge: {
        position: "absolute",
        bottom: 8,
        right: 8,
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "rgba(0,0,0,0.6)",
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 12,
        backdropFilter: "blur(4px)",
    },

    ratingText: {
        color: "#FFFFFF",
        fontSize: 10,
        fontWeight: "600",
        marginLeft: 4,
    },

    content: {
        padding: 12,
        paddingBottom: 14,
    },

    contentHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 4,
    },

    courseName: {
        fontSize: 11,
        color: "#6B7280",
        fontWeight: "600",
        textTransform: "uppercase",
        letterSpacing: 0.5,
        flex: 1,
        marginRight: 8,
    },

    priceTag: {
        backgroundColor: "#FEF3C7",
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 6,
    },

    priceTagText: {
        fontSize: 11,
        fontWeight: "700",
        color: "#eab308",
    },

    primaryTitle: {
        fontSize: 14,
        fontWeight: "700",
        color: "#0F172A",
        lineHeight: 18,
        marginBottom: 6,
        minHeight: 36,
    },

    statsContainer: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: 10,
    },

    studentsContainer: {
        flexDirection: "row",
        alignItems: "center",
    },

    studentsText: {
        fontSize: 12,
        color: "#6B7280",
        marginLeft: 4,
        fontWeight: "500",
    },

    ratingContainer: {
        flexDirection: "row",
        alignItems: "center",
    },

    ratingTextSmall: {
        fontSize: 12,
        color: "#6B7280",
        marginLeft: 4,
        fontWeight: "500",
    },

    button: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        paddingVertical: 10,
        borderRadius: 10,
        elevation: 2,
    },

    buttonText: {
        color: "#FFFFFF",
        fontWeight: "600",
        fontSize: 13,
        marginRight: 4,
    },

    buttonIcon: {
        marginLeft: 2,
    },
});