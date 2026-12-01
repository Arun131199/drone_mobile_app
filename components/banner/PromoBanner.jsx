import { useEffect, useState } from "react";
import { Image, Modal, StyleSheet, Text, TouchableOpacity, View } from "react-native";

export default function PromoBanner({ banner, onClose, onOpen }) {
    const [imageFailed, setImageFailed] = useState(false);

    useEffect(() => {
        setImageFailed(false);
    }, [banner?.imageUrl]);

    if (!banner) return null;

    return (
        <Modal visible transparent animationType="fade" onRequestClose={onClose}>
            <View style={styles.backdrop}>
                <View style={styles.card}>
                    {!imageFailed && (
                        <Image
                            source={{ uri: banner.imageUrl }}
                            style={styles.image}
                            resizeMode="cover"
                            onError={() => setImageFailed(true)}
                        />
                    )}

                    <View style={styles.content}>
                        {!!banner.title && <Text style={styles.title}>{banner.title}</Text>}
                        {!!banner.body && <Text style={styles.body}>{banner.body}</Text>}

                        <View style={styles.actions}>
                            {!!banner.target && (
                                <TouchableOpacity
                                    style={[styles.button, styles.primaryButton]}
                                    onPress={() => onOpen(banner.target)}
                                >
                                    <Text style={styles.primaryText}>View</Text>
                                </TouchableOpacity>
                            )}
                            <TouchableOpacity
                                style={[styles.button, styles.secondaryButton]}
                                onPress={onClose}
                            >
                                <Text style={styles.secondaryText}>Close</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    backdrop: {
        flex: 1,
        backgroundColor: "rgba(0,0,0,0.65)",
        justifyContent: "center",
        alignItems: "center",
        padding: 20,
    },
    card: {
        width: "100%",
        maxWidth: 380,
        backgroundColor: "#FFFFFF",
        borderRadius: 16,
        overflow: "hidden",
    },
    image: {
        width: "100%",
        height: 190,
        backgroundColor: "#E5E7EB",
    },
    content: {
        padding: 16,
    },
    title: {
        fontSize: 18,
        fontWeight: "700",
        color: "#111827",
    },
    body: {
        fontSize: 14,
        color: "#4B5563",
        marginTop: 6,
        lineHeight: 20,
    },
    actions: {
        flexDirection: "row",
        gap: 10,
        marginTop: 14,
    },
    button: {
        flex: 1,
        paddingVertical: 11,
        borderRadius: 10,
        alignItems: "center",
    },
    primaryButton: {
        backgroundColor: "#d97706",
    },
    secondaryButton: {
        backgroundColor: "#F3F4F6",
    },
    primaryText: {
        color: "#FFFFFF",
        fontWeight: "700",
    },
    secondaryText: {
        color: "#374151",
        fontWeight: "700",
    },
});