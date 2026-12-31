import { errorText } from "../../utils/errorText";
import { Ionicons } from "@expo/vector-icons";
import { Controller, useForm } from "react-hook-form";
import Svg, { Path } from "react-native-svg";
import {
    Text,
    TextInput,
    TouchableOpacity,
    View,
    StyleSheet,
    KeyboardAvoidingView,
    Platform,
    ActivityIndicator,
    Alert,
    Modal,
    ScrollView
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useState } from "react";
import { useNavigation, useRoute } from "@react-navigation/native";
import { useDispatch, useSelector } from "react-redux";
import { loginSuccess } from "../../redux/authSlice";
import { googleAuthUser, loginUser } from "../../service/authApi";
import { persistAuth } from "../../redux/authSlice";
import { GoogleSignin, statusCodes } from "@react-native-google-signin/google-signin";
import TrackedTouchable from "../../components/TrackedTouchable";
import { Analytics } from "../../service/analytics";

GoogleSignin.configure({
    webClientId: "86419047396-vedp3hfd5c8gbd7lstm36gadsguaiq5t.apps.googleusercontent.com",
    offlineAccess: false,
});


function GoogleLogo({ size = 22 }) {
    return (
        <Svg width={size} height={size} viewBox="0 0 48 48">
            <Path
                fill="#FFC107"
                d="M43.611,20.083H42V20H24v8h11.303c-1.649,4.657-6.08,8-11.303,8c-6.627,0-12-5.373-12-12c0-6.627,5.373-12,12-12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C12.955,4,4,12.955,4,24c0,11.045,8.955,20,20,20c11.045,0,20-8.955,20-20C44,22.659,43.862,21.35,43.611,20.083z"
            />
            <Path
                fill="#FF3D00"
                d="M6.306,14.691l6.571,4.819C14.655,15.108,18.961,12,24,12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C16.318,4,9.656,8.337,6.306,14.691z"
            />
            <Path
                fill="#4CAF50"
                d="M24,44c5.166,0,9.86-1.977,13.409-5.192l-6.19-5.238C29.211,35.091,26.715,36,24,36c-5.202,0-9.619-3.317-11.283-7.946l-6.522,5.025C9.505,39.556,16.227,44,24,44z"
            />
            <Path
                fill="#1976D2"
                d="M43.611,20.083H42V20H24v8h11.303c-0.792,2.237-2.231,4.166-4.087,5.571c0.001-0.001,0.002-0.001,0.003-0.002l6.19,5.238C36.971,39.205,44,34,44,24C44,22.659,43.862,21.35,43.611,20.083z"
            />
        </Svg>
    );
}

