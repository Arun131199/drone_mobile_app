import { Ionicons } from "@expo/vector-icons";
import { Controller, useForm } from "react-hook-form";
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
    Modal
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useState } from "react";
import { useNavigation, useRoute } from "@react-navigation/native";
import { useDispatch, useSelector } from "react-redux";
import { loginSuccess } from "../../redux/authSlice";
import { googleAuthUser, loginUser } from "../../service/authApi";
import { persistAuth } from "../../redux/authSlice";
// import { GoogleSignin, statusCodes } from '@react-native-google-signin/google-signin';


// GoogleSignin.configure({
//     webClientId: '894512817726-s57lil632pgae4fqf2vhkrccfqpcnhbi.apps.googleusercontent.com',
//     offlineAccess: false,
// });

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
    const { returnTo, serviceDetail } = route.params || {};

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

                reset();

                if (returnTo === "ServiceBooking") {
                    navigation.replace(returnTo, { serviceDetail });
                } else if (returnTo) {
                    navigation.replace(returnTo);
                } else {
                    navigation.replace("MainTabs");
                }
            } else {
                Alert.alert("Error", res?.message || "Invalid email or password");
            }
        } catch (error) {
            console.error("Login error:", error);
            Alert.alert("Error", error?.response?.data?.message || "Login failed. Please try again.");
        } finally {
            setIsLoading(false);
        }
    };

    // const handleGoogleLogin = async () => {
    //     setIsGoogleLoading(true);
    //     try {
    //         await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
    //         const signInResult = await GoogleSignin.signIn();
    //         console.log("SIGN IN RESULT:", JSON.stringify(signInResult, null, 2));

    //         const tokens = await GoogleSignin.getTokens();
    //         const idToken = tokens.idToken;
    //         console.log("ID TOKEN:", idToken ? idToken.substring(0, 50) + "..." : "NULL");
    //         console.log("FULL ID TOKEN:", idToken);

    //         if (!idToken) {
    //             Alert.alert("Error", "Could not get Google ID token. Please try again.");
    //             return;
    //         }

    //         const res = await googleAuthUser(idToken);
    //         console.log("BACKEND RESPONSE:", JSON.stringify(res, null, 2));

    //         if (res?.success) {
    //             const userData = res.data;
    //             dispatch(loginSuccess(userData));
    //             await persistAuth({ user: userData, isLoggedIn: true });

    //             if (returnTo === "ServiceBooking") {
    //                 navigation.replace(returnTo, { serviceDetail });
    //             } else if (returnTo) {
    //                 navigation.replace(returnTo);
    //             } else {
    //                 navigation.replace("MainTabs");
    //             }
    //         } else {
    //             Alert.alert("Error", res?.message || "Google login failed");
    //         }
    //     } catch (error) {
    //         if (error.code === statusCodes.SIGN_IN_CANCELLED) {
    //             Toast({
    //                 message: "Google Login is cancelled by the user",
    //                 visible
    //             })
    //         } else if (error.code === statusCodes.IN_PROGRESS) {
    //             Alert.alert("Please wait", "Sign-in already in progress");
    //         } else if (error.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
    //             Alert.alert("Error", "Google Play Services not available");
    //         } else {
    //             Alert.alert("Error", error?.response?.data?.message || "Google login failed. Please try again.");
    //         }
    //     } finally {
    //         setIsGoogleLoading(false);
    //     }
    // };

    return (
        <SafeAreaView style={styles.container}>
            <KeyboardAvoidingView
                behavior={Platform.OS === "ios" ? "padding" : "height"}
                style={styles.keyboardView}
            >
                <View style={styles.headerContainer}>
                    <Text style={styles.welcomeText}>Welcome Back!</Text>
                    <Text style={styles.subtitleText}>Sign in to continue</Text>
                </View>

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
                                    <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                                        <Ionicons
                                            name={showPassword ? "eye-off-outline" : "eye-outline"}
                                            size={22}
                                            color="#6B7280"
                                        />
                                    </TouchableOpacity>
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

                    <TouchableOpacity onPress={() => navigation.navigate("ForgotPassword")}>
                        <Text style={styles.forgotPasswordText}>Forgot Password?</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={[styles.loginButton, isLoading && styles.loginButtonDisabled]}
                        onPress={handleSubmit(onSubmit)}
                        disabled={isLoading}
                    >
                        {isLoading ? (
                            <ActivityIndicator color="#FFFFFF" />
                        ) : (
                            <Text style={styles.loginButtonText}>Login</Text>
                        )}
                    </TouchableOpacity>
                    <View style={styles.dividerContainer}>
                        <View style={styles.divider} />
                        <Text style={styles.dividerText}>OR</Text>
                        <View style={styles.divider} />
                    </View>

                    <TouchableOpacity
                        style={styles.googleButton}
                        // onPress={handleGoogleLogin}
                        disabled={isGoogleLoading}
                    >
                        {isGoogleLoading ? (
                            <ActivityIndicator color="#EA4335" />
                        ) : (
                            <View style={styles.googleButtonContent}>
                                <View style={styles.googleIconContainer}>
                                    <Text style={styles.googleIconText}>G</Text>
                                </View>
                                <Text style={styles.googleButtonText}>Continue with Google</Text>
                            </View>
                        )}
                    </TouchableOpacity>

                    <View style={styles.signUpContainer}>
                        <Text style={styles.signUpText}>Don't have an account?</Text>
                        <TouchableOpacity onPress={() => navigation.navigate("Register")}>
                            <Text style={styles.signUpLink}> Sign Up</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </KeyboardAvoidingView>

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
        paddingHorizontal: 24,
    },
    headerContainer: {
        marginTop: 40,
        marginBottom: 48,
    },
    welcomeText: {
        fontSize: 32,
        fontWeight: "700",
        color: "#1F2937",
        marginBottom: 8,
    },
    subtitleText: {
        fontSize: 16,
        color: "#6B7280",
    },
    formContainer: {
        flex: 1,
    },
    inputGroup: {
        marginBottom: 24,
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
        marginRight: 8,
    },
    inputIcon: {
        marginRight: 12,
    },
    inputError: {
        borderColor: "#EF4444",
        borderWidth: 2,
    },
    inputValid: {
        borderColor: "#10B981",
        borderWidth: 2,
    },
    errorContainer: {
        flexDirection: "row",
        alignItems: "center",
        marginTop: 8,
    },
    errorText: {
        color: "#EF4444",
        fontSize: 13,
        marginLeft: 6,
    },
    forgotPasswordContainer: {
        alignSelf: "flex-end",
        marginBottom: 32,
    },
    forgotPasswordText: {
        color: "#eab308",
        fontSize: 14,
        fontWeight: "500",
    },
    loginButton: {
        backgroundColor: "#eab308",
        borderRadius: 12,
        paddingVertical: 16,
        alignItems: "center",
        marginBottom: 24,
    },
    loginButtonDisabled: {
        opacity: 0.7,
    },
    loginButtonText: {
        color: "#FFFFFF",
        fontSize: 18,
        fontWeight: "600",
    },
    dividerContainer: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 24,
    },
    divider: {
        flex: 1,
        height: 1,
        backgroundColor: "#D1D5DB",
    },
    dividerText: {
        color: "#6B7280",
        paddingHorizontal: 16,
        fontSize: 14,
        fontWeight: "500",
    },
    googleButton: {
        backgroundColor: "#FFFFFF",
        borderRadius: 12,
        paddingVertical: 16,
        alignItems: "center",
        borderWidth: 1,
        borderColor: "#D1D5DB",
        marginBottom: 24,
    },
    googleButtonContent: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
    },
    googleIconContainer: {
        width: 24,
        height: 24,
        borderRadius: 12,
        backgroundColor: "#4285F4",
        alignItems: "center",
        justifyContent: "center",
        marginRight: 12,
    },
    googleIconText: {
        color: "#FFFFFF",
        fontSize: 14,
        fontWeight: "700",
    },
    googleButtonText: {
        color: "#374151",
        fontSize: 16,
        fontWeight: "500",
    },
    signUpContainer: {
        flexDirection: "row",
        justifyContent: "center",
        alignItems: "center",
    },
    signUpText: {
        color: "#6B7280",
        fontSize: 14,
    },
    signUpLink: {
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
        alignItems: "center",
    },
    modalPrimaryButtonText: {
        color: "#FFFFFF",
        fontWeight: "600",
    },
});
