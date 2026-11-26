import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import {
    Image,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
    KeyboardAvoidingView,
    Platform,
    ActivityIndicator,
    Alert,
    ScrollView,
    Modal,
    TextInput
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import * as ImagePicker from "expo-image-picker";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { useDispatch } from "react-redux";
import { loginSuccess } from "../../redux/authSlice";
import { sendOtp, verifyOtp, registerUser } from "../../service/authApi";
import TrackedTouchable from "../../components/TrackedTouchable";
import { Analytics } from "../../service/analytics";

export default function RegisterScreen() {
    const [image, setImage] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [isEmailVerified, setIsEmailVerified] = useState(false);
    const [isMobileVerified, setIsMobileVerified] = useState(false);
    const [otpModalVisible, setOtpModalVisible] = useState(false);
    const [otpTarget, setOtpTarget] = useState("email");
    const [otpInput, setOtpInput] = useState("");
    const [generatedOtp, setGeneratedOtp] = useState("");
    const [isOtpVerifying, setIsOtpVerifying] = useState(false);
    const navigation = useNavigation();
    const [isSendingOtp, setIsSendingOtp] = useState(false);
    const [resendCooldown, setResendCooldown] = useState(0);
    const [otpExpiry, setOtpExpiry] = useState(0);

    const {
        control,
        reset,
        handleSubmit,
        formState: { errors },
        watch,
        setError
    } = useForm({
        defaultValues: {
            name: "",
            email: "",
            mobile: "",
            password: "",
            confirmPassword: "",
            referralCode: ""
        }
    });

    const password = watch("password");
    const dispatch = useDispatch();

    const pickImage = async () => {
        const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!permission.granted) {
            Alert.alert("Permission Denied", "Please allow access to your photo library");
            return;
        }

        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ["images"],
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.8,
        });

        if (!result.canceled) {
            setImage(result.assets[0].uri);
        }
    };

    const generateOtp = () => String(Math.floor(100000 + Math.random() * 900000));

    const openOtpModal = async (target, value) => {
        setIsSendingOtp(true);
        try {
            const otpType = target === "email" ? "EMAIL" : "MOBILE";
            const res = await sendOtp(value, otpType);
            if (res?.success) {
                setOtpTarget(target);
                setOtpInput("");
                setIsOtpVerifying(false);
                setOtpModalVisible(true);
                setResendCooldown(30);
                setOtpExpiry(60);
                Analytics.logEvent("otp_sent", { target });
                Alert.alert("OTP Sent", `A new OTP has been sent to your ${otpTarget === "email" ? "email" : "mobile number"}.`);
            } else {
                Analytics.logEvent("otp_send_failed", { target });
                Alert.alert("Error", res?.message || "Failed to send OTP");
            }
        } catch (error) {
            Analytics.logEvent("otp_send_failed", { target });
            Alert.alert("Error", error?.response?.data?.message || "Failed to send OTP. Please try again.");
        } finally {
            setIsSendingOtp(false);
        }
    };


    const verifyEmail = async (email) => {
        if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            Alert.alert("Error", "Please enter a valid email address first");
            return;
        }
        setOtpTarget("email");
        await openOtpModal("email", email);
    };

    const verifyMobile = async (mobile) => {
        if (!mobile || !/^[6-9]\d{9}$/.test(mobile)) {
            Alert.alert("Error", "Please enter a valid 10-digit mobile number");
            return;
        }
        setOtpTarget("mobile");
        await openOtpModal("mobile", mobile);
    };


    const handleOtpVerify = async () => {
        if (!otpInput.trim()) {
            Alert.alert("Error", "Please enter the OTP");
            return;
        }

        setIsOtpVerifying(true);
        try {
            const identifier = otpTarget === "email" ? watch("email") : watch("mobile");
            const otpType = otpTarget === "email" ? "EMAIL" : "MOBILE";
            const res = await verifyOtp(identifier, otpInput.trim(), otpType);

            if (res?.success) {
                Analytics.logEvent("otp_verified", { target: otpTarget });
                if (otpTarget === "email") {
                    setIsEmailVerified(true);
                    Alert.alert("Success", "Email verified successfully!");
                } else {
                    setIsMobileVerified(true);
                    Alert.alert("Success", "Mobile number verified successfully!");
                }
                setOtpModalVisible(false);
                setOtpInput("");
            } else {
                Analytics.logEvent("otp_verify_failed", { target: otpTarget });
                Alert.alert("Error", res?.message || "Invalid OTP. Please try again.");
            }
        } catch (error) {
            Analytics.logEvent("otp_verify_failed", { target: otpTarget });
            Alert.alert("Error", error?.response?.data?.message || "Invalid OTP. Please try again.");
        } finally {
            setIsOtpVerifying(false);
        }
    };

    const handleResendOtp = async () => {
        if (resendCooldown > 0) return;
        setIsSendingOtp(true);
        try {
            const identifier = otpTarget === "email" ? watch("email") : watch("mobile");
            const otpType = otpTarget === "email" ? "EMAIL" : "MOBILE";
            const res = await sendOtp(identifier, otpType);
            if (res?.success) {
                setResendCooldown(30);
                Alert.alert("OTP Sent", `A new OTP has been sent to your ${otpTarget === "email" ? "email" : "mobile number"}.`);
            } else {
                Alert.alert("Error", res?.message || "Failed to resend OTP");
            }
        } catch (error) {
            Alert.alert("Error", error?.response?.data?.message || "Failed to resend OTP. Please try again.");
        } finally {
            setIsSendingOtp(false);
        }
    };

    const onSubmit = async (data) => {
        if (!isEmailVerified) {
            Alert.alert("Error", "Please verify your email address");
            return;
        }

        if (!isMobileVerified) {
            Alert.alert("Error", "Please verify your mobile number");
            return;
        }

        if (data.password !== data.confirmPassword) {
            setError("confirmPassword", {
                type: "manual",
                message: "Passwords do not match"
            });
            return;
        }

        setIsLoading(true);
        try {
            const res = await registerUser({
                name: data.name,
                email: data.email,
                mobile: data.mobile,
                password: data.password,
                confirmPassword: data.confirmPassword,
                profileImage: image || "",
                referralCode: data.referralCode.trim().toUpperCase() || null,
            });

            if (res?.success) {
                Analytics.logSignUp("email");
                Alert.alert(
                    "Success",
                    "Account created successfully! Please login.",
                    [{
                        text: "OK",
                        onPress: () => {
                            reset();
                            navigation.navigate("Login");
                        }
                    }]
                );
            } else {
                Analytics.logEvent("sign_up_failed", { method: "email" });
                Alert.alert("Error", res?.message || "Registration failed. Please try again.");
            }
        } catch (error) {
            Analytics.logEvent("sign_up_failed", { method: "email" });
            Alert.alert("Error", error?.response?.data?.message || "Registration failed. Please try again.");
        } finally {
            setIsLoading(false);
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
            <KeyboardAvoidingView
                behavior={Platform.OS === "ios" ? "padding" : "height"}
                style={styles.keyboardView}
            >
                <ScrollView
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={styles.scrollContent}
                >
                    <View style={styles.headerContainer}>
                        <Text style={styles.title}>Create Account</Text>
                        <Text style={styles.subtitle}>Join us and get started</Text>
                    </View>

                    {/* Profile Image Upload */}
                    <View style={styles.imageUploadContainer}>
                        <TrackedTouchable
                            trackName="profile_photo_upload_tap"
                            style={styles.uploadBox}
                            onPress={pickImage}
                        >
                            {image ? (
                                <Image source={{ uri: image }} style={styles.image} />
                            ) : (
                                <View style={styles.uploadPlaceholder}>
                                    <Ionicons name="camera-outline" size={40} color="#9CA3AF" />
                                    <Text style={styles.uploadText}>Upload Photo</Text>
                                </View>
                            )}
                        </TrackedTouchable>
                        <Text style={styles.uploadHint}>Tap to upload profile photo</Text>
                    </View>

                    {/* Name Field */}
                    <Controller
                        name="name"
                        control={control}
                        rules={{
                            required: "Full name is required",
                            minLength: {
                                value: 3,
                                message: "Name must be at least 3 characters"
                            }
                        }}
                        render={({ field: { value, onChange } }) => (
                            <View style={styles.inputGroup}>
                                <Text style={styles.label}>Full Name</Text>
                                <View style={[
                                    styles.inputContainer,
                                    errors.name && styles.inputError
                                ]}>
                                    <Ionicons name="person-outline" size={20} color="#6B7280" style={styles.inputIcon} />
                                    <TextInput
                                        style={styles.input}
                                        value={value}
                                        onChangeText={onChange}
                                        placeholder="Enter your full name"
                                        placeholderTextColor="#9CA3AF"
                                        autoCapitalize="words"
                                    />
                                    {value && value.length >= 3 && (
                                        <Ionicons name="checkmark-circle" size={20} color="#10B981" />
                                    )}
                                </View>
                                {errors.name && (
                                    <View style={styles.errorContainer}>
                                        <Ionicons name="alert-circle" size={16} color="#EF4444" />
                                        <Text style={styles.errorText}>{errors.name.message}</Text>
                                    </View>
                                )}
                            </View>
                        )}
                    />

                    {/* Email Field */}
                    <Controller
                        name="email"
                        control={control}
                        rules={{
                            required: "Email is required",
                            pattern: {
                                value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                                message: "Please enter a valid email address"
                            }
                        }}
                        render={({ field: { value, onChange } }) => (
                            <View style={styles.inputGroup}>
                                <Text style={styles.label}>Email Address</Text>
                                <View style={[
                                    styles.inputContainer,
                                    errors.email && styles.inputError,
                                    isEmailVerified && styles.inputVerified
                                ]}>
                                    <Ionicons name="mail-outline" size={20} color="#6B7280" style={styles.inputIcon} />
                                    <TextInput
                                        style={[styles.input, styles.inputWithButton]}
                                        value={value}
                                        onChangeText={(text) => {
                                            onChange(text);
                                            setIsEmailVerified(false);
                                        }}
                                        keyboardType="email-address"
                                        placeholder="Enter your email address"
                                        placeholderTextColor="#9CA3AF"
                                        autoCapitalize="none"
                                        autoCorrect={false}
                                    />
                                    <TrackedTouchable
                                        trackName="verify_email_tap"
                                        style={styles.verifyButton}
                                        onPress={() => verifyEmail(value)}
                                        disabled={isSendingOtp || isEmailVerified}
                                    >
                                        {isSendingOtp && otpTarget === "email" ? (
                                            <ActivityIndicator size="small" color="#eab308" />
                                        ) : (
                                            <Text style={[
                                                styles.verifyButtonText,
                                                isEmailVerified && styles.verifiedText
                                            ]}>
                                                {isEmailVerified ? "✓ Verified" : "Verify"}
                                            </Text>
                                        )}
                                    </TrackedTouchable>
                                </View>
                                {errors.email && (
                                    <View style={styles.errorContainer}>
                                        <Ionicons name="alert-circle" size={16} color="#EF4444" />
                                        <Text style={styles.errorText}>{errors.email.message}</Text>
                                    </View>
                                )}
                            </View>
                        )}
                    />

                    {/* Mobile Field */}
                    <Controller
                        name="mobile"
                        control={control}
                        rules={{
                            required: "Mobile number is required",
                            pattern: {
                                value: /^[6-9]\d{9}$/,
                                message: "Please enter a valid 10-digit mobile number"
                            }
                        }}
                        render={({ field: { value, onChange } }) => (
                            <View style={styles.inputGroup}>
                                <Text style={styles.label}>Mobile Number</Text>
                                <View style={[
                                    styles.inputContainer,
                                    errors.mobile && styles.inputError,
                                    isMobileVerified && styles.inputVerified
                                ]}>
                                    <Ionicons name="call-outline" size={20} color="#6B7280" style={styles.inputIcon} />
                                    <TextInput
                                        style={[styles.input, styles.inputWithButton]}
                                        value={value}
                                        onChangeText={(text) => {
                                            onChange(text);
                                            setIsMobileVerified(false);
                                        }}
                                        keyboardType="phone-pad"
                                        placeholder="Enter your mobile number"
                                        placeholderTextColor="#9CA3AF"
                                        maxLength={10}
                                    />
                                    <TrackedTouchable
                                        trackName="verify_mobile_tap"
                                        style={styles.verifyButton}
                                        onPress={() => verifyMobile(value)}
                                        disabled={isSendingOtp || isMobileVerified}
                                    >
                                        {isSendingOtp && otpTarget === "mobile" ? (
                                            <ActivityIndicator size="small" color="#eab308" />
                                        ) : (
                                            <Text style={[
                                                styles.verifyButtonText,
                                                isMobileVerified && styles.verifiedText
                                            ]}>
                                                {isMobileVerified ? "✓ Verified" : "Verify"}
                                            </Text>
                                        )}
                                    </TrackedTouchable>
                                </View>
                                {errors.mobile && (
                                    <View style={styles.errorContainer}>
                                        <Ionicons name="alert-circle" size={16} color="#EF4444" />
                                        <Text style={styles.errorText}>{errors.mobile.message}</Text>
                                    </View>
                                )}
                            </View>
                        )}
                    />

                    <Controller
                        name="referralCode"
                        control={control}
                        render={({ field: { value, onChange } }) => (
                            <View style={styles.inputGroup}>
                                <Text style={styles.label}>
                                    Referral Code (Optional)
                                </Text>

                                <View style={styles.inputContainer}>
                                    <Ionicons
                                        name="gift-outline"
                                        size={20}
                                        color="#6B7280"
                                        style={styles.inputIcon}
                                    />

                                    <TextInput
                                        style={styles.input}
                                        value={value}
                                        onChangeText={(text) =>
                                            onChange(text.toUpperCase().trim())
                                        }
                                        placeholder="Enter referral code"
                                        placeholderTextColor="#9CA3AF"
                                        autoCapitalize="characters"
                                        autoCorrect={false}
                                        maxLength={12}
                                    />
                                </View>

                                <Text style={styles.uploadHint}>
                                    Have a referral code? Enter it to register with a referral.
                                </Text>
                            </View>
                        )}
                    />
                    {/* Password Field */}
                    <Controller
                        control={control}
                        name="password"
                        rules={{
                            required: "Password is required",
                            minLength: {
                                value: 6,
                                message: "Password must be at least 6 characters"
                            },
                            maxLength: {
                                value: 20,
                                message: "Password must not exceed 20 characters"
                            }
                        }}
                        render={({ field: { value, onChange } }) => (
                            <View style={styles.inputGroup}>
                                <Text style={styles.label}>Password</Text>
                                <View style={[
                                    styles.inputContainer,
                                    errors.password && styles.inputError
                                ]}>
                                    <Ionicons name="lock-closed-outline" size={20} color="#6B7280" style={styles.inputIcon} />
                                    <TextInput
                                        style={styles.input}
                                        placeholder="Create a password"
                                        placeholderTextColor="#9CA3AF"
                                        value={value}
                                        onChangeText={onChange}
                                        secureTextEntry={!showPassword}
                                        autoCapitalize="none"
                                    />
                                    <TrackedTouchable
                                        trackName="password_visibility_toggle"
                                        trackParams={{ field: "password" }}
                                        onPress={() => setShowPassword(!showPassword)}
                                    >
                                        <Ionicons
                                            name={showPassword ? "eye-off-outline" : "eye-outline"}
                                            size={22}
                                            color="#6B7280"
                                        />
                                    </TrackedTouchable>
                                </View>
                                {errors.password && (
                                    <View style={styles.errorContainer}>
                                        <Ionicons name="alert-circle" size={16} color="#EF4444" />
                                        <Text style={styles.errorText}>{errors.password.message}</Text>
                                    </View>
                                )}
                                {value && value.length >= 6 && !errors.password && (
                                    <View style={styles.passwordStrengthContainer}>
                                        <View style={styles.strengthBar}>
                                            <View style={[
                                                styles.strengthFill,
                                                { width: value.length >= 10 ? "100%" : value.length >= 8 ? "70%" : "40%" },
                                                { backgroundColor: value.length >= 10 ? "#10B981" : value.length >= 8 ? "#FBBF24" : "#EF4444" }
                                            ]} />
                                        </View>
                                        <Text style={styles.strengthText}>
                                            {value.length >= 10 ? "Strong" : value.length >= 8 ? "Medium" : "Weak"} password
                                        </Text>
                                    </View>
                                )}
                            </View>
                        )}
                    />

                    {/* Confirm Password Field */}
                    <Controller
                        control={control}
                        name="confirmPassword"
                        rules={{
                            required: "Please confirm your password",
                            validate: (value) => value === password || "Passwords do not match"
                        }}
                        render={({ field: { value, onChange } }) => (
                            <View style={styles.inputGroup}>
                                <Text style={styles.label}>Confirm Password</Text>
                                <View style={[
                                    styles.inputContainer,
                                    errors.confirmPassword && styles.inputError,
                                    value && value === password && !errors.confirmPassword && styles.inputVerified
                                ]}>
                                    <Ionicons name="lock-closed-outline" size={20} color="#6B7280" style={styles.inputIcon} />
                                    <TextInput
                                        style={styles.input}
                                        placeholder="Confirm your password"
                                        placeholderTextColor="#9CA3AF"
                                        value={value}
                                        onChangeText={onChange}
                                        secureTextEntry={!showConfirmPassword}
                                        autoCapitalize="none"
                                    />
                                    <TrackedTouchable
                                        trackName="password_visibility_toggle"
                                        trackParams={{ field: "confirm_password" }}
                                        onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                                    >
                                        <Ionicons
                                            name={showConfirmPassword ? "eye-off-outline" : "eye-outline"}
                                            size={22}
                                            color="#6B7280"
                                        />
                                    </TrackedTouchable>
                                </View>
                                {errors.confirmPassword && (
                                    <View style={styles.errorContainer}>
                                        <Ionicons name="alert-circle" size={16} color="#EF4444" />
                                        <Text style={styles.errorText}>{errors.confirmPassword.message}</Text>
                                    </View>
                                )}
                                {value && value === password && !errors.confirmPassword && (
                                    <View style={styles.successContainer}>
                                        <Ionicons name="checkmark-circle" size={16} color="#10B981" />
                                        <Text style={styles.successText}>Passwords match</Text>
                                    </View>
                                )}
                            </View>
                        )}
                    />

                    {/* Register Button */}
                    <TrackedTouchable
                        trackName="create_account_tap"
                        style={[styles.registerButton, isLoading && styles.registerButtonDisabled]}
                        onPress={handleSubmit(onSubmit)}
                        disabled={isLoading}
                    >
                        {isLoading ? (
                            <ActivityIndicator color="#FFFFFF" />
                        ) : (
                            <Text style={styles.registerButtonText}>Create Account</Text>
                        )}
                    </TrackedTouchable>

                    {/* Login Link */}
                    <View style={styles.loginContainer}>
                        <Text style={styles.loginText}>Already have an account?</Text>
                        <TrackedTouchable
                            trackName="signin_link_tap"
                            onPress={() => navigation.navigate("Login")}
                        >
                            <Text style={styles.loginLink}> Sign In</Text>
                        </TrackedTouchable>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>

            <Modal
                visible={otpModalVisible}
                transparent
                animationType="fade"
                onRequestClose={() => setOtpModalVisible(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalCard}>
                        <Text style={styles.modalTitle}>
                            {otpTarget === "email" ? "Verify Email" : "Verify Mobile"}
                            {generatedOtp && ` (OTP: ${generatedOtp})`}
                        </Text>
                        <Text style={styles.modalSubtitle}>
                            Enter the 6-digit OTP sent to your {otpTarget === "email" ? "email" : "mobile number"}.
                        </Text>
                        <TextInput
                            style={styles.modalInput}
                            value={otpInput}
                            onChangeText={setOtpInput}
                            keyboardType="number-pad"
                            maxLength={6}
                            placeholder="Enter OTP"
                            placeholderTextColor="#9CA3AF"
                        />
                        <Text style={styles.expiryText}>
                            {otpExpiry > 0
                                ? `OTP expires in ${Math.floor(otpExpiry / 60)}:${String(otpExpiry % 60).padStart(2, "0")}`
                                : "OTP expired. Please resend."}
                        </Text>
                        <TrackedTouchable
                            trackName="resend_otp_tap"
                            trackParams={{ target: otpTarget }}
                            onPress={handleResendOtp}
                            disabled={resendCooldown > 0 || isSendingOtp}
                            style={styles.resendContainer}
                        >
                            <Text style={[styles.resendText, (resendCooldown > 0 || isSendingOtp) && styles.resendTextDisabled]}>
                                {resendCooldown > 0 ? `Resend OTP in ${resendCooldown}s` : isSendingOtp ? "Sending..." : "Resend OTP"}
                            </Text>
                        </TrackedTouchable>
                        <View style={styles.modalActions}>
                            <TrackedTouchable
                                trackName="otp_cancel_tap"
                                style={styles.modalSecondaryButton}
                                onPress={() => setOtpModalVisible(false)}
                            >
                                <Text style={styles.modalSecondaryButtonText}>Cancel</Text>
                            </TrackedTouchable>
                            <TrackedTouchable
                                trackName="otp_verify_tap"
                                trackParams={{ target: otpTarget }}
                                style={styles.modalPrimaryButton}
                                onPress={handleOtpVerify}
                                disabled={isOtpVerifying}
                            >
                                {isOtpVerifying ? (
                                    <ActivityIndicator color="#FFFFFF" />
                                ) : (
                                    <Text style={styles.modalPrimaryButtonText}>Verify</Text>
                                )}
                            </TrackedTouchable>
                        </View>
                    </View>
                </View>
            </Modal>
        </SafeAreaView>
    );
}


const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#F9FAFB",
    },
    keyboardView: {
        flex: 1,
    },
    scrollContent: {
        flexGrow: 1,
        paddingHorizontal: 24,
        paddingBottom: 40,
    },
    headerContainer: {
        marginTop: 20,
        marginBottom: 32,
    },
    title: {
        fontSize: 32,
        fontWeight: "700",
        color: "#1F2937",
        marginBottom: 8,
    },
    subtitle: {
        fontSize: 16,
        color: "#6B7280",
    },
    imageUploadContainer: {
        alignItems: "center",
        marginBottom: 32,
    },
    expiryText: {
        textAlign: "center",
        fontSize: 13,
        color: "#EF4444",
        marginTop: 8,
        fontWeight: "500",
    },
    uploadBox: {
        width: 120,
        height: 120,
        borderRadius: 60,
        borderWidth: 2,
        borderStyle: "dashed",
        borderColor: "#eab308",
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "#FFFFFF",
        overflow: "hidden",
    },
    uploadPlaceholder: {
        alignItems: "center",
    },
    uploadText: {
        fontSize: 12,
        color: "#9CA3AF",
        marginTop: 4,
    },
    uploadHint: {
        fontSize: 12,
        color: "#6B7280",
        marginTop: 8,
    },
    image: {
        width: 120,
        height: 120,
        borderRadius: 60,
    },
    inputGroup: {
        marginBottom: 20,
    },
    label: {
        fontSize: 14,
        fontWeight: "600",
        color: "#374151",
        marginBottom: 8,
    },
    inputContainer: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#FFFFFF",
        borderWidth: 1,
        borderColor: "#D1D5DB",
        borderRadius: 12,
        paddingHorizontal: 16,
        paddingVertical: Platform.OS === "ios" ? 16 : 12,
    },
    input: {
        flex: 1,
        fontSize: 16,
        color: "#1F2937",
        padding: 0,
    },
    inputWithButton: {
        marginRight: 8,
    },
    inputIcon: {
        marginRight: 12,
    },
    inputError: {
        borderColor: "#EF4444",
        borderWidth: 2,
    },
    inputVerified: {
        borderColor: "#10B981",
        borderWidth: 2,
    },
    verifyButton: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        backgroundColor: "#EEF2FF",
        borderRadius: 6,
    },
    verifyButtonText: {
        color: "#eab308",
        fontSize: 13,
        fontWeight: "600",
    },
    verifiedText: {
        color: "#10B981",
    },
    errorContainer: {
        flexDirection: "row",
        alignItems: "center",
        marginTop: 6,
    },
    errorText: {
        color: "#EF4444",
        fontSize: 13,
        marginLeft: 6,
    },
    passwordStrengthContainer: {
        marginTop: 8,
    },
    strengthBar: {
        height: 4,
        backgroundColor: "#E5E7EB",
        borderRadius: 2,
        overflow: "hidden",
        marginBottom: 4,
    },
    strengthFill: {
        height: "100%",
        borderRadius: 2,
    },
    strengthText: {
        fontSize: 12,
        color: "#6B7280",
    },
    successContainer: {
        flexDirection: "row",
        alignItems: "center",
        marginTop: 6,
    },
    successText: {
        color: "#10B981",
        fontSize: 13,
        marginLeft: 6,
    },
    registerButton: {
        backgroundColor: "#eab308",
        borderRadius: 12,
        paddingVertical: 16,
        alignItems: "center",
        marginTop: 8,
        marginBottom: 24,
    },
    registerButtonDisabled: {
        opacity: 0.7,
    },
    registerButtonText: {
        color: "#FFFFFF",
        fontSize: 18,
        fontWeight: "600",
    },
    loginContainer: {
        flexDirection: "row",
        justifyContent: "center",
        alignItems: "center",
    },
    loginText: {
        color: "#6B7280",
        fontSize: 14,
    },
    loginLink: {
        color: "#eab308",
        fontSize: 14,
        fontWeight: "600",
    },
    modalOverlay: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "rgba(17, 24, 39, 0.45)",
        paddingHorizontal: 24,
    },
    modalCard: {
        width: "100%",
        backgroundColor: "#FFFFFF",
        borderRadius: 16,
        padding: 20,
    },
    modalTitle: {
        fontSize: 20,
        fontWeight: "700",
        color: "#111827",
        marginBottom: 8,
    },
    modalSubtitle: {
        fontSize: 14,
        color: "#6B7280",
        marginBottom: 16,
    },
    modalInput: {
        borderWidth: 1,
        borderColor: "#D1D5DB",
        borderRadius: 12,
        paddingHorizontal: 14,
        paddingVertical: 12,
        fontSize: 16,
        marginBottom: 16,
    },
    modalActions: {
        flexDirection: "row",
        justifyContent: "flex-end",
        gap: 12,
    },
    modalSecondaryButton: {
        paddingHorizontal: 14,
        paddingVertical: 10,
        borderRadius: 10,
        backgroundColor: "#F3F4F6",
    },
    modalSecondaryButtonText: {
        color: "#374151",
        fontWeight: "600",
    },
    modalPrimaryButton: {
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 10,
        backgroundColor: "#eab308",
    },
    modalPrimaryButtonText: {
        color: "#FFFFFF",
        fontWeight: "600",
    },

    resendContainer: {
        alignItems: "center",
        marginTop: 12,
        marginBottom: 8,
    },
    resendText: {
        color: "#eab308",
        fontWeight: "600",
        fontSize: 14,
    },
    resendTextDisabled: {
        color: "#9CA3AF",
    },
});