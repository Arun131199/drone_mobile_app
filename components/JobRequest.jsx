import React, { useState } from "react";
import {
    ActivityIndicator,
    Alert,
    KeyboardAvoidingView,
    Modal,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { requestJobApi } from "../service/jobs";
import { errorText } from "../utils/errorText";
import pickPdfResume from "../utils/pickPdfResume";
import { accountMobile } from "../utils/mobile";

/** "Can't find your job?" card on the Jobs page, with the form it opens. The team sees it in Jobs > Job Requests. */
export default function JobRequest({ user, style }) {
    const insets = useSafeAreaInsets();
    const [open, setOpen] = useState(false);
    const [form, setForm] = useState({});
    const [resume, setResume] = useState(null);
    const [sending, setSending] = useState(false);

    const set = (key) => (value) => setForm((now) => ({ ...now, [key]: value }));

    const openForm = () => {
        // Keeps what was typed if the form was closed by mistake
        setForm((now) => ({
            jobWanted: "",
            message: "",
            name: user?.name || "",
            email: user?.email || "",
            mobileNumber: accountMobile(user),
            ...now,
        }));
        setOpen(true);
    };

    const close = () => {
        if (!sending) setOpen(false);
    };

    const send = async () => {
        const problem =
            (!form.jobWanted.trim() && "Please enter the job you want.") ||
            (!form.name.trim() && "Please enter your full name.") ||
            (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email.trim()) && "Please enter a valid email address.") ||
            (!/^\d{10,15}$/.test(form.mobileNumber.replace(/\D/g, "")) && "Please enter a valid mobile number.") ||
            (!form.message.trim() && "Please write a short message.") ||
            (!resume && "Please attach your resume in PDF format.");
        if (problem) {
            Alert.alert("Check your details", problem);
            return;
        }

        setSending(true);
        try {
            await requestJobApi({ ...form, resumeFile: resume });
            setOpen(false);
            setForm({});
            setResume(null);
            Alert.alert("Request sent", "Our team will contact you when we have a job for you.");
        } catch (e) {
            Alert.alert("Could not send", errorText(e, "Please try again"));
        } finally {
            setSending(false);
        }
    };

    const field = (key, label, placeholder, props) => (
        <>
            <Text style={styles.label}>{label} *</Text>
            <TextInput
                value={form[key] ?? ""}
                onChangeText={set(key)}
                placeholder={placeholder}
                placeholderTextColor="#9ca3af"
                accessibilityLabel={label}
                style={[styles.input, props?.multiline && styles.message]}
                {...props}
            />
        </>
    );

    return (
        <>
            <View style={[styles.card, style]}>
                <View style={styles.cardIcon}>
                    <Ionicons name="mail-unread-outline" size={24} color="#854D0E" />
                </View>
                <View style={{ flex: 1 }}>
                    <Text style={styles.cardTitle}>Can't find your job?</Text>
                    <Text style={styles.cardText}>Tell us the job you want. Our team will contact you.</Text>
                </View>
                <TouchableOpacity
                    onPress={openForm}
                    style={styles.cardButton}
                    activeOpacity={0.8}
                    accessibilityRole="button"
                    accessibilityLabel="Request a job"
                >
                    <Text style={styles.cardButtonText}>Request</Text>
                </TouchableOpacity>
            </View>

            <Modal visible={open} transparent animationType="slide" onRequestClose={close}>
                <KeyboardAvoidingView behavior="padding" style={styles.backdrop}>
                    <View style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, 16) }]}>
                        <View style={styles.grabber} />
                        <View style={styles.header}>
                            <View style={{ flex: 1 }}>
                                <Text style={styles.eyebrow}>JOB REQUEST</Text>
                                <Text style={styles.title}>Tell us the job you want</Text>
                            </View>
                            <TouchableOpacity
                                onPress={close}
                                hitSlop={10}
                                style={styles.close}
                                accessibilityRole="button"
                                accessibilityLabel="Close"
                            >
                                <Ionicons name="close" size={18} color="#111827" />
                            </TouchableOpacity>
                        </View>

                        <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
                            {field("jobWanted", "Job you want", "e.g. Drone Pilot (Agriculture)", { maxLength: 150 })}
                            {field("name", "Full name", "Enter your full name", { maxLength: 150 })}
                            {field("email", "Email", "you@example.com", {
                                maxLength: 150,
                                keyboardType: "email-address",
                                autoCapitalize: "none",
                            })}
                            {field("mobileNumber", "Mobile", "10-digit mobile number", { maxLength: 20, keyboardType: "phone-pad" })}
                            {field("message", "Message", "Your experience, and where you want to work", {
                                maxLength: 2000,
                                multiline: true,
                            })}

                            <Text style={styles.label}>Resume (PDF) *</Text>
                            <TouchableOpacity
                                onPress={async () => {
                                    const file = await pickPdfResume();
                                    if (file) setResume(file);
                                }}
                                style={styles.resume}
                                activeOpacity={0.8}
                                accessibilityRole="button"
                                accessibilityLabel="Attach resume"
                            >
                                <Ionicons name={resume ? "document-text" : "attach"} size={22} color="#b45309" />
                                <View style={{ flex: 1 }}>
                                    <Text style={styles.resumeName} numberOfLines={1}>
                                        {resume?.name || "Attach resume"}
                                    </Text>
                                    <Text style={styles.resumeHint}>{resume ? "Tap to change" : "PDF only"} · max 5MB</Text>
                                </View>
                                {resume && <Ionicons name="checkmark-circle" size={20} color="#10B981" />}
                            </TouchableOpacity>
                        </ScrollView>

                        <View style={styles.actions}>
                            <TouchableOpacity onPress={close} style={styles.cancel} activeOpacity={0.8} accessibilityRole="button">
                                <Text style={styles.cancelText}>Cancel</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                onPress={send}
                                disabled={sending}
                                style={[styles.send, sending && { opacity: 0.7 }]}
                                activeOpacity={0.85}
                                accessibilityRole="button"
                                accessibilityLabel="Send request"
                            >
                                {sending ? <ActivityIndicator size="small" color="#fff" /> : <Text style={styles.sendText}>Send request</Text>}
                            </TouchableOpacity>
                        </View>
                    </View>
                </KeyboardAvoidingView>
            </Modal>
        </>
    );
}

