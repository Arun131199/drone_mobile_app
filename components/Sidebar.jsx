import React from "react";
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Animated,
    Dimensions,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

const WIDTH = Dimensions.get("window").width * 0.75;

export default function Sidebar({ visible, closeMenu }) {
    const translateX = React.useRef(new Animated.Value(-WIDTH)).current;

    React.useEffect(() => {
        Animated.timing(translateX, {
            toValue: visible ? 0 : -WIDTH,
            duration: 300,
            useNativeDriver: true,
        }).start();
    }, [visible]);

    return (
        <>
            {visible && (
                <TouchableOpacity
                    style={styles.overlay}
                    activeOpacity={1}
                    onPress={closeMenu}
                />
            )}

            <Animated.View
                style={[
                    styles.sidebar,
                    {
                        transform: [{ translateX }],
                    },
                ]}
            >
                <View style={styles.profile}>
                    <Ionicons name="person-circle" size={90} color="black" />
                    <Text style={styles.name}>User Name</Text>
                    <Text style={styles.email}>user@email.com</Text>
                </View>

                <Menu icon="person" title="My Profile" />
                <Menu icon="receipt" title="My Orders" />
                <Menu icon="card" title="Payment Methods" />
                <Menu icon="settings" title="Settings" />
                <Menu icon="call" title="Contact Us" />
            </Animated.View>
        </>
    );
}

function Menu({ icon, title }) {
    return (
        <TouchableOpacity style={styles.item} activeOpacity={0.7}>
            <Ionicons name={icon} size={24} color="#F4B400" />
            <Text style={styles.itemText}>{title}</Text>
        </TouchableOpacity>
    );
}
const styles = StyleSheet.create({
    overlay: {
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: "rgba(0,0,0,0.25)",
        zIndex: 99,
    },

    sidebar: {
        position: "absolute",
        top: 0,
        bottom: 0,
        left: 0,
        width: WIDTH,
        backgroundColor: "#FFFFFF",
        zIndex: 100,
        paddingTop: 60,
        borderRightWidth: 1,
        borderRightColor: "#E5E7EB",

        shadowColor: "#000",
        shadowOffset: {
            width: 4,
            height: 0,
        },
        shadowOpacity: 0.15,
        shadowRadius: 8,
        elevation: 12,
    },

    profile: {
        alignItems: "center",
        paddingBottom: 25,
        marginHorizontal: 20,
        borderBottomWidth: 1,
        borderBottomColor: "#F1F5F9",
        marginBottom: 10,
    },

    name: {
        color: "#111827",
        fontSize: 22,
        fontWeight: "700",
        marginTop: 10,
    },

    email: {
        color: "#6B7280",
        fontSize: 14,
        marginTop: 6,
    },

    item: {
        flexDirection: "row",
        alignItems: "center",
        paddingVertical: 18,
        paddingHorizontal: 20,
        borderBottomWidth: 1,
        borderBottomColor: "#F1F5F9",
    },

    itemText: {
        color: "#111827",
        fontSize: 17,
        fontWeight: "600",
        marginLeft: 18,
    },
});