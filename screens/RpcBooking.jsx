import { errorText } from "../utils/errorText";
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
import { getMyDocuments, submitRpcEnrollment } from "../service/rpcApi";
import Toast from "../components/Toast";
import { useSelector } from "react-redux";
import { useTheme } from "../contexts/ThemeContext";
import * as DocumentPicker from "expo-document-picker";
import { Pressable } from "react-native";
import TrackedTouchable from "../components/TrackedTouchable";
import { Analytics } from "../service/analytics";
import { accountMobile } from "../utils/mobile";
import GenderDropdown from "../components/customInputs/GenderDropdown";

// The server's name for each paper on this form
const SAVED_TYPE = { tenthMarksheet: "tenth-marksheet", aadhaarCard: "aadhaar", passport: "passport" };
const sameName = (a, b) => String(a || "").trim().replace(/\s+/g, " ").toLowerCase() === String(b || "").trim().replace(/\s+/g, " ").toLowerCase();

const clip = (value) => String(value ?? "").slice(0, 100);

export default function RpcBooking({ navigation, route }) {
    const course = route?.params?.course;
    const [isLoading, setIsLoading] = useState(false);
    const [isAgreed, setIsAgreed] = useState(false);
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const [toast, setToast] = useState({ visible: false, message: "", type: "success" });
    const [bookingFor, setBookingFor] = useState(null);
    const currentUser = useSelector((state) => state.auth.user);
    const { isDark, colors } = useTheme();

    const [documents, setDocuments] = useState({
        tenthMarksheet: null,
        aadhaarCard: null,
        passport: null,
    });

    const {
        control,
        handleSubmit,
        formState: { errors },
        reset,
        watch,
        setValue,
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

    // Papers from an earlier application: used again, so nobody uploads them twice
    const [savedSets, setSavedSets] = useState([]);
    const [savedSet, setSavedSet] = useState(null);
    const typedName = watch("name");

    useEffect(() => {
        if (!currentUser?.id) return;
        getMyDocuments().then(setSavedSets).catch(() => { }); // the form works without them
    }, [currentUser?.id]);

    useEffect(() => {
        // The student named in the form gets their own papers; another name never does by itself
        setSavedSet(savedSets.find((s) => sameName(s.studentName, typedName)) || null);
    }, [savedSets, typedName]);

    const savedPaper = (documentType) =>
        savedSet?.documents.some((d) => d.type === SAVED_TYPE[documentType])
            ? { saved: true, name: "Already uploaded", type: "application/pdf" }
            : null;

    const pickDocument = async (documentType) => {
        Analytics.logEvent("rpc_document_pick_tap", { document_type: documentType });
        try {
            const result = await DocumentPicker.getDocumentAsync({
                type: [
                    "application/pdf",
                    "image/jpeg",
                    "image/jpg",
                    "image/png",
                ],
                copyToCacheDirectory: true,
                multiple: false,
            });

            if (result.canceled) {
                return;
            }

            const file = result.assets[0];
            const maxSize = 300 * 1024;

            if (file.size && file.size > maxSize) {
                Analytics.logEvent("rpc_document_too_large", { document_type: documentType });
                Alert.alert(
                    "File Too Large",
                    "Please select a file smaller than 300 KB."
                );
                return;
            }

            setDocuments((prev) => ({
                ...prev,
                [documentType]: {
                    uri: file.uri,
                    name: file.name,
                    type: file.mimeType || "application/octet-stream",
                    size: file.size || 0,
                },
            }));

            Analytics.logEvent("rpc_document_selected", {
                document_type: documentType,
                file_kind: file.mimeType === "application/pdf" ? "pdf" : "image",
            });
        } catch (error) {
            Analytics.logEvent("rpc_document_pick_failed", { document_type: documentType });
            Alert.alert(
                "Upload Error",
                "Unable to select the document. Please try again."
            );
        }
    };

    const removeDocument = (documentType) => {
        Analytics.logEvent("rpc_document_removed", { document_type: documentType });
        setDocuments((prev) => ({
            ...prev,
            [documentType]: null,
        }));
    };

    useEffect(() => {
        Animated.timing(fadeAnim, {
            toValue: 1,
            duration: 600,
            useNativeDriver: true,
        }).start();
    }, []);

    const handleBookingForSelect = (value) => {
        setBookingFor(value);
        Analytics.logEvent("rpc_booking_for_select", { booking_for: value });
        if (value === "me" && currentUser) {
            setValue("name", currentUser.name || "", { shouldValidate: true });
            setValue("email", currentUser.email || "", { shouldValidate: true });
            setValue("mobile", accountMobile(currentUser));
        } else {
            setValue("name", "");
            setValue("email", "");
            setValue("mobile", "");
        }
    };

    const toggleAgreed = () => {
        const next = !isAgreed;
        setIsAgreed(next);
        Analytics.logEvent("rpc_terms_toggle", { agreed: next ? 1 : 0 });
    };

    const validateMobile = (value) => {
        const mobileRegex = /^[0-9]{10}$/;
        return mobileRegex.test(value) || "Please enter a valid 10-digit mobile number";
    };

    const validateEmail = (value) => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(value) || "Please enter a valid email address";
    };

    const DocumentUploadField = ({
        title,
        description,
        documentType,
        required = true,
    }) => {
        const file = documents[documentType] || savedPaper(documentType);

        return (
            <View style={styles.documentContainer}>
                {/* Title */}
                <View style={styles.documentTitleRow}>
                    <Text style={styles.documentTitle}>
                        {title}
                    </Text>

                    {required && (
                        <Text style={styles.requiredText}>*</Text>
                    )}
                </View>

                {/* Description */}
                <Text style={styles.documentDescription}>
                    {description}
                </Text>

                {/* Selected File */}
                {file ? (
                    <View style={styles.selectedFileContainer}>
                        <View style={styles.fileIconContainer}>
                            <Ionicons
                                name={
                                    file.type === "application/pdf"
                                        ? "document-text"
                                        : "image"
                                }
                                size={26}
                                color="#4F46E5"
                            />
                        </View>

                        <View style={styles.fileInfo}>
                            <Text
                                style={styles.fileName}
                                numberOfLines={1}
                            >
                                {file.name}
                            </Text>

                            <Text style={styles.fileSize}>
                                {file.saved ? "From your last application" : file.size
                                    ? `${(file.size / 1024).toFixed(2)} KB`
                                    : "File selected"}
                            </Text>
                        </View>

                        {file.saved ? (
                            <Pressable
                                style={styles.removeButton}
                                onPress={() => pickDocument(documentType)}
                                accessibilityRole="button"
                                accessibilityLabel={`Change ${title}`}
                            >
                                <Text style={{ color: "#2563EB", fontWeight: "700" }}>Change</Text>
                            </Pressable>
                        ) : (
                            <Pressable
                                style={styles.removeButton}
                                onPress={() => removeDocument(documentType)}
                            >
                                <Ionicons
                                    name="close-circle"
                                    size={25}
                                    color="#DC2626"
                                />
                            </Pressable>
                        )}
                    </View>
                ) : (
                    /* Upload Button */
                    <Pressable
                        style={styles.uploadButton}
                        onPress={() => pickDocument(documentType)}
                    >
                        <View style={styles.uploadIconContainer}>
                            <Ionicons
                                name="cloud-upload-outline"
                                size={28}
                                color="#4F46E5"
                            />
                        </View>

                        <View style={styles.uploadTextContainer}>
                            <Text style={styles.uploadTitle}>
                                Upload Document
                            </Text>

                            <Text style={styles.uploadSubtitle}>
                                PDF, JPG or PNG • Max 300 KB
                            </Text>
                        </View>

                        <Ionicons
                            name="chevron-forward"
                            size={20}
                            color="#777"
                        />
                    </Pressable>
                )}
            </View>
        );
    };

    const onInvalid = (formErrors) => {
        Analytics.logEvent("rpc_form_validation_failed", {
            fields: clip(Object.keys(formErrors || {}).join(",")),
        });
    };

    const onSubmit = async (data) => {
        if (!bookingFor) {
            Analytics.logEvent("rpc_submit_blocked", { reason: "booking_for_missing" });
            Alert.alert(
                "Selection Required",
                "Please select whether this booking is for you or someone else."
            );
            return;
        }

        if (!isAgreed) {
            Analytics.logEvent("rpc_submit_blocked", { reason: "terms_not_agreed" });
            setToast({
                visible: true,
                message: "Please agree to the terms and conditions",
                type: "error",
            });
            return;
        }

        if (Object.keys(SAVED_TYPE).some((type) => !documents[type] && !savedPaper(type))) {
            Analytics.logEvent("rpc_submit_blocked", { reason: "documents_missing" });
            Alert.alert(
                "Documents Required",
                "Please upload your 10th marksheet, Aadhaar card and passport."
            );
            return;
        }

        Analytics.logEvent("rpc_submit_attempt", { booking_for: bookingFor });
        setIsLoading(true);

        try {
            const enrollmentResponse = await submitRpcEnrollment({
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

                tenthMarksheet: documents.tenthMarksheet,
                aadhaarCard: documents.aadhaarCard,
                passport: documents.passport,
                savedFrom: savedSet?.from,
            });

            if (!enrollmentResponse?.success) {
                throw new Error(
                    enrollmentResponse?.message ||
                    "Failed to create RPC enrollment"
                );
            }
            const enrollmentId = enrollmentResponse.data;

            if (!enrollmentId) {
                throw new Error(
                    "Enrollment ID was not returned from server."
                );
            }

            Analytics.logEvent("rpc_enrollment_created", { booking_for: bookingFor });
            setIsLoading(false);

            navigation.navigate("RptoSelection", {
                enrollmentId,
                course,
                userInfo: {
                    name: data.name,
                    email: data.email,
                    mobile: data.mobile,
                    city: data.city,
                },
            });

        } catch (error) {
            Analytics.logEvent("rpc_enrollment_failed", { booking_for: bookingFor });
            setIsLoading(false);
            setToast({
                visible: true,
                message:
                    errorText(error, "Something went wrong. Please try again."),

                type: "error",
            });
        }
    };

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
            <StatusBar barStyle={isDark ? "light-content" : "dark-content"} backgroundColor={colors.background} />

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
                    <View style={[styles.header, { backgroundColor: colors.background, borderBottomColor: colors.border }]}>
                        <TrackedTouchable
                            trackName="rpc_back_tap"
                            onPress={() => navigation.goBack()}
                            style={[styles.backButton, { backgroundColor: colors.card }]}
                            activeOpacity={0.7}
                        >
                            <Ionicons name="chevron-back" size={24} color={colors.text} />
                        </TrackedTouchable>
                        <Text style={[styles.headerTitle, { color: colors.text }]}>
                            {course?.courseName ? `${course.courseName} Registration` : "RPC Registration"}
                        </Text>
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
                                <Text style={styles.heroTitle}>
                                    {course?.courseName || "Remote Pilot Certificate"}
                                </Text>
                                <Text style={styles.heroSubtitle}>
                                    Enroll now for DGCA approved RPC training
                                </Text>
                            </View>
                        </LinearGradient>
                    </View>
                    <View style={styles.bookingForSection}>
                        <Text style={[styles.bookingForLabel, { color: colors.text }]}>Who is this booking for?</Text>
                        <View style={styles.bookingForRow}>
                            <TouchableOpacity
                                style={[styles.bookingForOption, { backgroundColor: colors.card, borderColor: colors.border }, bookingFor === "me" && styles.bookingForOptionActive]}
                                onPress={() => handleBookingForSelect("me")}
                            >
                                <Ionicons
                                    name="person"
                                    size={20}
                                    color={bookingFor === "me" ? "#FFFFFF" : "#eab308"}
                                />
                                <Text style={[styles.bookingForText, { color: colors.text }, bookingFor === "me" && styles.bookingForTextActive]}>
                                    For Me
                                </Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={[styles.bookingForOption, { backgroundColor: colors.card, borderColor: colors.border }, bookingFor === "other" && styles.bookingForOptionActive]}
                                onPress={() => handleBookingForSelect("other")}
                            >
                                <Ionicons
                                    name="people"
                                    size={20}
                                    color={bookingFor === "other" ? "#FFFFFF" : "#eab308"}
                                />
                                <Text style={[styles.bookingForText, { color: colors.text }, bookingFor === "other" && styles.bookingForTextActive]}>
                                    For Other
                                </Text>
                            </TouchableOpacity>
                        </View>
                    </View>

                    {/* Form Section */}
                    <View style={[styles.formSection, { backgroundColor: colors.card, borderColor: colors.border }]}>
                        <Text style={[styles.sectionTitle, { color: colors.text }]}>📋 Personal Information</Text>

                        {/* Name */}
                        <View style={styles.inputGroup}>
                            <Text style={[styles.inputLabel, { color: colors.text }]}>Full Name *</Text>
                            <Controller
                                control={control}
                                name="name"
                                rules={{ required: "Full name is required" }}
                                render={({ field: { value, onChange } }) => (
                                    <View style={[
                                        styles.inputWrapper,
                                        { backgroundColor: colors.background, borderColor: colors.border },
                                        errors.name && styles.inputError
                                    ]}>
                                        <Ionicons name="person-outline" size={20} color={colors.textSecondary} />
                                        <TextInput
                                            style={[styles.input, { color: colors.text }]}
                                            placeholder="Enter your full name"
                                            placeholderTextColor={colors.textSecondary}
                                            value={value}
                                            onChangeText={onChange}
                                            editable={bookingFor !== "me"}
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
                            <Text style={[styles.inputLabel, { color: colors.text }]}>Email Address *</Text>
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
                                        { backgroundColor: colors.background, borderColor: colors.border },
                                        errors.email && styles.inputWrapperError
                                    ]}>
                                        <Ionicons name="mail-outline" size={20} color={colors.textSecondary} />
                                        <TextInput
                                            style={[styles.input, { color: colors.text }]}
                                            value={value}
                                            onChangeText={onChange}
                                            placeholder="Enter your email"
                                            placeholderTextColor={colors.textSecondary}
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
                            <Text style={[styles.inputLabel, { color: colors.text }]}>Mobile Number *</Text>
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
                                        { backgroundColor: colors.background, borderColor: colors.border },
                                        errors.mobile && styles.inputWrapperError
                                    ]}>
                                        <Ionicons name="call-outline" size={20} color={colors.textSecondary} />
                                        <TextInput
                                            style={[styles.input, { color: colors.text }]}
                                            value={value}
                                            onChangeText={onChange}
                                            placeholder="Enter 10-digit mobile number"
                                            placeholderTextColor={colors.textSecondary}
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
                                <Text style={[styles.inputLabel, { color: colors.text }]}>Age *</Text>
                                <Controller
                                    control={control}
                                    name="age"
                                    rules={{
                                        required: "Age is required",
                                        min: { value: 18, message: "Minimum age is 18" },
                                        max: { value: 65, message: "Maximum age is 65" },
                                    }}
                                    render={({ field: { onChange, value } }) => (
                                        <View style={[
                                            styles.inputWrapper,
                                            { backgroundColor: colors.background, borderColor: colors.border },
                                            errors.age && styles.inputWrapperError
                                        ]}>
                                            <Ionicons name="calendar-outline" size={20} color={colors.textSecondary} />
                                            <TextInput
                                                style={[styles.input, { color: colors.text }]}
                                                value={value}
                                                onChangeText={onChange}
                                                placeholder="Age"
                                                placeholderTextColor={colors.textSecondary}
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
                                <Text style={[styles.inputLabel, { color: colors.text }]}>Gender *</Text>
                                <Controller
                                    control={control}
                                    name="gender"
                                    rules={{ required: "Gender is required" }}
                                    render={({ field: { onChange, value } }) => (
                                        <GenderDropdown
                                            value={value}
                                            onChange={onChange}
                                            placeholder="Select"
                                            iconColor={colors.textSecondary}
                                            textStyle={{ color: colors.text }}
                                            style={[
                                                styles.inputWrapper,
                                                { backgroundColor: colors.background, borderColor: colors.border },
                                                errors.gender && styles.inputWrapperError
                                            ]}
                                        />
                                    )}
                                />
                                {errors.gender && (
                                    <Text style={styles.errorText}>{errors.gender.message}</Text>
                                )}
                            </View>
                        </View>

                        {/* Address */}
                        <View style={styles.inputGroup}>
                            <Text style={[styles.inputLabel, { color: colors.text }]}>Address *</Text>
                            <Controller
                                control={control}
                                name="address"
                                rules={{ required: "Address is required" }}
                                render={({ field: { onChange, value } }) => (
                                    <View style={[
                                        styles.inputWrapper,
                                        { backgroundColor: colors.background, borderColor: colors.border },
                                        errors.address && styles.inputWrapperError
                                    ]}>
                                        <Ionicons name="location-outline" size={20} color={colors.textSecondary} />
                                        <TextInput
                                            style={[styles.input, styles.textArea, { color: colors.text }]}
                                            value={value}
                                            onChangeText={onChange}
                                            placeholder="Enter your full address"
                                            placeholderTextColor={colors.textSecondary}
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
                                <Text style={[styles.inputLabel, { color: colors.text }]}>City</Text>
                                <Controller
                                    control={control}
                                    name="city"
                                    render={({ field: { onChange, value } }) => (
                                        <View style={[styles.inputWrapper, { backgroundColor: colors.background, borderColor: colors.border }]}>
                                            <TextInput
                                                style={[styles.input, { color: colors.text }]}
                                                value={value}
                                                onChangeText={onChange}
                                                placeholder="City"
                                                placeholderTextColor={colors.textSecondary}
                                            />
                                        </View>
                                    )}
                                />
                            </View>
                            <View style={[styles.inputGroup, styles.flex1]}>
                                <Text style={[styles.inputLabel, { color: colors.text }]}>State</Text>
                                <Controller
                                    control={control}
                                    name="state"
                                    render={({ field: { onChange, value } }) => (
                                        <View style={[styles.inputWrapper, { backgroundColor: colors.background, borderColor: colors.border }]}>
                                            <TextInput
                                                style={[styles.input, { color: colors.text }]}
                                                value={value}
                                                onChangeText={onChange}
                                                placeholder="State"
                                                placeholderTextColor={colors.textSecondary}
                                            />
                                        </View>
                                    )}
                                />
                            </View>
                            <View style={[styles.inputGroup, styles.flex1]}>
                                <Text style={[styles.inputLabel, { color: colors.text }]}>Pincode</Text>
                                <Controller
                                    control={control}
                                    name="pincode"
                                    render={({ field: { onChange, value } }) => (
                                        <View style={[styles.inputWrapper, { backgroundColor: colors.background, borderColor: colors.border }]}>
                                            <TextInput
                                                style={[styles.input, { color: colors.text }]}
                                                value={value}
                                                onChangeText={onChange}
                                                placeholder="Pincode"
                                                placeholderTextColor={colors.textSecondary}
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
                            <Text style={[styles.inputLabel, { color: colors.text }]}>Message (Optional)</Text>
                            <Controller
                                control={control}
                                name="message"
                                render={({ field: { onChange, value } }) => (
                                    <View style={[styles.inputWrapper, { backgroundColor: colors.background, borderColor: colors.border }]}>
                                        <Ionicons name="chatbubble-outline" size={20} color={colors.textSecondary} />
                                        <TextInput
                                            style={[styles.input, styles.textArea, { color: colors.text }]}
                                            value={value}
                                            onChangeText={onChange}
                                            placeholder="Any additional message or requirements"
                                            placeholderTextColor={colors.textSecondary}
                                            multiline
                                            numberOfLines={3}
                                            textAlignVertical="top"
                                        />
                                    </View>
                                )}
                            />
                        </View>
                    </View>

                    <View style={styles.documentsSection}>

                        <Text style={styles.sectionTitle}>
                            Required Documents
                        </Text>

                        <Text style={styles.sectionDescription}>
                            Please upload the following documents to complete your
                            RPC enrollment.
                        </Text>
                        {savedSets.length > 0 && !savedSet && (
                            <View style={{ marginBottom: 14 }}>
                                <Text style={styles.sectionDescription}>Or use the documents you uploaded before for:</Text>
                                <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
                                    {savedSets.map((s) => (
                                        <Pressable
                                            key={s.from}
                                            onPress={() => setSavedSet(s)}
                                            style={styles.savedChip}
                                            accessibilityRole="button"
                                            accessibilityLabel={`Use the documents of ${s.studentName}`}
                                        >
                                            <Ionicons name="folder-open-outline" size={16} color="#4F46E5" />
                                            <Text style={{ color: "#4F46E5", fontWeight: "700" }}>{s.studentName}</Text>
                                        </Pressable>
                                    ))}
                                </View>
                            </View>
                        )}

                        <DocumentUploadField
                            title="10th Marksheet"
                            description="Upload your 10th standard marksheet."
                            documentType="tenthMarksheet"
                            required={true}
                        />

                        <DocumentUploadField
                            title="Aadhaar Card"
                            description="Upload a clear copy of your Aadhaar card."
                            documentType="aadhaarCard"
                            required={true}
                        />

                        <DocumentUploadField
                            title="Passport/Voter Id/Driving License"
                            description="Upload your passport/voter id/driving license"
                            documentType="passport"
                            required={true}
                        />

                    </View>

                    {/* Terms & Conditions */}
                    <View style={styles.termsContainer}>
                        <TouchableOpacity
                            style={styles.checkboxContainer}
                            onPress={toggleAgreed}
                            activeOpacity={0.7}
                        >
                            <View style={[
                                styles.checkbox,
                                { borderColor: colors.border },
                                isAgreed && styles.checkboxActive,
                            ]}>
                                {isAgreed && (
                                    <Ionicons name="checkmark" size={16} color="#FFFFFF" />
                                )}
                            </View>
                            <Text style={[styles.termsText, { color: colors.textSecondary }]}>
                                I agree to the{" "}
                                <Text
                                    style={styles.termsLink}
                                    onPress={() => {
                                        Analytics.logButton("rpc_terms_link_tap");
                                        navigation.navigate("TermsAndCondition");
                                    }}
                                >
                                    Terms & Conditions
                                </Text>
                                {" "}and{" "}
                                <Text
                                    style={styles.termsLink}
                                    onPress={() => {
                                        Analytics.logButton("rpc_privacy_link_tap");
                                        navigation.navigate("PrivacyPolicy");
                                    }}
                                >
                                    Privacy Policy
                                </Text>
                            </Text>
                        </TouchableOpacity>
                    </View>

                    <View style={{ height: 100 }} />
                </Animated.ScrollView>

                {/* Bottom Action Bar */}
                <View style={[styles.bottomContainer, { backgroundColor: colors.card, borderTopColor: colors.border }]}>
                    <View style={styles.bottomContent}>
                        <TrackedTouchable
                            trackName="rpc_submit_tap"
                            trackParams={{ booking_for: bookingFor || "none" }}
                            style={[styles.submitButton, (!isAgreed || isLoading) && styles.submitButtonDisabled]}
                            onPress={handleSubmit(onSubmit, onInvalid)}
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
                        </TrackedTouchable>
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
    savedChip: {
        flexDirection: "row", alignItems: "center", gap: 6, borderWidth: 1.5, borderColor: "#4F46E5",
        borderRadius: 20, paddingHorizontal: 14, minHeight: 40,
    },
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

    bookingForSection: {
        marginBottom: 20,
    },
    bookingForLabel: {
        fontSize: 14,
        fontWeight: "600",
        color: "#1E293B",
        marginBottom: 10,
    },
    bookingForRow: {
        flexDirection: "row",
        gap: 12,
    },
    bookingForOption: {
        flex: 1,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        paddingVertical: 14,
        borderRadius: 12,
        borderWidth: 1.5,
        borderColor: "#eab308",
        backgroundColor: "#FFFFFF",
    },
    bookingForOptionActive: {
        backgroundColor: "#eab308",
    },
    bookingForText: {
        fontSize: 14,
        fontWeight: "600",
        color: "#eab308",
    },
    bookingForTextActive: {
        color: "#FFFFFF",
    },
    documentsSection: {
        marginTop: 24,
        marginBottom: 20,
    },

    sectionTitle: {
        fontSize: 20,
        fontWeight: "700",
        color: "#111827",
        marginBottom: 6,
    },

    sectionDescription: {
        fontSize: 13,
        color: "#6B7280",
        lineHeight: 19,
        marginBottom: 18,
    },

    documentContainer: {
        marginBottom: 18,
    },

    documentTitleRow: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 5,
    },

    documentTitle: {
        fontSize: 15,
        fontWeight: "600",
        color: "#111827",
    },

    requiredText: {
        color: "#DC2626",
        fontSize: 16,
        marginLeft: 3,
    },

    documentDescription: {
        fontSize: 12,
        color: "#6B7280",
        marginBottom: 9,
    },

    uploadButton: {
        minHeight: 82,
        borderWidth: 1,
        borderColor: "#D1D5DB",
        borderStyle: "dashed",
        borderRadius: 12,
        paddingHorizontal: 14,
        paddingVertical: 12,
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#F9FAFB",
    },

    uploadIconContainer: {
        width: 48,
        height: 48,
        borderRadius: 10,
        backgroundColor: "#EEF2FF",
        alignItems: "center",
        justifyContent: "center",
        marginRight: 12,
    },

    uploadTextContainer: {
        flex: 1,
    },

    uploadTitle: {
        fontSize: 14,
        fontWeight: "600",
        color: "#111827",
        marginBottom: 4,
    },

    uploadSubtitle: {
        fontSize: 11,
        color: "#6B7280",
    },

    selectedFileContainer: {
        minHeight: 78,
        borderWidth: 1,
        borderColor: "#C7D2FE",
        borderRadius: 12,
        paddingHorizontal: 12,
        paddingVertical: 10,
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#F5F7FF",
    },

    fileIconContainer: {
        width: 46,
        height: 46,
        borderRadius: 10,
        backgroundColor: "#E0E7FF",
        alignItems: "center",
        justifyContent: "center",
        marginRight: 12,
    },

    fileInfo: {
        flex: 1,
    },

    fileName: {
        fontSize: 13,
        fontWeight: "600",
        color: "#111827",
        marginBottom: 4,
    },

    fileSize: {
        fontSize: 11,
        color: "#6B7280",
    },

    removeButton: {
        padding: 5,
        marginLeft: 8,
    },
});