const styles = StyleSheet.create({
    card: {
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        backgroundColor: "#FFFBEB",
        borderWidth: 1.5,
        borderColor: "#FCD34D",
        borderRadius: 18,
        padding: 14,
    },
    cardIcon: {
        width: 44,
        height: 44,
        borderRadius: 14,
        backgroundColor: "#FEF3C7",
        alignItems: "center",
        justifyContent: "center",
    },
    cardTitle: { fontSize: 15, fontWeight: "700", color: "#111827" },
    cardText: { fontSize: 12, lineHeight: 16, color: "#6b7280", marginTop: 2 },
    cardButton: { backgroundColor: "#111827", borderRadius: 11, paddingHorizontal: 13, paddingVertical: 11 },
    cardButtonText: { color: "#fff", fontSize: 13, fontWeight: "700" },

    backdrop: { flex: 1, justifyContent: "flex-end", backgroundColor: "rgba(0,0,0,0.55)" },
    sheet: {
        maxHeight: "92%",
        backgroundColor: "#fff",
        borderTopLeftRadius: 26,
        borderTopRightRadius: 26,
        paddingHorizontal: 18,
        paddingTop: 12,
    },
    grabber: { alignSelf: "center", width: 44, height: 4, borderRadius: 3, backgroundColor: "#d1d5db", marginBottom: 10 },
    header: { flexDirection: "row", alignItems: "flex-start", marginBottom: 14 },
    eyebrow: { fontSize: 11, fontWeight: "800", color: "#b45309", letterSpacing: 0.5 },
    title: { fontSize: 20, fontWeight: "800", color: "#111827", marginTop: 2 },
    close: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: "#f3f4f6",
        alignItems: "center",
        justifyContent: "center",
    },
    label: {
        fontSize: 11,
        fontWeight: "700",
        color: "#4b5563",
        textTransform: "uppercase",
        letterSpacing: 0.5,
        marginBottom: 6,
    },
    input: {
        borderWidth: 1.5,
        borderColor: "#e5e7eb",
        borderRadius: 12,
        paddingHorizontal: 14,
        paddingVertical: 12,
        fontSize: 14,
        color: "#111827",
        marginBottom: 14,
    },
    message: { height: 88, textAlignVertical: "top" },
    resume: {
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        borderWidth: 1.5,
        borderStyle: "dashed",
        borderColor: "#eab308",
        backgroundColor: "#fffbeb",
        borderRadius: 12,
        paddingHorizontal: 14,
        paddingVertical: 12,
    },
    resumeName: { fontSize: 13, fontWeight: "700", color: "#111827" },
    resumeHint: { fontSize: 12, color: "#92400e", marginTop: 2 },
    actions: { flexDirection: "row", gap: 10, marginTop: 14 },
    cancel: { height: 48, paddingHorizontal: 20, borderRadius: 12, backgroundColor: "#f3f4f6", justifyContent: "center" },
    cancelText: { fontSize: 14, fontWeight: "700", color: "#111827" },
    send: { flex: 1, height: 48, borderRadius: 12, backgroundColor: "#111827", alignItems: "center", justifyContent: "center" },
    sendText: { fontSize: 14, fontWeight: "700", color: "#fff" },
});
