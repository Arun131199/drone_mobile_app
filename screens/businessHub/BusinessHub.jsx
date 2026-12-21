import { errorText } from "../../utils/errorText";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { useState, useRef } from "react";
import {
    Alert, Animated, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, View, ActivityIndicator } from "react-native";
import { TrackedTouchableOpacity as TouchableOpacity, TrackedPressable as Pressable } from "../../components/TrackedTouchable";
import { SafeAreaView } from "react-native-safe-area-context";
import Toast from "../../components/Toast";
import { createBusinessEnquiryApi } from "../../service/businessHubApi";

const options = [
    {
        id: 1,
        label: "Rent a drone",
        description: "Daily or seasonal fleet rental",
        icon: "airplane-outline",
    },
    {
        id: 2,
        label: "Bulk procurement",
        description: "Institutional quotations",
        icon: "cube-outline",
    },
    {
        id: 3,
        label: "College, corporate & govt projects",
        description: "Labs, training, surveys",
        icon: "business-outline",
    },
];

const ACCENT = "#F5A12D";
const ACCENT_DARK = "#EAB412";

export default function BusinessHub() {
    const navigation = useNavigation();
    const [selectValue, setSelectValue] = useState(null);
    const [details, setDetails] = useState({
        organisation: "",
        requirement: "",
    });
    const [toast, setToast] = useState({ visible: false, message: "", type: "success" });
    const [loading, setLoading] = useState(false);
    const [focusedField, setFocusedField] = useState(null);

    const handleGoBack = () => {
        if (navigation.canGoBack()) navigation.goBack();
    };

    const handleSelectOption = (option) => {
        setSelectValue(option);
    };

    const validate = () => {
        if (!selectValue) {
            setToast({ visible: true, message: "Please select a service type", type: "error" });
            return false;
        }
        if (!details.organisation.trim()) {
            setToast({ visible: true, message: "Please enter your organisation", type: "error" });
            return false;
        }
        if (!details.requirement.trim()) {
            setToast({ visible: true, message: "Please describe your requirement", type: "error" });
            return false;
        }
        return true;
    };

    const handleSubmit = async () => {
        if (!validate()) return;

        setLoading(true);
        try {
            await createBusinessEnquiryApi({
                serviceType: selectValue?.label,
                organisation: details.organisation,
                requirement: details.requirement,
            });

            setToast({
                visible: true,
                message: "Enquiry submitted! Our team will contact you within 24 hours.",
                type: "success",
            });
            setSelectValue(null);
            setDetails({ organisation: "", requirement: "" });
        } catch (err) {
            setToast({
                visible: true,
                message: errorText(err, "Failed to send enquiry. Please try again."),
                type: "error",
            });
        } finally {
            setLoading(false);
        }
    };

    const isFormValid =
        selectValue && details.organisation.trim() && details.requirement.trim();

    return (
        <SafeAreaView edges={["top", "left", "right"]} style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity style={styles.backButton} onPress={handleGoBack}>
                    <Ionicons name="chevron-back" size={22} color="#1A1A1A" />
                </TouchableOpacity>
                <View style={styles.headerTextContainer}>
                    <Text style={styles.headerText}>Business Hub</Text>
                    <Text style={styles.headerSubtext}>Partner with us</Text>
                </View>
                <View style={styles.headerBadge}>
                    <Ionicons name="briefcase-outline" size={18} color={ACCENT_DARK} />
                </View>
            </View>

            <KeyboardAvoidingView
                style={{ flex: 1 }}
                behavior={Platform.OS === "android" ? "padding" : undefined}
                keyboardVerticalOffset={Platform.OS === "android" ? 24 : 0}
            >
                <ScrollView
                    contentContainerStyle={styles.scrollContent}
                    showsVerticalScrollIndicator={false}
                    keyboardShouldPersistTaps="handled"
                >
                    {/* Hero Text */}
                    <View style={styles.heroSection}>
                        <Text style={styles.heroTitle}>What can we help you with?</Text>
                        <Text style={styles.heroSubtitle}>
                            For farms, FPOs, companies, colleges and government projects.
                        </Text>
                    </View>

                    {/* Options */}
                    <View style={styles.choose}>
                        {options.map((value) => {
                            const isSelected = selectValue?.id === value.id;
                            return (
                                <Pressable
                                    key={value.id}
                                    onPress={() => handleSelectOption(value)}
                                    style={({ pressed }) => [
                                        styles.card,
                                        isSelected && styles.selectedCard,
                                        pressed && styles.cardPressed,
                                    ]}
                                >
                                    <View
                                        style={[
                                            styles.iconWrapper,
                                            isSelected && styles.iconWrapperSelected,
                                        ]}
                                    >
                                        <Ionicons
                                            name={value.icon}
                                            size={22}
                                            color={isSelected ? "#fff" : ACCENT_DARK}
                                        />
                                    </View>
                                    <View style={styles.textContainer}>
                                        <Text
                                            style={[
                                                styles.title,
                                                isSelected && styles.titleSelected,
                                            ]}
                                        >
                                            {value.label}
                                        </Text>
                                        <Text style={styles.description}>
                                            {value.description}
                                        </Text>
                                    </View>
                                    <View>
                                        <Ionicons
                                            name={
                                                isSelected
                                                    ? "checkmark-circle"
                                                    : "ellipse-outline"
                                            }
                                            size={22}
                                            color={isSelected ? ACCENT : "#D1D5DB"}
                                        />
                                    </View>
                                </Pressable>
                            );
                        })}
                    </View>

                    {/* Details Form */}
                    <View style={styles.detailSection}>
                        <View style={styles.sectionHeader}>
                            <View style={styles.sectionDot} />
                            <Text style={styles.sectionTitle}>Your Details</Text>
                        </View>

                        <View style={styles.organisation}>
                            <Text style={styles.labelText}>Organisation</Text>
                            <View
                                style={[
                                    styles.inputWrapper,
                                    focusedField === "organisation" && styles.inputWrapperFocused,
                                ]}
                            >
                                <Ionicons
                                    name="business-outline"
                                    size={18}
                                    color={focusedField === "organisation" ? ACCENT : "#9CA3AF"}
                                    style={styles.inputIcon}
                                />
                                <TextInput
                                    placeholder="Company, FPO, college or department"
                                    placeholderTextColor="#9CA3AF"
                                    onChangeText={(e) =>
                                        setDetails((prev) => ({ ...prev, organisation: e }))
                                    }
                                    value={details.organisation}
                                    onFocus={() => setFocusedField("organisation")}
                                    onBlur={() => setFocusedField(null)}
                                    style={styles.textinput}
                                />
                            </View>
                        </View>

                        <View style={styles.organisation}>
                            <Text style={styles.labelText}>Requirement</Text>
                            <View
                                style={[
                                    styles.inputWrapper,
                                    styles.textareaWrapper,
                                    focusedField === "requirement" && styles.inputWrapperFocused,
                                ]}
                            >
                                <TextInput
                                    multiline
                                    numberOfLines={5}
                                    value={details.requirement}
                                    placeholder="Quantity, location, address, timeline..."
                                    placeholderTextColor="#9CA3AF"
                                    textAlignVertical="top"
                                    onChangeText={(e) =>
                                        setDetails((prev) => ({ ...prev, requirement: e }))
                                    }
                                    onFocus={() => setFocusedField("requirement")}
                                    onBlur={() => setFocusedField(null)}
                                    style={[styles.textinput, styles.textArea]}
                                />
                            </View>
                        </View>
                    </View>

                    {/* Submit */}
                    <TouchableOpacity
                        style={[
                            styles.submitButton,
                            !isFormValid && styles.submitButtonDisabled,
                        ]}
                        onPress={handleSubmit}
                        disabled={loading}
                        activeOpacity={0.85}
                    >
                        {loading ? (
                            <ActivityIndicator color="#fff" />
                        ) : (
                            <>
                                <Text style={styles.btnText}>Send Enquiry</Text>
                                <Ionicons name="arrow-forward" size={18} color="#fff" />
                            </>
                        )}
                    </TouchableOpacity>

                    <Text style={styles.footerNote}>
                        <Ionicons name="lock-closed-outline" size={12} color="#9CA3AF" /> Your
                        information is safe with us.
                    </Text>
                </ScrollView>
            </KeyboardAvoidingView>

            <Toast
                visible={toast.visible}
                message={toast.message}
                type={toast.type}
                onHide={() => setToast((prev) => ({ ...prev, visible: false }))}
            />
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#F9FAFB",
    },
    header: {
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 16,
        paddingVertical: 14,
        gap: 12,
        backgroundColor: "#FFFFFF",
        borderBottomWidth: 1,
        borderBottomColor: "#F1F1F1",
    },
    backButton: {
        backgroundColor: "#F3F4F6",
        padding: 8,
        borderRadius: 100,
        justifyContent: "center",
        alignItems: "center",
    },
    headerTextContainer: {
        flex: 1,
    },
    headerText: {
        fontSize: 18,
        fontWeight: "800",
        color: "#1A1A1A",
    },
    headerSubtext: {
        fontSize: 12,
        color: "#6B7280",
        marginTop: 1,
    },
    headerBadge: {
        width: 38,
        height: 38,
        borderRadius: 19,
        backgroundColor: "#FFF7E6",
        justifyContent: "center",
        alignItems: "center",
    },
    scrollContent: {
        padding: 16,
        paddingBottom: 32,
        gap: 16,
    },
    heroSection: {
        gap: 6,
    },
    heroTitle: {
        fontSize: 22,
        fontWeight: "800",
        color: "#111827",
        letterSpacing: -0.5,
    },
    heroSubtitle: {
        fontSize: 13.5,
        color: "#6B7280",
        lineHeight: 20,
    },
    choose: {
        gap: 12,
    },
    card: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#FFFFFF",
        borderWidth: 1.5,
        borderColor: "#EDEFF3",
        borderRadius: 18,
        padding: 16,
        minHeight: 78,
        gap: 14,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.03,
        shadowRadius: 6,
        elevation: 1,
    },
    cardPressed: {
        transform: [{ scale: 0.985 }],
        opacity: 0.95,
    },
    selectedCard: {
        borderColor: ACCENT,
        backgroundColor: "#FFFDF7",
        shadowOpacity: 0.08,
        shadowColor: ACCENT,
        elevation: 2,
    },
    iconWrapper: {
        width: 42,
        height: 42,
        borderRadius: 12,
        backgroundColor: "#FFF7E6",
        justifyContent: "center",
        alignItems: "center",
    },
    iconWrapperSelected: {
        backgroundColor: ACCENT,
    },
    textContainer: {
        flex: 1,
        gap: 3,
    },
    title: {
        fontSize: 15,
        fontWeight: "700",
        color: "#111827",
    },
    titleSelected: {
        color: "#B5730B",
    },
    description: {
        fontSize: 13,
        color: "#6B7280",
    },
    detailSection: {
        backgroundColor: "#FFFFFF",
        borderRadius: 18,
        padding: 16,
        gap: 16,
        borderWidth: 1,
        borderColor: "#EDEFF3",
        marginTop: 4,
    },
    sectionHeader: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
    },
    sectionDot: {
        width: 4,
        height: 16,
        borderRadius: 2,
        backgroundColor: ACCENT,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: "700",
        color: "#111827",
    },
    organisation: {
        gap: 8,
    },
    labelText: {
        fontSize: 14,
        fontWeight: "600",
        color: "#374151",
    },
    inputWrapper: {
        flexDirection: "row",
        alignItems: "center",
        borderRadius: 12,
        borderWidth: 1.5,
        borderColor: "#E5E7EB",
        backgroundColor: "#FAFAFB",
        paddingHorizontal: 12,
        minHeight: 48,
    },
    inputWrapperFocused: {
        borderColor: ACCENT,
        backgroundColor: "#FFFDF7",
    },
    inputIcon: {
        marginRight: 8,
    },
    textinput: {
        flex: 1,
        fontSize: 14,
        color: "#111827",
        paddingVertical: 10,
    },
    textareaWrapper: {
        alignItems: "flex-start",
        paddingVertical: 8,
        minHeight: 120,
    },
    textArea: {
        minHeight: 100,
        paddingTop: 8,
    },
    submitButton: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        paddingVertical: 16,
        borderRadius: 14,
        backgroundColor: ACCENT_DARK,
        shadowColor: ACCENT_DARK,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 4,
        marginTop: 4,
    },
    submitButtonDisabled: {
        backgroundColor: "#FCD978",
        shadowOpacity: 0.1,
        elevation: 1,
    },
    btnText: {
        fontSize: 15,
        fontWeight: "700",
        color: "#FFFFFF",
        letterSpacing: 0.2,
    },
    footerNote: {
        textAlign: "center",
        fontSize: 11.5,
        color: "#9CA3AF",
        marginTop: 4,
    },
});