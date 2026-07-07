import React, { useState } from "react";
import {
    View,
    Text,
    ScrollView,
    StyleSheet,
    TouchableOpacity,
    Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { Linking } from "react-native";
import { useNavigation } from "@react-navigation/native";

export default function RateMyApp() {
    const [rating, setRating] = useState(0);
    const navigation = useNavigation()

    const handleRate = () => {
        Alert.alert(
            "Thank You ❤️",
            `You rated our app ${rating} star${rating > 1 ? "s" : ""}.`
        );

        // Open Play Store here
        // Linking.openURL("https://play.google.com/store/apps/details?id=YOUR_PACKAGE_NAME");
    };

    // const handleRate = async () => {
    //     const url =
    //         "market://details?id=com.yourpackagename"; // Android

    //     try {
    //         await Linking.openURL(url);
    //     } catch {
    //         await Linking.openURL(
    //             "https://play.google.com/store/apps/details?id=com.yourpackagename"
    //         );
    //     }
    // };

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView
                contentContainerStyle={styles.content}
                showsVerticalScrollIndicator={false}
            >
                <View style={styles.iconContainer}>
                    <Ionicons name="star" size={70} color="#FACC15" />
                </View>

                <Text style={styles.title}>Rate Our App</Text>

                <Text style={styles.description}>
                    Enjoying Vayuratha?{"\n"}
                    Your feedback helps us improve our Drone Store, Services and Training
                    experience.
                </Text>

                <View style={styles.ratingContainer}>
                    {[1, 2, 3, 4, 5].map((item) => (
                        <TouchableOpacity
                            key={item}
                            onPress={() => setRating(item)}
                        >
                            <Ionicons
                                name={item <= rating ? "star" : "star-outline"}
                                size={42}
                                color="#FACC15"
                                style={styles.star}
                            />
                        </TouchableOpacity>
                    ))}
                </View>

                <Text style={styles.ratingText}>
                    {rating === 0
                        ? "Tap a star to rate"
                        : `${rating} / 5`}
                </Text>

                <TouchableOpacity
                    style={[
                        styles.button,
                        rating === 0 && { opacity: 0.5 },
                    ]}
                    disabled={rating === 0}
                    onPress={handleRate}
                >
                    <Ionicons name="logo-google-playstore" size={22} color="#fff" />
                    <Text style={styles.buttonText}>Rate on Play Store</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.laterButton} onPress={() => navigation.goBack()}>
                    <Text style={styles.laterText}>Maybe Later</Text>
                </TouchableOpacity>
            </ScrollView>
        </SafeAreaView>
    );
}

const PRIMARY = "#eab308";

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#F8FAFC",
    },

    content: {
        flexGrow: 1,
        justifyContent: "center",
        alignItems: "center",
        padding: 25,
    },

    iconContainer: {
        width: 120,
        height: 120,
        borderRadius: 60,
        backgroundColor: "#FFF8E1",
        justifyContent: "center",
        alignItems: "center",
        marginBottom: 25,
    },

    title: {
        fontSize: 28,
        fontWeight: "700",
        color: "#111827",
        marginBottom: 15,
    },

    description: {
        fontSize: 16,
        color: "#6B7280",
        textAlign: "center",
        lineHeight: 25,
        marginBottom: 35,
    },

    ratingContainer: {
        flexDirection: "row",
        marginBottom: 20,
    },

    star: {
        marginHorizontal: 5,
    },

    ratingText: {
        fontSize: 18,
        fontWeight: "600",
        color: PRIMARY,
        marginBottom: 35,
    },

    button: {
        backgroundColor: PRIMARY,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        width: "100%",
        paddingVertical: 16,
        borderRadius: 14,
        marginBottom: 15,
    },

    buttonText: {
        color: "#fff",
        fontSize: 17,
        fontWeight: "600",
        marginLeft: 10,
    },

    laterButton: {
        padding: 15,
    },

    laterText: {
        fontSize: 16,
        color: "#6B7280",
        fontWeight: "600",
    },
});