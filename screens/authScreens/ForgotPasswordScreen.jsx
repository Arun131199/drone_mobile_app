import { errorText } from "../../utils/errorText";
import { useEffect, useState } from "react";
import { View, Text, TextInput, StyleSheet, Alert, KeyboardAvoidingView, Platform, ActivityIndicator } from "react-native";
import {
    TrackedTouchableOpacity as TouchableOpacity,
    trackAction,
} from "../../components/TrackedTouchable";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { sendForgotPasswordOtp, resetPassword, verifyOtpCode } from "../../service/authApi";

export default function ForgotPasswordScreen() {
    const navigation = useNavigation();
    const [step, setStep] = useState(1); // 1: email, 2: otp+newPassword
    const [email, setEmail] = useState("");
    const [otp, setOtp] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [resendCooldown, setResendCooldown] = useState(0);
    const [otpExpiry, setOtpExpiry] = useState(0);
    const [otpVerified, setOtpVerified] = useState(false);
    const [verifyingOtp, setVerifyingOtp] = useState(false);

    const handleSendOtp = async () => {
        if (!email || !email.includes("@")) {
            Alert.alert("Invalid Email", "Please enter a valid email address");
            return;
        }
        setLoading(true);
        try {
            const res = await sendForgotPasswordOtp(email);
            setLoading(false);
            if (res?.success) {
                setStep(2);
                setResendCooldown(30);
                setOtpExpiry(60);
            } else {
                Alert.alert("Error", res?.message || "Failed to send OTP");
            }
        } catch (error) {
            setLoading(false);
            Alert.alert("Error", errorText(error, "Failed to send OTP. Please check the email and try again."));
        }
    };

    const handleVerifyOtp = async () => {
        if (!otp || otp.length < 4) {
            Alert.alert("Invalid OTP", "Please enter the OTP sent to your email");
            return;
        }

        setVerifyingOtp(true);
        try {
            const res = await verifyOtpCode(email, otp, "EMAIL");
            setVerifyingOtp(false);

            if (res?.success) {
                setOtpVerified(true);
            } else {
                Alert.alert("Invalid OTP", res?.message || "Please enter a valid OTP");
            }
        } catch (error) {
            setVerifyingOtp(false);
            Alert.alert("Error", errorText(error, "Invalid OTP. Please try again."));
        }
    };

    const handleResetPassword = async () => {
        if (!otp || otp.length < 4) {
            Alert.alert("Invalid OTP", "Please enter the OTP sent to your email");
            return;
        }
        if (newPassword.length < 6) {
            Alert.alert("Weak Password", "Password must be at least 6 characters");
            return;
        }
        if (newPassword !== confirmPassword) {
            Alert.alert("Mismatch", "Passwords do not match");
            return;
        }

        setLoading(true);
        try {
            const res = await resetPassword(email, otp, newPassword);
            setLoading(false);
            if (res?.success) {
                Alert.alert("Success", "Your password has been reset successfully. Please login with your new password.", [
                    {
                        text: "OK",
                        onPress: trackAction("password_reset_success_dismiss", () =>
                            navigation.navigate("Login")
                        ),
                    }
                ]);
            } else {
                Alert.alert("Error", res?.message || "Failed to reset password");
            }
        } catch (error) {
            setLoading(false);
            Alert.alert("Error", errorText(error, "Failed to reset password. Please try again."));
        }
    };

    const handleResendOtp = async () => {
        if (resendCooldown > 0) return;
        setLoading(true);
        try {
            const res = await sendForgotPasswordOtp(email);
            setLoading(false);
            if (res?.success) {
                setResendCooldown(30);
                setOtpExpiry(60);
                setOtpVerified(false);
                Alert.alert("OTP Sent", "A new verification code has been sent to your email.");
            } else {
                Alert.alert("Error", res?.message || "Failed to resend OTP");
            }
        } catch (error) {
            setLoading(false);
            Alert.alert("Error", errorText(error, "Failed to resend OTP. Please try again."));
        }
    };

    useEffect(() => {
        if (resendCooldown <= 0) return;
        const timer = setInterval(() => {
            setResendCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
        }, 1000);
        return () => clearInterval(timer);
    }, [resendCooldown]);

    useEffect(() => {
        if (otpExpiry <= 0) return;
        const timer = setInterval(() => {
            setOtpExpiry((prev) => (prev <= 1 ? 0 : prev - 1));
        }, 1000);
        return () => clearInterval(timer);
    }, [otpExpiry]);

    return (
        <SafeAreaView style={styles.container}>
            <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <Ionicons name="chevron-back" size={26} color="#1F2937" />
                </TouchableOpacity>

                <View style={styles.content}>
                    <Ionicons name="lock-open-outline" size={60} color="#eab308" style={{ alignSelf: "center", marginBottom: 20 }} />
                    <Text style={styles.title}>Forgot Password?</Text>
                    <Text style={styles.subtitle}>
                        {step === 1
                            ? "Enter your registered email address to receive a verification code"
                            : `Enter the code sent to ${email} and set a new password`}
                    </Text>

                    {step === 1 ? (
                        <>
                            <TextInput
                                style={styles.input}
                                placeholder="Email Address"
                                placeholderTextColor="#9CA3AF"
                                value={email}
                                onChangeText={setEmail}
                                keyboardType="email-address"
                                autoCapitalize="none"
                            />
                            <TouchableOpacity style={styles.button} onPress={handleSendOtp} disabled={loading}>
                                {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Send Verification Code</Text>}
                            </TouchableOpacity>
                        </>
                    ) : (
                        <>
                            <TextInput
                                style={[styles.input, otpVerified && styles.inputVerified]}
                                placeholder="Enter OTP"
                                placeholderTextColor="#9CA3AF"
                                value={otp}
                                onChangeText={(text) => { setOtp(text); setOtpVerified(false); }}
                                keyboardType="number-pad"
                                maxLength={6}
                                editable={!otpVerified}
                            />

                            {!otpVerified && (
                                <>
                                    <Text style={styles.expiryText}>
                                        {otpExpiry > 0
                                            ? `OTP expires in ${Math.floor(otpExpiry / 60)}:${String(otpExpiry % 60).padStart(2, "0")}`
                                            : "OTP expired. Please resend."}
                                    </Text>

                                    <TouchableOpacity
                                        onPress={handleResendOtp}
                                        disabled={resendCooldown > 0 || loading}
                                        style={styles.resendContainer}
                                    >
                                        <Text style={[styles.resendText, (resendCooldown > 0 || loading) && styles.resendTextDisabled]}>
                                            {resendCooldown > 0 ? `Resend OTP in ${resendCooldown}s` : "Resend OTP"}
                                        </Text>
                                    </TouchableOpacity>
                                </>
                            )}

                            {!otpVerified ? (
                                <TouchableOpacity style={styles.button} onPress={handleVerifyOtp} disabled={verifyingOtp}>
                                    {verifyingOtp ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Verify OTP</Text>}
                                </TouchableOpacity>
                            ) : (
                                <>
                                    <View style={styles.verifiedBanner}>
                                        <Ionicons name="checkmark-circle" size={18} color="#10B981" />
                                        <Text style={styles.verifiedBannerText}>OTP Verified</Text>
                                    </View>

                                    <TextInput
                                        style={styles.input}
                                        placeholder="New Password"
                                        placeholderTextColor="#9CA3AF"
                                        value={newPassword}
                                        onChangeText={setNewPassword}
                                        secureTextEntry
                                    />
                                    <TextInput
                                        style={styles.input}
                                        placeholder="Confirm New Password"
                                        placeholderTextColor="#9CA3AF"
                                        value={confirmPassword}
                                        onChangeText={setConfirmPassword}
                                        secureTextEntry
                                    />
                                    <TouchableOpacity style={styles.button} onPress={handleResetPassword} disabled={loading}>
                                        {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Reset Password</Text>}
                                    </TouchableOpacity>
                                </>
                            )}

                            <TouchableOpacity onPress={() => { setStep(1); setResendCooldown(0); setOtpExpiry(0); setOtpVerified(false); }} style={{ marginTop: 16 }}>
                                <Text style={{ color: "#6B7280", textAlign: "center" }}>Change email address</Text>
                            </TouchableOpacity>
                        </>
                    )}
                </View>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: "#F8FAFC" },
    backButton: { margin: 16, width: 44, height: 44, borderRadius: 22, backgroundColor: "#FFFFFF", justifyContent: "center", alignItems: "center" },
    content: { paddingHorizontal: 24, paddingTop: 20 },
    title: { fontSize: 24, fontWeight: "700", color: "#1F2937", textAlign: "center", marginBottom: 8 },
    subtitle: { fontSize: 14, color: "#6B7280", textAlign: "center", marginBottom: 32, lineHeight: 20 },
    input: {
        borderWidth: 1,
        borderColor: "#E5E7EB",
        borderRadius: 12,
        paddingHorizontal: 16,
        paddingVertical: 14,
        fontSize: 15,
        color: "#1F2937",
        backgroundColor: "#fff",
        marginBottom: 14,
    },
    button: { backgroundColor: "#eab308", paddingVertical: 15, borderRadius: 12, alignItems: "center", marginTop: 8 },
    buttonText: { color: "#fff", fontSize: 16, fontWeight: "700" },
    expiryText: {
        textAlign: "center",
        fontSize: 13,
        color: "#EF4444",
        marginTop: -6,
        marginBottom: 6,
        fontWeight: "500",
    },
    resendContainer: {
        alignItems: "center",
        marginBottom: 14,
    },
    resendText: {
        color: "#eab308",
        fontWeight: "600",
        fontSize: 14,
    },
    resendTextDisabled: {
        color: "#9CA3AF",
    },

    inputVerified: {
        borderColor: "#10B981",
        backgroundColor: "#F0FDF4",
    },
    verifiedBanner: {
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
        backgroundColor: "#F0FDF4",
        paddingVertical: 10,
        paddingHorizontal: 14,
        borderRadius: 10,
        marginBottom: 14,
        alignSelf: "flex-start",
    },
    verifiedBannerText: {
        color: "#10B981",
        fontWeight: "600",
        fontSize: 13,
    },
});