import { errorText } from "../../utils/errorText";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { useState } from "react";
import {
    Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { TrackedTouchableOpacity as TouchableOpacity } from "../../components/TrackedTouchable";

import { SafeAreaView } from "react-native-safe-area-context";
import Toast from "../../components/Toast";
import { createRepairRequestApi } from "../../service/repairApi";

const MODELS = [
    { label: "Agri Sprayer 10L", icon: "leaf-outline" },
    { label: "Mapping Quad", icon: "map-outline" },
    { label: "FPV", icon: "videocam-outline" },
    { label: "Other", icon: "ellipsis-horizontal-circle-outline" },
];

const PROBLEMS = [
    { label: "Motor", icon: "settings-outline" },
    { label: "Battery", icon: "battery-half-outline" },
    { label: "GPS/Compass", icon: "navigate-outline" },
    { label: "ESC", icon: "flash-outline" },
    { label: "Flight Controller", icon: "hardware-chip-outline" },
    { label: "Crash Damage", icon: "warning-outline" },
    { label: "Other", icon: "ellipsis-horizontal-circle-outline" },
];

const SERVICE_METHODS = [
    { label: "Door Step", icon: "home-outline", desc: "Technician visits you" },
    { label: "Pickup", icon: "cube-outline", desc: "We collect & return" },
    { label: "Walk-in", icon: "walk-outline", desc: "Visit our center" },
];

export default function RepairDrone() {
    const navigation = useNavigation();
    const [selectedModel, setSelectedModel] = useState("");
    const [selectedProblem, setSelectedProblem] = useState("");
    // What the customer typed after choosing "Other"
    const [otherModel, setOtherModel] = useState("");
    const [otherProblem, setOtherProblem] = useState("");
    const [description, setDescription] = useState("");
    const [serviceMethod, setServiceMethod] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const handleBack = () => {
        if (navigation.canGoBack()) navigation.goBack();
    };

    const droneModel = selectedModel === "Other" ? otherModel.trim() : selectedModel;
    const problemType = selectedProblem === "Other" ? otherProblem.trim() : selectedProblem;
    const complete = Boolean(droneModel && problemType && serviceMethod);

    const handleSubmit = async () => {
        if (submitting) return;
        if ((selectedModel === "Other" && !droneModel) || (selectedProblem === "Other" && !problemType)) {
            Toast.alert(
                "Missing details",
                !droneModel ? "Please type your drone model." : "Please type what the problem is."
            );
            return;
        }
        if (!complete) {
            Toast.alert(
                "Missing details",
                "Please select a drone model, problem, and service method."
            );
            return;
        }

        setSubmitting(true);
        try {
            const created = await createRepairRequestApi({
                droneModel,
                problemType,
                description,
                serviceMethod,
            });

            setSelectedModel("");
            setSelectedProblem("");
            setOtherModel("");
            setOtherProblem("");
            setDescription("");
            setServiceMethod("");

            Alert.alert(
                "Request Submitted",
                `Request #${created.id}\nModel: ${created.droneModel}\nProblem: ${created.problemType}\nService: ${created.serviceMethod}\n\nWe'll get back to you with an estimate shortly.`
            );
        } catch (e) {
            Toast.alert("Submission Failed", errorText(e, "Please try again"));
        } finally {
            setSubmitting(false);
        }
    };

    const renderChip = (item, isSelected, onPress) => (
        <TouchableOpacity
            key={item.label}
            activeOpacity={0.7}
            onPress={onPress}
            style={[styles.chip, isSelected && styles.chipSelected]}
        >
            <Ionicons
                name={item.icon}
                size={18}
                color={isSelected ? "#B45309" : "#6B7280"}
                style={{ marginRight: 6 }}
            />
            <Text style={[styles.chipText, isSelected && styles.chipTextSelected]}>
                {item.label}
            </Text>
        </TouchableOpacity>
    );

    const renderOtherInput = (placeholder, value, onChange) => (
        <TextInput
            placeholder={placeholder}
            placeholderTextColor="#9CA3AF"
            value={value}
            onChangeText={onChange}
            maxLength={100}
            style={styles.otherInput}
        />
    );

    return (
        <SafeAreaView edges={["top", "left", "right"]} style={styles.container}>
            {/* Header */}
            <View style={styles.heading}>
                <TouchableOpacity
                    onPress={handleBack}
                    hitSlop={12}
                    style={styles.backBtn}
                    activeOpacity={0.7}
                >
                    <Ionicons name="arrow-back-outline" size={24} color="#111827" />
                </TouchableOpacity>
                <View style={{ flex: 1 }}>
                    <Text style={styles.title}>Repair & Maintenance</Text>
                    <Text style={styles.subtitle}>Get a quick estimate for your drone</Text>
                </View>
            </View>

            <KeyboardAvoidingView
                behavior={Platform.OS === "ios" ? "padding" : undefined}
                style={{ flex: 1 }}
            >
                <ScrollView
                    contentContainerStyle={{ padding: 16, paddingBottom: 120 }}
                    showsVerticalScrollIndicator={false}
                    keyboardShouldPersistTaps="handled"
                >
                    {/* Model */}
                    <View style={styles.section}>
                        <View style={styles.sectionHeader}>
                            <View style={styles.stepBadge}>
                                <Text style={styles.stepBadgeText}>1</Text>
                            </View>
                            <Text style={styles.sectionTitle}>Select your drone model</Text>
                        </View>
                        <View style={styles.chipRow}>
                            {MODELS.map((m) =>
                                renderChip(m, selectedModel === m.label, () =>
                                    setSelectedModel(m.label)
                                )
                            )}
                        </View>
                        {selectedModel === "Other" &&
                            renderOtherInput("Type your drone model, e.g. DJI Mini 4", otherModel, setOtherModel)}
                    </View>

                    {/* Problem */}
                    <View style={styles.section}>
                        <View style={styles.sectionHeader}>
                            <View style={styles.stepBadge}>
                                <Text style={styles.stepBadgeText}>2</Text>
                            </View>
                            <Text style={styles.sectionTitle}>What's the issue?</Text>
                        </View>
                        <View style={styles.chipRow}>
                            {PROBLEMS.map((p) =>
                                renderChip(p, selectedProblem === p.label, () =>
                                    setSelectedProblem(p.label)
                                )
                            )}
                        </View>
                        {selectedProblem === "Other" &&
                            renderOtherInput("Type the problem, e.g. Remote not connecting", otherProblem, setOtherProblem)}
                    </View>

                    {/* Description */}
                    <View style={styles.section}>
                        <View style={styles.sectionHeader}>
                            <View style={styles.stepBadge}>
                                <Text style={styles.stepBadgeText}>3</Text>
                            </View>
                            <Text style={styles.sectionTitle}>Describe the problem</Text>

                        </View>
                        <TextInput
                            multiline
                            maxLength={500}
                            placeholder="e.g. Motor 3 stops mid-flight, drone drifts left..."
                            placeholderTextColor="#9CA3AF"
                            value={description}
                            onChangeText={setDescription}
                            style={styles.textArea}
                            textAlignVertical="top"

                        />
                        <Text style={styles.charCount}>{description.length} / 500</Text>
                    </View>

                    {/* Service Method */}
                    <View style={styles.section}>
                        <View style={styles.sectionHeader}>
                            <View style={styles.stepBadge}>
                                <Text style={styles.stepBadgeText}>4</Text>
                            </View>
                            <Text style={styles.sectionTitle}>Service method</Text>
                        </View>
                        <View style={{ gap: 10 }}>
                            {SERVICE_METHODS.map((s) => {
                                const isSelected = serviceMethod === s.label;
                                return (
                                    <TouchableOpacity
                                        key={s.label}
                                        activeOpacity={0.7}
                                        onPress={() => setServiceMethod(s.label)}
                                        style={[
                                            styles.serviceCard,
                                            isSelected && styles.serviceCardSelected,
                                        ]}
                                    >
                                        <View
                                            style={[
                                                styles.serviceIconWrap,
                                                isSelected && styles.serviceIconWrapSelected,
                                            ]}
                                        >
                                            <Ionicons
                                                name={s.icon}
                                                size={22}
                                                color={isSelected ? "#B45309" : "#6B7280"}
                                            />
                                        </View>
                                        <View style={{ flex: 1 }}>
                                            <Text
                                                style={[
                                                    styles.serviceLabel,
                                                    isSelected && { color: "#92400E" },
                                                ]}
                                            >
                                                {s.label}
                                            </Text>
                                            <Text style={styles.serviceDesc}>{s.desc}</Text>
                                        </View>
                                        <Ionicons
                                            name={
                                                isSelected
                                                    ? "radio-button-on"
                                                    : "radio-button-off"
                                            }
                                            size={22}
                                            color={isSelected ? "#EAB308" : "#D1D5DB"}
                                        />
                                    </TouchableOpacity>
                                );
                            })}
                        </View>
                    </View>
                </ScrollView>

                {/* Sticky Footer CTA */}
                <View style={styles.footer}>
                    <TouchableOpacity
                        activeOpacity={0.85}
                        onPress={handleSubmit}
                        style={[
                            styles.ctaButton,
                            (!complete || submitting) && styles.ctaDisabled,
                        ]}
                    >
                        <Ionicons name="construct-outline" size={20} color="#111827" />
                        <Text style={styles.ctaText}>{submitting ? "Sending..." : "Request Repair Estimate"}</Text>
                    </TouchableOpacity>
                </View>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: "#F9FAFB" },

    // Header
    heading: {
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
        paddingHorizontal: 12,
        paddingVertical: 14,
        backgroundColor: "#EAB412",
        borderBottomLeftRadius: 20,
        borderBottomRightRadius: 20,
    },
    backBtn: {
        width: 40,
        height: 40,
        alignItems: "center",
        justifyContent: "center",
        borderRadius: 20,
        backgroundColor: "rgba(255,255,255,0.35)",
    },
    title: { fontSize: 18, fontWeight: "800", color: "#111827" },
    subtitle: { fontSize: 12, color: "#4B3A00", marginTop: 2 },

    // Sections
    section: {
        backgroundColor: "#FFFFFF",
        borderRadius: 16,
        padding: 16,
        marginBottom: 14,
        borderWidth: 1,
        borderColor: "#F1F1EC",
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.04,
        shadowRadius: 6,
        elevation: 1,
    },
    sectionHeader: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 12,
    },
    stepBadge: {
        width: 22,
        height: 22,
        borderRadius: 11,
        backgroundColor: "#EAB412",
        alignItems: "center",
        justifyContent: "center",
        marginRight: 8,
    },
    stepBadgeText: { fontSize: 11, fontWeight: "800", color: "#111827" },
    sectionTitle: { fontSize: 15, fontWeight: "700", color: "#111827", flex: 1 },
    optionalTag: {
        fontSize: 10,
        color: "#6B7280",
        backgroundColor: "#F3F4F6",
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 6,
        overflow: "hidden",
    },

    // Chips
    chipRow: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
    chip: {
        flexDirection: "row",
        alignItems: "center",
        paddingVertical: 10,
        paddingHorizontal: 14,
        borderRadius: 12,
        borderWidth: 1.5,
        borderColor: "#E5E7EB",
        backgroundColor: "#FFFFFF",
    },
    chipSelected: {
        backgroundColor: "#FEF3C7",
        borderColor: "#EAB412",
    },
    chipText: { fontSize: 13, color: "#374151", fontWeight: "500" },
    chipTextSelected: { color: "#92400E", fontWeight: "700" },

    otherInput: {
        marginTop: 12,
        borderRadius: 12,
        borderWidth: 1.5,
        borderColor: "#EAB412",
        paddingHorizontal: 12,
        paddingVertical: 10,
        fontSize: 14,
        color: "#111827",
        backgroundColor: "#FFFFFF",
    },

    // Text area
    textArea: {
        borderRadius: 12,
        borderWidth: 1,
        borderColor: "#E5E7EB",
        padding: 12,
        minHeight: 110,
        fontSize: 14,
        color: "#111827",
        backgroundColor: "#FAFAFA",
    },
    charCount: {
        alignSelf: "flex-end",
        fontSize: 11,
        color: "#9CA3AF",
        marginTop: 6,
    },

    // Service cards
    serviceCard: {
        flexDirection: "row",
        alignItems: "center",
        padding: 12,
        borderRadius: 14,
        borderWidth: 1.5,
        borderColor: "#E5E7EB",
        backgroundColor: "#FFFFFF",
        gap: 12,
    },
    serviceCardSelected: {
        borderColor: "#EAB412",
        backgroundColor: "#FEF9E7",
    },
    serviceIconWrap: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: "#F3F4F6",
        alignItems: "center",
        justifyContent: "center",
    },
    serviceIconWrapSelected: { backgroundColor: "#FEF3C7" },
    serviceLabel: { fontSize: 14, fontWeight: "700", color: "#111827" },
    serviceDesc: { fontSize: 12, color: "#6B7280", marginTop: 2 },

    // Footer
    footer: {
        position: "absolute",
        bottom: 0,
        left: 0,
        right: 0,
        padding: 16,
        backgroundColor: "#FFFFFF",
        borderTopWidth: 1,
        borderTopColor: "#F1F1EC",
        paddingBottom: Platform.OS === "ios" ? 28 : 16,
    },
    ctaButton: {
        flexDirection: "row",
        justifyContent: "center",
        alignItems: "center",
        gap: 8,
        backgroundColor: "#EAB412",
        paddingVertical: 14,
        borderRadius: 14,
        shadowColor: "#EAB412",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 4,
    },
    ctaDisabled: { opacity: 0.5 },
    ctaText: { fontSize: 15, fontWeight: "800", color: "#111827" },
});