export default function LoginScreen() {
    const [isLoading, setIsLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [isGoogleLoading, setIsGoogleLoading] = useState(false);
    const [showForgotPasswordModal, setShowForgotPasswordModal] = useState(false);
    const [forgotEmail, setForgotEmail] = useState("");
    const [forgotOtp, setForgotOtp] = useState("");
    const [generatedResetOtp, setGeneratedResetOtp] = useState("");
    const [resetOtpSent, setResetOtpSent] = useState(false);
    const [newPassword, setNewPassword] = useState("");
    const [confirmNewPassword, setConfirmNewPassword] = useState("");
    const [resetPasswordLoading, setResetPasswordLoading] = useState(false);
    const navigation = useNavigation();
    const route = useRoute();
    const { returnTo, serviceDetail, goBack } = route.params || {};

    const dispatch = useDispatch();
    const currentUser = useSelector((state) => state.auth.user);

    const {
        control,
        formState: { errors },
        reset,
        handleSubmit
    } = useForm({
        defaultValues: {
            email: "",
            password: ""
        }
    });

    const generateOtp = () => String(Math.floor(100000 + Math.random() * 900000));

    const handleForgotPassword = () => {
        setShowForgotPasswordModal(true);
        setForgotEmail("");
        setForgotOtp("");
        setGeneratedResetOtp("");
        setResetOtpSent(false);
        setNewPassword("");
        setConfirmNewPassword("");
    };

    const sendResetOtp = () => {
        if (!forgotEmail) {
            Alert.alert("Error", "Please enter your email address");
            return;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(forgotEmail)) {
            Alert.alert("Error", "Please enter a valid email address");
            return;
        }

        const otp = generateOtp();
        setGeneratedResetOtp(otp);
        setResetOtpSent(true);
        Alert.alert("OTP Sent", `Use OTP ${otp} to reset your password.`);
    };

    const handleResetPassword = async () => {
        if (!forgotOtp.trim()) {
            Alert.alert("Error", "Please enter the OTP");
            return;
        }

        if (forgotOtp.trim() !== generatedResetOtp) {
            Alert.alert("Error", "Invalid OTP. Please try again.");
            return;
        }

        if (!newPassword || newPassword.length < 6) {
            Alert.alert("Error", "Password must be at least 6 characters");
            return;
        }

        if (newPassword !== confirmNewPassword) {
            Alert.alert("Error", "Passwords do not match");
            return;
        }

        setResetPasswordLoading(true);
        try {
            await new Promise(resolve => setTimeout(resolve, 1200));
            setShowForgotPasswordModal(false);
            Alert.alert("Success", "Password reset successfully. Please login with your new password.");
        } finally {
            setResetPasswordLoading(false);
            setForgotOtp("");
            setNewPassword("");
            setConfirmNewPassword("");
            setGeneratedResetOtp("");
            setResetOtpSent(false);
        }
    };

    const onSubmit = async (data) => {
        setIsLoading(true);

        try {
            const res = await loginUser(data.email, data.password);
            if (res?.success) {
                const userData = res.data;
                dispatch(loginSuccess(userData));
                await persistAuth({ user: userData, isLoggedIn: true });
                Analytics.logLogin("email");

                reset();

                if (goBack && navigation.canGoBack()) {
                    navigation.goBack(); // to the page that asked for the login
                } else if (returnTo === "ServiceBooking") {
                    navigation.replace(returnTo, { serviceDetail });
                } else if (returnTo === "Jobs" || returnTo === "Events") {
                    navigation.replace("MainTabs", { screen: returnTo });
                } else if (returnTo) {
                    navigation.replace(returnTo);
                } else {
                    navigation.replace("MainTabs");
                }
            } else {
                Analytics.logEvent("login_failed", { method: "email" });
                Alert.alert("Error", res?.message || "Invalid email or password");
            }
        } catch (error) {
            Analytics.logEvent("login_failed", { method: "email" });
            Alert.alert("Error", errorText(error, "Login failed. Please try again."));
        } finally {
            setIsLoading(false);
        }
    };

    const handleGoogleLogin = async () => {
        setIsGoogleLoading(true);
        try {
            await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });

            const signInResult = await GoogleSignin.signIn();
            const tokens = await GoogleSignin.getTokens();
            const idToken = signInResult.data?.idToken;
            if (!idToken) {
                throw new Error("Google ID token is missing");
            }
            if (!idToken) {
                Alert.alert("Error", "Could not get Google ID token. Please try again.");
                return;
            }

            const res = await googleAuthUser(idToken);
            if (res?.success) {
                const userData = res.data;
                dispatch(loginSuccess(userData));
                await persistAuth({ user: userData, isLoggedIn: true });
                Analytics.logLogin("google");

                if (goBack && navigation.canGoBack()) {
                    navigation.goBack(); // to the page that asked for the login
                } else if (returnTo === "ServiceBooking") {
                    navigation.replace(returnTo, { serviceDetail });
                } else if (returnTo === "Jobs" || returnTo === "Events") {
                    navigation.replace("MainTabs", { screen: returnTo });
                } else if (returnTo) {
                    navigation.replace(returnTo);
                } else {
                    navigation.replace("MainTabs");
                }
            } else {
                Analytics.logEvent("login_failed", { method: "google" });
                Alert.alert("Error", res?.message || "Google login failed");
            }
        } catch (error) {

            if (error.code === statusCodes.SIGN_IN_CANCELLED) {
                Analytics.logEvent("login_cancelled", { method: "google" });
                Alert.alert("Sign-in cancelled", "You can try again whenever you are ready")

            } else if (error.code === statusCodes.IN_PROGRESS) {
                Alert.alert("Please wait", "Sign-in already in progress");
            } else if (error.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
                Analytics.logEvent("login_failed", { method: "google", reason: "play_services" });
                Alert.alert("Error", "Please update Google Play Services on your phone and try again");
            } else {
                Analytics.logEvent("login_failed", { method: "google", reason: String(error?.code || "unknown") });
                Alert.alert(
                    "Google Login Error",
                    errorText(error, "Google sign-in did not work. Please try again")
                );
            }
        } finally {
            setIsGoogleLoading(false);
        }
    };

    return (
        <SafeAreaView style={styles.container} edges={["top", "bottom"]}>
            <KeyboardAvoidingView
                behavior={Platform.OS === "ios" ? "padding" : undefined}
                style={styles.keyboardView}
            >
                <ScrollView
                    contentContainerStyle={styles.scrollContent}
                    keyboardShouldPersistTaps="handled"
                    showsVerticalScrollIndicator={false}
                >
                    {/* Header */}
                    <View style={styles.headerContainer}>
                        <View style={styles.logoBadge}>
                            <Ionicons name="shield-checkmark" size={28} color="#eab308" />
                        </View>
                        <Text style={styles.welcomeText}>Welcome Back</Text>
                        <Text style={styles.subtitleText}>Sign in to continue to your account</Text>
                    </View>

                    {/* Form */}
                    <View style={styles.formContainer}>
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
                            render={({ field: { onChange, value } }) => (
                                <View style={styles.inputGroup}>
                                    <Text style={styles.label}>Email Address</Text>
                                    <View style={[
                                        styles.inputContainer,
                                        errors.email && styles.inputError,
                                        value?.includes("@gmail.com") && styles.inputValid
                                    ]}>
                                        <Ionicons name="mail-outline" size={20} color="#6B7280" style={styles.inputIcon} />
                                        <TextInput
                                            style={styles.input}
                                            placeholder="Enter your email"
                                            placeholderTextColor="#9CA3AF"
                                            onChangeText={onChange}
                                            value={value}
                                            keyboardType="email-address"
                                            autoCapitalize="none"
                                            autoCorrect={false}
                                            editable={!isLoading}
                                        />
                                        {value?.includes("@gmail.com") && (
                                            <Ionicons name="checkmark-circle" size={22} color="#10B981" />
                                        )}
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

                        <Controller
                            name="password"
                            control={control}
                            rules={{
                                required: "Password is required",
                                minLength: {
                                    value: 6,
                                    message: "Password must be at least 6 characters"
                                }
                            }}
                            render={({ field: { onChange, value } }) => (
                                <View style={styles.inputGroup}>
                                    <Text style={styles.label}>Password</Text>
                                    <View style={[
                                        styles.inputContainer,
                                        errors.password && styles.inputError
                                    ]}>
                                        <Ionicons name="lock-closed-outline" size={20} color="#6B7280" style={styles.inputIcon} />
                                        <TextInput
                                            style={styles.input}
                                            placeholder="Enter your password"
                                            placeholderTextColor="#9CA3AF"
                                            onChangeText={onChange}
                                            value={value}
                                            secureTextEntry={!showPassword}
                                            autoCapitalize="none"
                                            autoCorrect={false}
                                            editable={!isLoading}
                                        />
                                        <TrackedTouchable
                                            trackName="password_visibility_toggle"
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
                                </View>
                            )}
                        />

                        <TrackedTouchable
                            trackName="forgot_password_tap"
                            style={styles.forgotBtn}
                            onPress={() => navigation.navigate("ForgotPassword")}
                        >
                            <Text style={styles.forgotPasswordText}>Forgot Password?</Text>
                        </TrackedTouchable>

                        <TrackedTouchable
                            trackName="login_tap"
                            style={[styles.loginButton, isLoading && styles.loginButtonDisabled]}
                            onPress={handleSubmit(onSubmit)}
                            disabled={isLoading}
                            activeOpacity={0.85}
                        >
                            {isLoading ? (
                                <ActivityIndicator color="#FFFFFF" />
                            ) : (
                                <Text style={styles.loginButtonText}>Login</Text>
                            )}
                        </TrackedTouchable>

                        <View style={styles.dividerContainer}>
                            <View style={styles.divider} />
                            <Text style={styles.dividerText}>OR</Text>
                            <View style={styles.divider} />
                        </View>

                        <TrackedTouchable
                            trackName="google_login_tap"
                            style={styles.googleButton}
                            onPress={handleGoogleLogin}
                            disabled={isGoogleLoading}
                            activeOpacity={0.85}
                        >
                            {isGoogleLoading ? (
                                <ActivityIndicator color="#EA4335" />
                            ) : (
                                <View style={styles.googleButtonContent}>
                                    <View style={styles.googleIconContainer}>
                                        <GoogleLogo size={22} />
                                    </View>
                                    <Text style={styles.googleButtonText}>Continue with Google</Text>
                                </View>
                            )}
                        </TrackedTouchable>

                        <View style={styles.signUpContainer}>
                            <Text style={styles.signUpText}>Don't have an account?</Text>
                            <TrackedTouchable
                                trackName="signup_link_tap"
                                onPress={() => navigation.navigate("Register")}
                            >
                                <Text style={styles.signUpLink}> Sign Up</Text>
                            </TrackedTouchable>
                        </View>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>

            {/* Forgot Password Modal — unchanged flow */}
            <Modal
                visible={showForgotPasswordModal}
                transparent
                animationType="fade"
                onRequestClose={() => setShowForgotPasswordModal(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalCard}>
                        <Text style={styles.modalTitle}>Forgot Password</Text>
                        <Text style={styles.modalSubtitle}>
                            {resetOtpSent
                                ? "Enter the OTP and set a new password."
                                : "Enter your email to receive an OTP for password reset."}
                        </Text>

                        {!resetOtpSent ? (
                            <>
                                <TextInput
                                    style={styles.modalInput}
                                    value={forgotEmail}
                                    onChangeText={setForgotEmail}
                                    placeholder="Enter your email"
                                    placeholderTextColor="#9CA3AF"
                                    keyboardType="email-address"
                                    autoCapitalize="none"
                                />
                                <TouchableOpacity style={styles.modalPrimaryButton} onPress={sendResetOtp}>
                                    <Text style={styles.modalPrimaryButtonText}>Send OTP</Text>
                                </TouchableOpacity>
                            </>
                        ) : (
                            <>
                                <TextInput
                                    style={styles.modalInput}
                                    value={forgotOtp}
                                    onChangeText={setForgotOtp}
                                    placeholder="Enter OTP"
                                    placeholderTextColor="#9CA3AF"
                                    keyboardType="number-pad"
                                    maxLength={6}
                                />
                                <TextInput
                                    style={styles.modalInput}
                                    value={newPassword}
                                    onChangeText={setNewPassword}
                                    placeholder="New password"
                                    placeholderTextColor="#9CA3AF"
                                    secureTextEntry
                                />
                                <TextInput
                                    style={styles.modalInput}
                                    value={confirmNewPassword}
                                    onChangeText={setConfirmNewPassword}
                                    placeholder="Confirm new password"
                                    placeholderTextColor="#9CA3AF"
                                    secureTextEntry
                                />
                                <View style={styles.modalActions}>
                                    <TouchableOpacity
                                        style={styles.modalSecondaryButton}
                                        onPress={() => setShowForgotPasswordModal(false)}
                                    >
                                        <Text style={styles.modalSecondaryButtonText}>Cancel</Text>
                                    </TouchableOpacity>
                                    <TouchableOpacity
                                        style={styles.modalPrimaryButton}
                                        onPress={handleResetPassword}
                                        disabled={resetPasswordLoading}
                                    >
                                        {resetPasswordLoading ? (
                                            <ActivityIndicator color="#FFFFFF" />
                                        ) : (
                                            <Text style={styles.modalPrimaryButtonText}>Reset Password</Text>
                                        )}
                                    </TouchableOpacity>
                                </View>
                            </>
                        )}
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
        paddingTop: 24,
        paddingBottom: 32,
    },

    /* Header */
    headerContainer: {
        alignItems: "center",
        marginBottom: 36,
        marginTop: 16,
    },
    logoBadge: {
        width: 64,
        height: 64,
        borderRadius: 32,
        backgroundColor: "#FEF9C3",
        alignItems: "center",
        justifyContent: "center",
        marginBottom: 20,
    },
    welcomeText: {
        fontSize: 30,
        fontWeight: "700",
        color: "#111827",
        marginBottom: 8,
        textAlign: "center",
    },
    subtitleText: {
        fontSize: 15,
        color: "#6B7280",
        textAlign: "center",
        lineHeight: 22,
    },

    /* Form */
    formContainer: {
        width: "100%",
        maxWidth: 420,
        alignSelf: "center",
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
        borderWidth: 1.5,
        borderColor: "#E5E7EB",
        borderRadius: 14,
        paddingHorizontal: 14,
        minHeight: 54,
    },
    input: {
        flex: 1,
        fontSize: 16,
        color: "#111827",
        paddingVertical: Platform.OS === "ios" ? 14 : 10,
    },
    inputIcon: { marginRight: 10 },
    inputError: {
        borderColor: "#EF4444",
    },
    inputValid: {
        borderColor: "#10B981",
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
        flexShrink: 1,
    },

    /* Forgot */
    forgotBtn: {
        alignSelf: "flex-end",
        marginTop: -6,
        marginBottom: 24,
        paddingVertical: 6,
    },
    forgotPasswordText: {
        color: "#eab308",
        fontSize: 14,
        fontWeight: "600",
    },

    /* Login button */
    loginButton: {
        backgroundColor: "#eab308",
        borderRadius: 14,
        height: 54,
        alignItems: "center",
        justifyContent: "center",
        marginBottom: 24,
        shadowColor: "#eab308",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.25,
        shadowRadius: 8,
        elevation: 4,
    },
    loginButtonDisabled: { opacity: 0.7 },
    loginButtonText: {
        color: "#FFFFFF",
        fontSize: 17,
        fontWeight: "700",
        letterSpacing: 0.3,
    },

    /* Divider */
    dividerContainer: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 24,
    },
    divider: { flex: 1, height: 1, backgroundColor: "#E5E7EB" },
    dividerText: {
        color: "#9CA3AF",
        paddingHorizontal: 14,
        fontSize: 13,
        fontWeight: "600",
    },

    /* Google */
    googleButton: {
        backgroundColor: "#FFFFFF",
        borderRadius: 14,
        height: 54,
        alignItems: "center",
        justifyContent: "center",
        borderWidth: 1.5,
        borderColor: "#E5E7EB",
        marginBottom: 32,
    },
    googleButtonContent: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
    },
    googleIconContainer: {
        width: 26,
        height: 26,
        alignItems: "center",
        justifyContent: "center",
        marginRight: 12,
        backgroundColor: "transparent",
    },
    googleIconText: {
        color: "#FFFFFF",
        fontSize: 14,
        fontWeight: "700",
    },
    googleButtonText: {
        color: "#374151",
        fontSize: 16,
        fontWeight: "600",
    },

    /* Footer */
    signUpContainer: {
        flexDirection: "row",
        justifyContent: "center",
        alignItems: "center",
        marginTop: 8,
    },
    signUpText: { color: "#6B7280", fontSize: 14 },
    signUpLink: {
        color: "#eab308",
        fontSize: 14,
        fontWeight: "700",
    },

    /* Modal — unchanged */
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
        alignItems: "center",
    },
    modalPrimaryButtonText: {
        color: "#FFFFFF",
        fontWeight: "600",
    },
});