import { Ionicons } from "@expo/vector-icons";
import { useState, useRef, useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import {
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
    TouchableOpacity,
    StatusBar,
    Animated,
    KeyboardAvoidingView,
    Platform,
    Alert,
    ActivityIndicator,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { SafeAreaView } from "react-native-safe-area-context";
import { submitRpcEnrollment } from "../service/rpcApi";
import Toast from "../components/Toast";

export default function RpcBooking({ navigation }) {
    const [isLoading, setIsLoading] = useState(false);
    const [isAgreed, setIsAgreed] = useState(false);
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const [toast, setToast] = useState({ visible: false, message: "", type: "success" });

    const {
        control,
        handleSubmit,
        formState: { errors },
        reset,
        watch,
    } = useForm({
        defaultValues: {
            name: "",
            email: "",
            mobile: "",
            message: "",
            age: "",
            gender: "",
            address: "",
            city: "",
            state: "",
            pincode: "",
        },
    });

    useEffect(() => {
        Animated.timing(fadeAnim, {
            toValue: 1,
            duration: 600,
            useNativeDriver: true,
        }).start();
    }, []);

    const onSubmit = async (data) => {
        if (!isAgreed) {
            setToast({ visible: true, message: "Please agree to the terms and conditions", type: "error" });
            return;
        }

        setIsLoading(true);
        try {
            const res = await submitRpcEnrollment({
                username: data.name,
                email: data.email,
                mobile: data.mobile,
                address: data.address,
                city: data.city,
                state: data.state,
                postalCode: data.pincode,
                age: data.age,
                gender: data.gender,
                country: "India",
            });

            setIsLoading(false);

            console.log(res.data)

            if (res?.success) {
                setToast({ visible: true, message: "Booking submitted successfully! We'll contact you shortly.", type: "success" });
                reset();
                setTimeout(() => {
                    navigation.goBack();
                }, 1800);
            } else {
                setToast({ visible: true, message: res?.message || "Failed to submit booking. Please try again.", type: "error" });
            }
        } catch (error) {
            setIsLoading(false);
            console.log(error)
            setToast({ visible: true, message: error?.response?.data?.message || "Failed to submit booking. Please try again.", type: "error" });
        }
    };

    const validateMobile = (value) => {
        const mobileRegex = /^[0-9]{10}$/;
        return mobileRegex.test(value) || "Please enter a valid 10-digit mobile number";
    };

    const validateEmail = (value) => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(value) || "Please enter a valid email address";
    };

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" backgroundColor="#F8FAFC" />

            <KeyboardAvoidingView
                style={{ flex: 1 }}
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            >
                <Animated.ScrollView
                    showsVerticalScrollIndicator={false}
                    style={{ opacity: fadeAnim }}
                    contentContainerStyle={styles.scrollContent}
                >
                    {/* Header */}
                    <View style={styles.header}>
                        <TouchableOpacity
                            onPress={() => navigation.goBack()}
                            style={styles.backButton}
                            activeOpacity={0.7}
                        >
                            <Ionicons name="chevron-back" size={24} color="#1E293B" />
                        </TouchableOpacity>
                        <Text style={styles.headerTitle}>RPC Resgistration</Text>
                        <View style={styles.headerRight} />
                    </View>

                    {/* Hero Banner */}
                    <View style={styles.heroBanner}>
                        <LinearGradient
                            colors={['#eab308', '#eab308']}
                            style={styles.heroGradient}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 1 }}
                        >
                            <View style={styles.heroContent}>
                                <View style={styles.heroIcon}>
                                    <Ionicons name="airplane" size={32} color="#FFFFFF" />
                                </View>
                                <Text style={styles.heroTitle}>Remote Pilot Certificate</Text>
                                <Text style={styles.heroSubtitle}>
                                    Enroll now for DGCA approved RPC training
                                </Text>
                            </View>
                        </LinearGradient>
                    </View>

                    {/* Form Section */}
                    <View style={styles.formSection}>
                        <Text style={styles.sectionTitle}>📋 Personal Information</Text>

                        {/* Name */}
                        <View style={styles.inputGroup}>
                            <Text style={styles.inputLabel}>Full Name *</Text>
                            <Controller
                                control={control}
                                name="name"
                                rules={{ required: "Full name is required" }}
                                render={({ field: { onChange, value } }) => (
                                    <View style={[
                                        styles.inputWrapper,
                                        errors.name && styles.inputWrapperError
                                    ]}>
                                        <Ionicons name="person-outline" size={20} color="#94A3B8" />
                                        <TextInput
                                            style={styles.input}
                                            value={value}
                                            onChangeText={onChange}
                                            placeholder="Enter your full name"
                                            placeholderTextColor="#94A3B8"
                                        />
                                    </View>
                                )}
                            />
                            {errors.name && (
                                <Text style={styles.errorText}>{errors.name.message}</Text>
                            )}
                        </View>

                        {/* Email */}
                        <View style={styles.inputGroup}>
                            <Text style={styles.inputLabel}>Email Address *</Text>
                            <Controller
                                control={control}
                                name="email"
                                rules={{
                                    required: "Email is required",
                                    validate: validateEmail,
                                }}
                                render={({ field: { onChange, value } }) => (
                                    <View style={[
                                        styles.inputWrapper,
                                        errors.email && styles.inputWrapperError
                                    ]}>
                                        <Ionicons name="mail-outline" size={20} color="#94A3B8" />
                                        <TextInput
                                            style={styles.input}
                                            value={value}
                                            onChangeText={onChange}
                                            placeholder="Enter your email"
                                            placeholderTextColor="#94A3B8"
                                            keyboardType="email-address"
                                            autoCapitalize="none"
                                        />
                                    </View>
                                )}
                            />
                            {errors.email && (
                                <Text style={styles.errorText}>{errors.email.message}</Text>
                            )}
                        </View>

                        {/* Mobile */}
                        <View style={styles.inputGroup}>
                            <Text style={styles.inputLabel}>Mobile Number *</Text>
                            <Controller
                                control={control}
                                name="mobile"
                                rules={{
                                    required: "Mobile number is required",
                                    validate: validateMobile,
                                }}
                                render={({ field: { onChange, value } }) => (
                                    <View style={[
                                        styles.inputWrapper,
                                        errors.mobile && styles.inputWrapperError
                                    ]}>
                                        <Ionicons name="call-outline" size={20} color="#94A3B8" />
                                        <TextInput
                                            style={styles.input}
                                            value={value}
                                            onChangeText={onChange}
                                            placeholder="Enter 10-digit mobile number"
                                            placeholderTextColor="#94A3B8"
                                            keyboardType="phone-pad"
                                            maxLength={10}
                                        />
                                    </View>
                                )}
                            />
                            {errors.mobile && (
                                <Text style={styles.errorText}>{errors.mobile.message}</Text>
                            )}
                        </View>

                        {/* Row: Age & Gender */}
                        <View style={styles.row}>
                            <View style={[styles.inputGroup, styles.flex1]}>
                                <Text style={styles.inputLabel}>Age *</Text>
                                <Controller
                                    control={control}
                                    name="age"
                                    rules={{
                                        required: "Age is required",
                                        min: { value: 16, message: "Minimum age is 16" },
                                        max: { value: 65, message: "Maximum age is 65" },
                                    }}
                                    render={({ field: { onChange, value } }) => (
                                        <View style={[
                                            styles.inputWrapper,
                                            errors.age && styles.inputWrapperError
                                        ]}>
                                            <Ionicons name="calendar-outline" size={20} color="#94A3B8" />
                                            <TextInput
                                                style={styles.input}
                                                value={value}
                                                onChangeText={onChange}
                                                placeholder="Age"
                                                placeholderTextColor="#94A3B8"
                                                keyboardType="numeric"
                                            />
                                        </View>
                                    )}
                                />
                                {errors.age && (
                                    <Text style={styles.errorText}>{errors.age.message}</Text>
                                )}
                            </View>

                            <View style={[styles.inputGroup, styles.flex1]}>
                                <Text style={styles.inputLabel}>Gender *</Text>
                                <Controller
                                    control={control}
                                    name="gender"
                                    rules={{ required: "Gender is required" }}
                                    render={({ field: { onChange, value } }) => (
                                        <View style={[
                                            styles.inputWrapper,
                                            errors.gender && styles.inputWrapperError
                                        ]}>
                                            <Ionicons name="person-outline" size={20} color="#94A3B8" />
                                            <TextInput
                                                style={styles.input}
                                                value={value}
                                                onChangeText={onChange}
                                                placeholder="Gender"
                                                placeholderTextColor="#94A3B8"
                                            />
                                        </View>
                                    )}
                                />
                                {errors.gender && (
                                    <Text style={styles.errorText}>{errors.gender.message}</Text>
                                )}
                            </View>
                        </View>

                        {/* Address */}
                        <View style={styles.inputGroup}>
                            <Text style={styles.inputLabel}>Address *</Text>
                            <Controller
                                control={control}
                                name="address"
                                rules={{ required: "Address is required" }}
                                render={({ field: { onChange, value } }) => (
                                    <View style={[
                                        styles.inputWrapper,
                                        errors.address && styles.inputWrapperError
                                    ]}>
                                        <Ionicons name="location-outline" size={20} color="#94A3B8" />
                                        <TextInput
                                            style={[styles.input, styles.textArea]}
                                            value={value}
                                            onChangeText={onChange}
                                            placeholder="Enter your full address"
                                            placeholderTextColor="#94A3B8"
                                            multiline
                                            numberOfLines={3}
                                            textAlignVertical="top"
                                        />
                                    </View>
                                )}
                            />
                            {errors.address && (
                                <Text style={styles.errorText}>{errors.address.message}</Text>
                            )}
                        </View>

                        {/* City, State, Pincode */}
                        <View style={styles.row}>
                            <View style={[styles.inputGroup, styles.flex1]}>
                                <Text style={styles.inputLabel}>City</Text>
                                <Controller
                                    control={control}
                                    name="city"
                                    render={({ field: { onChange, value } }) => (
                                        <View style={styles.inputWrapper}>
                                            <TextInput
                                                style={styles.input}
                                                value={value}
                                                onChangeText={onChange}
                                                placeholder="City"
                                                placeholderTextColor="#94A3B8"
                                            />
                                        </View>
                                    )}
                                />
                            </View>
                            <View style={[styles.inputGroup, styles.flex1]}>
                                <Text style={styles.inputLabel}>State</Text>
                                <Controller
                                    control={control}
                                    name="state"
                                    render={({ field: { onChange, value } }) => (
                                        <View style={styles.inputWrapper}>
                                            <TextInput
                                                style={styles.input}
                                                value={value}
                                                onChangeText={onChange}
                                                placeholder="State"
                                                placeholderTextColor="#94A3B8"
                                            />
                                        </View>
                                    )}
                                />
                            </View>
                            <View style={[styles.inputGroup, styles.flex1]}>
                                <Text style={styles.inputLabel}>Pincode</Text>
                                <Controller
                                    control={control}
                                    name="pincode"
                                    render={({ field: { onChange, value } }) => (
                                        <View style={styles.inputWrapper}>
                                            <TextInput
                                                style={styles.input}
                                                value={value}
                                                onChangeText={onChange}
                                                placeholder="Pincode"
                                                placeholderTextColor="#94A3B8"
                                                keyboardType="numeric"
                                                maxLength={6}
                                            />
                                        </View>
                                    )}
                                />
                            </View>
                        </View>

                        {/* Message */}
                        <View style={styles.inputGroup}>
                            <Text style={styles.inputLabel}>Message (Optional)</Text>
                            <Controller
                                control={control}
                                name="message"
                                render={({ field: { onChange, value } }) => (
                                    <View style={styles.inputWrapper}>
                                        <Ionicons name="chatbubble-outline" size={20} color="#94A3B8" />
                                        <TextInput
                                            style={[styles.input, styles.textArea]}
                                            value={value}
                                            onChangeText={onChange}
                                            placeholder="Any additional message or requirements"
                                            placeholderTextColor="#94A3B8"
                                            multiline
                                            numberOfLines={3}
                                            textAlignVertical="top"
                                        />
                                    </View>
                                )}
                            />
                        </View>
                    </View>

                    {/* Terms & Conditions */}
                    <View style={styles.termsContainer}>
                        <TouchableOpacity
                            style={styles.checkboxContainer}
                            onPress={() => setIsAgreed(!isAgreed)}
                            activeOpacity={0.7}
                        >
                            <View style={[
                                styles.checkbox,
                                isAgreed && styles.checkboxActive,
                            ]}>
                                {isAgreed && (
                                    <Ionicons name="checkmark" size={16} color="#FFFFFF" />
                                )}
                            </View>
                            <Text style={styles.termsText}>
                                I agree to the <Text style={styles.termsLink}>Terms & Conditions</Text> and <Text style={styles.termsLink}>Privacy Policy</Text>
                            </Text>
                        </TouchableOpacity>
                    </View>

                    <View style={{ height: 100 }} />
                </Animated.ScrollView>

                {/* Bottom Action Bar */}
                <View style={styles.bottomContainer}>
                    <View style={styles.bottomContent}>
                        <TouchableOpacity
                            style={[styles.submitButton, (!isAgreed || isLoading) && styles.submitButtonDisabled]}
                            onPress={handleSubmit(onSubmit)}
                            disabled={!isAgreed || isLoading}
                            activeOpacity={0.8}
                        >
                            <LinearGradient
                                colors={['#eab308', '#eab308']}
                                style={styles.submitGradient}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 0 }}
                            >
                                {isLoading ? (
                                    <ActivityIndicator size="small" color="#FFFFFF" />
                                ) : (
                                    <>
                                        <Text style={styles.submitButtonText}>Submit Booking</Text>
                                        <Ionicons name="arrow-forward" size={20} color="#FFFFFF" />
                                    </>
                                )}
                            </LinearGradient>
                        </TouchableOpacity>
                    </View>
                </View>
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
        backgroundColor: "#F8FAFC",
    },

    scrollContent: {
        paddingHorizontal: 20,
        paddingTop: 8,
    },

    header: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: 20,
    },

    backButton: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: "#F1F5F9",
        justifyContent: "center",
        alignItems: "center",
    },

    headerTitle: {
        fontSize: 20,
        fontWeight: "700",
        color: "#0F172A",
    },

    headerRight: {
        width: 44,
    },

    heroBanner: {
        borderRadius: 16,
        overflow: "hidden",
        marginBottom: 24,
        shadowColor: "#eab308",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
        elevation: 4,
    },

    heroGradient: {
        padding: 20,
    },

    heroContent: {
        alignItems: "center",
    },

    heroIcon: {
        width: 64,
        height: 64,
        borderRadius: 32,
        backgroundColor: "rgba(255,255,255,0.2)",
        justifyContent: "center",
        alignItems: "center",
        marginBottom: 12,
    },

    heroTitle: {
        fontSize: 22,
        fontWeight: "700",
        color: "#FFFFFF",
        marginBottom: 4,
    },

    heroSubtitle: {
        fontSize: 14,
        color: "rgba(255,255,255,0.8)",
        textAlign: "center",
    },

    formSection: {
        backgroundColor: "#FFFFFF",
        borderRadius: 16,
        padding: 16,
        borderWidth: 1,
        borderColor: "#E5E7EB",
    },

    sectionTitle: {
        fontSize: 18,
        fontWeight: "700",
        color: "#0F172A",
        marginBottom: 16,
    },

    inputGroup: {
        marginBottom: 14,
    },

    flex1: {
        flex: 1,
    },

    row: {
        flexDirection: "row",
        gap: 12,
    },

    inputLabel: {
        fontSize: 13,
        fontWeight: "600",
        color: "#374151",
        marginBottom: 6,
    },

    inputWrapper: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#F9FAFB",
        borderWidth: 1,
        borderColor: "#E5E7EB",
        borderRadius: 12,
        paddingHorizontal: 14,
        minHeight: 48,
    },

    inputWrapperError: {
        borderColor: "#EF4444",
        backgroundColor: "#FEF2F2",
    },

    input: {
        flex: 1,
        marginLeft: 10,
        fontSize: 15,
        color: "#0F172A",
        paddingVertical: 0,
        height: 48,
    },

    textArea: {
        height: 80,
        textAlignVertical: "top",
        paddingTop: 12,
    },

    errorText: {
        fontSize: 12,
        color: "#EF4444",
        marginTop: 4,
    },

    termsContainer: {
        marginTop: 16,
        paddingHorizontal: 4,
    },

    checkboxContainer: {
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
    },

    checkbox: {
        width: 24,
        height: 24,
        borderRadius: 6,
        borderWidth: 2,
        borderColor: "#D1D5DB",
        backgroundColor: "#FFFFFF",
        justifyContent: "center",
        alignItems: "center",
    },

    checkboxActive: {
        backgroundColor: "#eab308",
        borderColor: "#eab308",
    },

    termsText: {
        flex: 1,
        fontSize: 14,
        color: "#64748B",
        lineHeight: 20,
    },

    termsLink: {
        color: "#eab308",
        fontWeight: "600",
    },

    bottomContainer: {
        position: "absolute",
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: "#FFFFFF",
        borderTopWidth: 1,
        borderTopColor: "#E5E7EB",
        paddingHorizontal: 20,
        paddingVertical: 16,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: -2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 4,
    },

    bottomContent: {
        flexDirection: "row",
        alignItems: "center",
    },

    submitButton: {
        flex: 1,
        borderRadius: 14,
        overflow: "hidden",
    },

    submitButtonDisabled: {
        opacity: 0.5,
    },

    submitGradient: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        paddingVertical: 16,
        paddingHorizontal: 20,
        gap: 8,
    },

    submitButtonText: {
        color: "#FFFFFF",
        fontSize: 16,
        fontWeight: "700",
    },
});