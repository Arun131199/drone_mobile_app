import { errorText } from "../utils/errorText";
import { useState } from "react";
import { Modal, View, Text, TextInput, Image, ScrollView, StyleSheet, ActivityIndicator, Alert } from "react-native";
import { TrackedTouchableOpacity as TouchableOpacity } from "./TrackedTouchable";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { useTheme } from "../contexts/ThemeContext";
import { createReplacement } from "../service/productApi";

export default function ReplacementRequestModal({ visible, onClose, order, userId, onSuccess }) {
    const { colors } = useTheme();
    const [reason, setReason] = useState("");
    const [images, setImages] = useState([]);
    const [submitting, setSubmitting] = useState(false);

    const pickImage = async () => {
        if (images.length >= 4) {
            Alert.alert("Limit Reached", "You can add up to 4 images.");
            return;
        }
        const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!permission.granted) {
            Alert.alert("Permission Denied", "Please allow access to your photo library");
            return;
        }
        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ["images"],
            quality: 0.7,
        });
        if (!result.canceled) {
            setImages((prev) => [...prev, result.assets[0].uri]);
        }
    };

    const removeImage = (index) => {
        setImages((prev) => prev.filter((_, i) => i !== index));
    };

    const handleSubmit = async () => {
        if (!reason.trim()) {
            Alert.alert("Reason Required", "Please describe the issue with your order.");
            return;
        }

        setSubmitting(true);
        try {
            const res = await createReplacement(order.id, userId, reason, images);
            setSubmitting(false);

            if (res?.success) {
                setReason("");
                setImages([]);
                onClose();
                Alert.alert("Request Submitted", "Your replacement request has been submitted. Our team will review it shortly.");
                onSuccess?.();
            } else {
                Alert.alert("Error", res?.message || "Failed to submit replacement request");
            }
        } catch (error) {
            setSubmitting(false);
            Alert.alert("Error", errorText(error, "Failed to submit replacement request"));
        }
    };

    return (
        <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
            <View style={styles.overlay}>
                <View style={[styles.container, { backgroundColor: colors.background }]}>
                    <View style={[styles.header, { borderBottomColor: colors.border }]}>
                        <Text style={[styles.title, { color: colors.text }]}>Request Replacement</Text>
                        <TouchableOpacity onPress={onClose}>
                            <Ionicons name="close" size={24} color={colors.textSecondary} />
                        </TouchableOpacity>
                    </View>

                    <ScrollView contentContainerStyle={{ padding: 16 }}>
                        <Text style={[styles.label, { color: colors.text }]}>What went wrong?</Text>
                        <TextInput
                            style={[styles.input, { backgroundColor: colors.card, borderColor: colors.border, color: colors.text }]}
                            placeholder="Describe the issue (damaged, wrong item, defective, etc.)"
                            placeholderTextColor={colors.textSecondary}
                            value={reason}
                            onChangeText={setReason}
                            multiline
                            numberOfLines={4}
                        />

                        <Text style={[styles.label, { color: colors.text, marginTop: 16 }]}>Add Photos (optional, up to 4)</Text>
                        <View style={styles.imageRow}>
                            {images.map((uri, index) => (
                                <View key={index} style={styles.imageWrap}>
                                    <Image source={{ uri }} style={styles.imagePreview} />
                                    <TouchableOpacity style={styles.removeBtn} onPress={() => removeImage(index)}>
                                        <Ionicons name="close-circle" size={20} color="#EF4444" />
                                    </TouchableOpacity>
                                </View>
                            ))}
                            {images.length < 4 && (
                                <TouchableOpacity style={[styles.addImageBtn, { borderColor: colors.border, backgroundColor: colors.card }]} onPress={pickImage}>
                                    <Ionicons name="camera-outline" size={24} color={colors.textSecondary} />
                                </TouchableOpacity>
                            )}
                        </View>

                        <TouchableOpacity
                            style={[styles.submitButton, submitting && { opacity: 0.6 }]}
                            onPress={handleSubmit}
                            disabled={submitting}
                        >
                            {submitting ? <ActivityIndicator color="#fff" /> : <Text style={styles.submitText}>Submit Request</Text>}
                        </TouchableOpacity>
                    </ScrollView>
                </View>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    overlay: { flex: 1, justifyContent: "flex-end", backgroundColor: "rgba(0,0,0,0.4)" },
    container: { maxHeight: "85%", borderTopLeftRadius: 24, borderTopRightRadius: 24 },
    header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", padding: 18, borderBottomWidth: 1 },
    title: { fontSize: 18, fontWeight: "700" },
    label: { fontSize: 14, fontWeight: "600", marginBottom: 8 },
    input: { borderWidth: 1, borderRadius: 12, padding: 14, fontSize: 14, minHeight: 100, textAlignVertical: "top" },
    imageRow: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
    imageWrap: { position: "relative" },
    imagePreview: { width: 70, height: 70, borderRadius: 10 },
    removeBtn: { position: "absolute", top: -8, right: -8, backgroundColor: "#fff", borderRadius: 11 },
    addImageBtn: { width: 70, height: 70, borderRadius: 10, borderWidth: 1, borderStyle: "dashed", justifyContent: "center", alignItems: "center" },
    submitButton: { backgroundColor: "#eab308", paddingVertical: 14, borderRadius: 12, alignItems: "center", marginTop: 24 },
    submitText: { color: "#fff", fontSize: 15, fontWeight: "700" },
});