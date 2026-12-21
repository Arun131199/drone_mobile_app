import { errorText } from "../../utils/errorText";
import { Ionicons } from "@expo/vector-icons";
import React, { useState, useRef, useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import {
    ScrollView, KeyboardAvoidingView, StyleSheet, Text, TextInput, View, FlatList, Alert, Animated, Dimensions, StatusBar, Platform, ActivityIndicator } from "react-native";
import { TrackedModal as Modal } from "../../components/TrackedTouchable";
import {
    TrackedTouchableOpacity as TouchableOpacity,
    trackAction,
} from "../../components/TrackedTouchable";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from 'expo-linear-gradient';
import Calendar from "../../components/Calendar/Calendar";
import { useTheme } from "../../contexts/ThemeContext";
import { bookAppointment } from "../../service/appointmentApi";
import { useNavigation } from "@react-navigation/native";

const { width } = Dimensions.get('window');

export default function BookAppointmentScreen() {
    const navigation = useNavigation();
    const [_showDropdown, _setShowDropdown] = useState(false);
    const [calendarVisible, setCalendarVisible] = useState(false);
    const [timePickerVisible, setTimePickerVisible] = useState(false);
    const [selectedDate, setSelectedDate] = useState(null);
    const [selectedTime, setSelectedTime] = useState(null);
    const [currentStep, setCurrentStep] = useState(0);
    const { isDark, colors } = useTheme();
    const [isSubmitting, setIsSubmitting] = useState(false);
    // Animation values
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const slideAnim = useRef(new Animated.Value(50)).current;
    const scaleAnim = useRef(new Animated.Value(0.95)).current;
    const progressAnim = useRef(new Animated.Value(0)).current;
    const buttonScale = useRef(new Animated.Value(1)).current;

    const serviceOptions = [
        {
            label: "Drone Service",
            value: "drone_service",
            icon: "airplane-outline",
            description: "Professional drone services for various needs",
            color: "#eab308"
        },
        {
            label: "Drone Courses",
            value: "drone_courses",
            icon: "school-outline",
            description: "Learn to fly drones like a pro",
            color: "#059669"
        },
        {
            label: "Know More About RPC",
            value: "know_more_rpc",
            icon: "information-circle-outline",
            description: "Get detailed information about RPC",
            color: "#D97706"
        }
    ];

    const timeSlots = [
        "09:00 AM", "09:30 AM", "10:00 AM", "10:30 AM",
        "11:00 AM", "11:30 AM", "12:00 PM", "12:30 PM",
        "02:00 PM", "02:30 PM", "03:00 PM", "03:30 PM",
        "04:00 PM", "04:30 PM", "05:00 PM"
    ];

    const formSteps = [
        { title: "Personal Info", icon: "person-outline" },
        { title: "Service", icon: "options-outline" },
        { title: "Schedule", icon: "calendar-outline" },
        { title: "Confirm", icon: "checkmark-circle-outline" }
    ];

    const { control, reset, handleSubmit, formState: { errors }, watch, setValue, trigger } = useForm({
        defaultValues: {
            name: "",
            email: "",
            mobile: "",
            address: "",
            date: "",
            time: "",
            service: ""
        }
    });

    useEffect(() => {
        Animated.parallel([
            Animated.timing(fadeAnim, {
                toValue: 1,
                duration: 600,
                useNativeDriver: true,
            }),
            Animated.timing(slideAnim, {
                toValue: 0,
                duration: 600,
                useNativeDriver: true,
            }),
            Animated.spring(scaleAnim, {
                toValue: 1,
                friction: 8,
                tension: 40,
                useNativeDriver: true,
            })
        ]).start();

        // Animate progress bar
        Animated.timing(progressAnim, {
            toValue: (currentStep + 1) / formSteps.length,
            duration: 500,
            useNativeDriver: false,
        }).start();
    }, [currentStep]);

    const animateButton = () => {
        Animated.sequence([
            Animated.spring(buttonScale, {
                toValue: 0.95,
                useNativeDriver: true,
            }),
            Animated.spring(buttonScale, {
                toValue: 1,
                friction: 3,
                tension: 40,
                useNativeDriver: true,
            })
        ]).start();
    };

    const onSubmit = async (data) => {
        animateButton();
        setIsSubmitting(true);

        try {
            const res = await bookAppointment({
                fullName: data.name,
                email: data.email,
                mobile: data.mobile,
                service: data.service,
                address: data.address,
                appointmentDate: data.date,
                appointmentTime: data.time,
            });

            setIsSubmitting(false);

            if (res?.success) {
                Alert.alert(
                    "🎉 Booking Confirmed!",
                    res.message || "Your appointment has been booked successfully. We'll send you a confirmation email shortly.",
                    [
                        {
                            text: "OK",
                            onPress: trackAction("appointment_confirmation_dismiss", () => {
                                reset();
                                setCurrentStep(0);
                                setSelectedDate(null);
                                setSelectedTime(null);
                            }),
                        }
                    ]
                );
            } else {
                Alert.alert("Error", res?.message || "Failed to book appointment. Please try again.");
            }
        } catch (error) {
            setIsSubmitting(false);
            Alert.alert("Error", errorText(error, "Failed to book appointment. Please try again."));
        }
    };

    const getServiceLabel = (value) => {
        const service = serviceOptions.find(option => option.value === value);
        return service ? service.label : "Select a service";
    };

    const getServiceIcon = (value) => {
        const service = serviceOptions.find(option => option.value === value);
        return service ? service.icon : "options-outline";
    };

    const formatDate = (date) => {
        if (!date) return "";
        const options = { year: 'numeric', month: 'long', day: 'numeric' };
        return date.toLocaleDateString('en-US', options);
    };

    const progressWidth = progressAnim.interpolate({
        inputRange: [0, 1],
        outputRange: ['0%', '100%'],
    });

    const renderStepIndicator = () => (
        <View style={styles.stepIndicatorContainer}>
            <View style={styles.stepsRow}>
                {formSteps.map((step, index) => (
                    <View key={index} style={styles.stepItem}>
                        <View style={[
                            styles.stepCircle,
                            index <= currentStep && styles.stepCircleActive,
                            index < currentStep && styles.stepCircleCompleted
                        ]}>
                            {index < currentStep ? (
                                <Ionicons name="checkmark" size={16} color="#fff" />
                            ) : (
                                <Ionicons
                                    name={step.icon}
                                    size={16}
                                    color={index <= currentStep ? "#fff" : "#9CA3AF"}
                                />
                            )}
                        </View>
                        <Text style={[
                            styles.stepTitle,
                            index <= currentStep && styles.stepTitleActive
                        ]}>
                            {step.title}
                        </Text>
                    </View>
                ))}
            </View>
            <View style={styles.progressBarContainer}>
                <Animated.View style={[styles.progressBar, { width: progressWidth }]} />
            </View>
        </View>
    );

    const renderPersonalInfoStep = () => (
        <Animated.View style={[
            styles.stepContent,
            {
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }, { scale: scaleAnim }]
            }
        ]}>
            <View style={[styles.stepCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <View style={styles.stepHeader}>
                    <Ionicons name="person-outline" size={24} color="#eab308" />
                    <Text style={[styles.stepHeaderText, { color: colors.text }]}>Personal Information</Text>
                </View>

                <Controller
                    name="name"
                    control={control}
                    rules={{
                        required: "Full name is required",
                        minLength: { value: 3, message: "Name must be at least 3 characters" }
                    }}
                    render={({ field: { value, onChange } }) => (
                        <View style={styles.inputContainer}>
                            <Text style={[styles.label, { color: colors.text }]}>
                                <Ionicons name="person" size={16} color="#eab308" /> Full Name
                            </Text>
                            <TextInput
                                style={[
                                    styles.input,
                                    { backgroundColor: colors.background, borderColor: colors.border, color: colors.text },
                                    errors.name && styles.inputError
                                ]}
                                placeholder="Enter your full name"
                                placeholderTextColor={colors.textSecondary}
                                onChangeText={onChange}
                                value={value}
                            />
                            {errors.name && (
                                <View style={styles.errorContainer}>
                                    <Ionicons name="alert-circle" size={14} color="#EF4444" />
                                    <Text style={styles.errorText}>{errors.name.message}</Text>
                                </View>
                            )}
                        </View>
                    )}
                />

                <Controller
                    name="email"
                    control={control}
                    rules={{
                        required: "Email is required",
                        pattern: {
                            value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                            message: "Invalid email address"
                        }
                    }}
                    render={({ field: { value, onChange } }) => (
                        <View style={styles.inputContainer}>
                            <Text style={[styles.label, { color: colors.text }]}>
                                <Ionicons name="mail" size={16} color="#eab308" /> Email
                            </Text>
                            <TextInput
                                style={[
                                    styles.input,
                                    { backgroundColor: colors.background, borderColor: colors.border, color: colors.text },
                                    errors.email && styles.inputError
                                ]}
                                placeholder="Enter your email"
                                placeholderTextColor={colors.textSecondary}
                                onChangeText={onChange}
                                value={value}
                                keyboardType="email-address"
                                autoCapitalize="none"
                            />
                            {errors.email && (
                                <View style={styles.errorContainer}>
                                    <Ionicons name="alert-circle" size={14} color="#EF4444" />
                                    <Text style={styles.errorText}>{errors.email.message}</Text>
                                </View>
                            )}
                        </View>
                    )}
                />

                <Controller
                    name="mobile"
                    control={control}
                    rules={{
                        required: "Mobile number is required",
                        pattern: {
                            value: /^[0-9]{10}$/,
                            message: "Enter a valid 10-digit mobile number"
                        }
                    }}
                    render={({ field: { value, onChange } }) => (
                        <View style={styles.inputContainer}>
                            <Text style={[styles.label, { color: colors.text }]}>
                                <Ionicons name="call" size={16} color="#eab308" /> Mobile Number
                            </Text>
                            <TextInput
                                style={[
                                    styles.input,
                                    { backgroundColor: colors.background, borderColor: colors.border, color: colors.text },
                                    errors.mobile && styles.inputError
                                ]}
                                placeholder="Enter your mobile number"
                                placeholderTextColor={colors.textSecondary}
                                onChangeText={onChange}
                                value={value}
                                keyboardType="phone-pad"
                                maxLength={10}
                            />
                            {errors.mobile && (
                                <View style={styles.errorContainer}>
                                    <Ionicons name="alert-circle" size={14} color="#EF4444" />
                                    <Text style={styles.errorText}>{errors.mobile.message}</Text>
                                </View>
                            )}
                        </View>
                    )}
                />

                <Controller
                    name="address"
                    control={control}
                    rules={{ required: "Address is required" }}
                    render={({ field: { value, onChange } }) => (
                        <View style={styles.inputContainer}>
                            <Text style={[styles.label, { color: colors.text }]}>
                                <Ionicons name="location" size={16} color="#eab308" /> Address
                            </Text>
                            <TextInput
                                style={[
                                    styles.input,
                                    styles.addressInput,
                                    { backgroundColor: colors.background, borderColor: colors.border, color: colors.text },
                                    errors.address && styles.inputError
                                ]}
                                placeholder="Enter your address"
                                placeholderTextColor={colors.textSecondary}
                                onChangeText={onChange}
                                value={value}
                                multiline
                                numberOfLines={3}
                            />
                            {errors.address && (
                                <View style={styles.errorContainer}>
                                    <Ionicons name="alert-circle" size={14} color="#EF4444" />
                                    <Text style={styles.errorText}>{errors.address.message}</Text>
                                </View>
                            )}
                        </View>
                    )}
                />
            </View>
        </Animated.View>
    );

    const renderServiceStep = () => (
        <Animated.View style={[
            styles.stepContent,
            {
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }, { scale: scaleAnim }]
            }
        ]}>
            <View style={[styles.stepCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <View style={styles.stepHeader}>
                    <Ionicons name="options-outline" size={24} color="#059669" />
                    <Text style={[styles.stepHeaderText, { color: colors.text }]}>Select Service</Text>
                </View>
                <Controller
                    name="service"
                    control={control}
                    rules={{ required: "Please select a service" }}
                    render={({ field: { value } }) => (
                        <View>
                            {serviceOptions.map((option) => {
                                const isSelected = value === option.value;
                                return (
                                    <TouchableOpacity
                                        key={option.value}
                                        style={[
                                            styles.serviceCard,
                                            { backgroundColor: colors.background, borderColor: colors.border },
                                            isSelected && styles.serviceCardSelected
                                        ]}
                                        onPress={() => {
                                            setValue('service', option.value, { shouldValidate: true });
                                        }}
                                    >
                                        <View style={[styles.serviceIconContainer, { backgroundColor: option.color + '20' }]}>
                                            <Ionicons name={option.icon} size={24} color={option.color} />
                                        </View>
                                        <View style={styles.serviceInfo}>
                                            <Text style={[styles.serviceCardTitle, { color: isSelected ? '#000000' : colors.text }]}>{option.label}</Text>
                                            <Text style={[styles.serviceCardDescription, { color: isSelected ? '#374151' : colors.textSecondary }]}>{option.description}</Text>
                                        </View>
                                        {isSelected && (
                                            <Ionicons name="checkmark-circle" size={24} color={option.color} />
                                        )}
                                    </TouchableOpacity>
                                );
                            })}
                            {errors.service && (
                                <View style={styles.errorContainer}>
                                    <Ionicons name="alert-circle" size={14} color="#EF4444" />
                                    <Text style={styles.errorText}>{errors.service.message}</Text>
                                </View>
                            )}
                        </View>
                    )}
                />
            </View>
        </Animated.View>
    );

    const renderScheduleStep = () => (
        <Animated.View style={[
            styles.stepContent,
            {
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }, { scale: scaleAnim }]
            }
        ]}>
            <View style={[styles.stepCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <View style={styles.stepHeader}>
                    <Ionicons name="calendar-outline" size={24} color="#D97706" />
                    <Text style={[styles.stepHeaderText, { color: colors.text }]}>Schedule Appointment</Text>
                </View>

                <Controller
                    name="date"
                    control={control}
                    rules={{ required: "Date is required" }}
                    render={({ field: { value } }) => (
                        <View style={styles.inputContainer}>
                            <Text style={[styles.label, { color: colors.text }]}>
                                <Ionicons name="calendar" size={16} color="#D97706" /> Select Date
                            </Text>
                            <TouchableOpacity
                                style={[
                                    styles.scheduleButton,
                                    { backgroundColor: colors.background, borderColor: colors.border },
                                    errors.date && styles.inputError
                                ]}
                                onPress={() => setCalendarVisible(true)}
                            >
                                <Ionicons name="calendar-outline" size={20} color="#D97706" />
                                <Text style={[
                                    styles.scheduleButtonText,
                                    { color: colors.text },
                                    !value && styles.placeholderText
                                ]}>
                                    {value || "Choose a date"}
                                </Text>
                                <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
                            </TouchableOpacity>
                            {errors.date && (
                                <View style={styles.errorContainer}>
                                    <Ionicons name="alert-circle" size={14} color="#EF4444" />
                                    <Text style={styles.errorText}>{errors.date.message}</Text>
                                </View>
                            )}
                        </View>
                    )}
                />

                <Controller
                    name="time"
                    control={control}
                    rules={{ required: "Time is required" }}
                    render={({ field: { value } }) => (
                        <View style={styles.inputContainer}>
                            <Text style={[styles.label, { color: colors.text }]}>
                                <Ionicons name="time" size={16} color="#D97706" /> Select Time
                            </Text>
                            <TouchableOpacity
                                style={[
                                    styles.scheduleButton,
                                    { backgroundColor: colors.background, borderColor: colors.border },
                                    errors.time && styles.inputError
                                ]}
                                onPress={() => setTimePickerVisible(true)}
                            >
                                <Ionicons name="time-outline" size={20} color="#D97706" />
                                <Text style={[
                                    styles.scheduleButtonText,
                                    { color: colors.text },
                                    !value && styles.placeholderText
                                ]}>
                                    {value || "Choose a time"}
                                </Text>
                                <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
                            </TouchableOpacity>
                            {errors.time && (
                                <View style={styles.errorContainer}>
                                    <Ionicons name="alert-circle" size={14} color="#EF4444" />
                                    <Text style={styles.errorText}>{errors.time.message}</Text>
                                </View>
                            )}
                        </View>
                    )}
                />
            </View>
        </Animated.View>
    );

    const renderConfirmationStep = () => {
        const formData = watch();
        const selectedService = serviceOptions.find(s => s.value === formData.service);

        return (
            <Animated.View style={[
                styles.stepContent,
                {
                    opacity: fadeAnim,
                    transform: [{ translateY: slideAnim }, { scale: scaleAnim }]
                }
            ]}>
                <View style={[styles.stepCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                    <View style={styles.stepHeader}>
                        <Ionicons name="checkmark-circle-outline" size={24} color="#eab308" />
                        <Text style={[styles.stepHeaderText, { color: colors.text }]}>Confirm Your Booking</Text>
                    </View>

                    <View style={[styles.confirmationCard, { backgroundColor: colors.background, borderColor: colors.border }]}>
                        <View style={styles.confirmationItem}>
                            <Ionicons name="person" size={20} color="#eab308" />
                            <View style={styles.confirmationInfo}>
                                <Text style={[styles.confirmationLabel, { color: colors.textSecondary }]}>Name</Text>
                                <Text style={[styles.confirmationValue, { color: colors.text }]}>{formData.name}</Text>
                            </View>
                        </View>

                        <View style={styles.confirmationItem}>
                            <Ionicons name="mail" size={20} color="#eab308" />
                            <View style={styles.confirmationInfo}>
                                <Text style={[styles.confirmationLabel, { color: colors.textSecondary }]}>Email</Text>
                                <Text style={[styles.confirmationValue, { color: colors.text }]}>{formData.email}</Text>
                            </View>
                        </View>

                        <View style={styles.confirmationItem}>
                            <Ionicons name="call" size={20} color="#eab308" />
                            <View style={styles.confirmationInfo}>
                                <Text style={[styles.confirmationLabel, { color: colors.textSecondary }]}>Mobile</Text>
                                <Text style={[styles.confirmationValue, { color: colors.text }]}>{formData.mobile}</Text>
                            </View>
                        </View>

                        {selectedService && (
                            <View style={styles.confirmationItem}>
                                <Ionicons name={selectedService.icon} size={20} color="#eab308" />
                                <View style={styles.confirmationInfo}>
                                    <Text style={[styles.confirmationLabel, { color: colors.textSecondary }]}>Service</Text>
                                    <Text style={[styles.confirmationValue, { color: colors.text }]}>{selectedService.label}</Text>
                                </View>
                            </View>
                        )}

                        <View style={styles.confirmationItem}>
                            <Ionicons name="calendar" size={20} color="#eab308" />
                            <View style={styles.confirmationInfo}>
                                <Text style={[styles.confirmationLabel, { color: colors.textSecondary }]}>Date & Time</Text>
                                <Text style={[styles.confirmationValue, { color: colors.text }]}>
                                    {formData.date} at {formData.time}
                                </Text>
                            </View>
                        </View>
                    </View>
                </View>
            </Animated.View>
        );
    };

    const renderCurrentStep = () => {
        switch (currentStep) {
            case 0:
                return renderPersonalInfoStep();
            case 1:
                return renderServiceStep();
            case 2:
                return renderScheduleStep();
            case 3:
                return renderConfirmationStep();
            default:
                return null;
        }
    };

    const handleNextStep = async () => {
        let fieldsToValidate = [];

        switch (currentStep) {
            case 0:
                fieldsToValidate = ['name', 'email', 'mobile', 'address'];
                break;
            case 1:
                fieldsToValidate = ['service'];
                break;
            case 2:
                fieldsToValidate = ['date', 'time'];
                break;
        }

        const isValid = await trigger(fieldsToValidate);
        if (isValid) {
            if (currentStep < 3) {
                setCurrentStep(currentStep + 1);
            }
        }
    };

    return (
        <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
            <StatusBar barStyle={isDark ? "light-content" : "dark-content"} backgroundColor={colors.background} />
            <KeyboardAvoidingView
                style={styles.keyboardAvoidingView}
                behavior={Platform.OS === "ios" ? "padding" : "height"}
            >
            <ScrollView
                contentContainerStyle={styles.scrollContent}
                keyboardShouldPersistTaps="handled"
                keyboardDismissMode={Platform.OS === "ios" ? "interactive" : "on-drag"}
            >
                <LinearGradient
                    colors={['#eab308', '#eab308']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.header}
                >
                    <View style={styles.container}>
                        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
                            <Ionicons name="chevron-back" size={24} color="#fff" />
                        </TouchableOpacity>
                        <Text style={styles.heading}>Book Your Appointment</Text>
                    </View>
                    {renderStepIndicator()}
                </LinearGradient>

                <View style={[styles.formContainer, { backgroundColor: colors.background }]}>
                    <View style={{ marginTop: 20 }}>
                        {renderCurrentStep()}
                    </View>
                    <View style={styles.navigationButtons}>
                        {currentStep > 0 && (
                            <TouchableOpacity
                                style={[styles.backNavButton, { backgroundColor: colors.card, borderColor: colors.border }]}
                                onPress={() => setCurrentStep(currentStep - 1)}
                            >
                                <Ionicons name="arrow-back" size={20} color="#eab308" />
                                <Text style={styles.backNavText}>Back</Text>
                            </TouchableOpacity>
                        )}

                        {currentStep < 3 ? (
                            <TouchableOpacity
                                style={[styles.nextButton, currentStep > 0 && styles.nextButtonHalf]}
                                onPress={handleNextStep}
                            >
                                <Text style={styles.nextButtonText}>Next</Text>
                                <Ionicons name="arrow-forward" size={20} color="#fff" />
                            </TouchableOpacity>
                        ) : (
                            <Animated.View style={[
                                styles.submitButtonContainer,
                                { transform: [{ scale: buttonScale }] }
                            ]}>
                                <TouchableOpacity
                                    style={[styles.submitButton, isSubmitting && { opacity: 0.6 }]}
                                    onPress={handleSubmit(onSubmit)}
                                    disabled={isSubmitting}
                                >
                                    <LinearGradient
                                        colors={['#eab308', '#eab308']}
                                        start={{ x: 0, y: 0 }}
                                        end={{ x: 1, y: 0 }}
                                        style={styles.submitGradient}
                                    >
                                        {isSubmitting ? (
                                            <ActivityIndicator color="#fff" size="small" />
                                        ) : (
                                            <>
                                                <Ionicons name="checkmark-circle" size={24} color="#fff" />
                                                <Text style={styles.submitButtonText}>Confirm Booking</Text>
                                            </>
                                        )}
                                    </LinearGradient>
                                </TouchableOpacity>
                            </Animated.View>
                        )}
                    </View>
                </View>
                {/* Modals remain the same */}
                <Modal
                    visible={calendarVisible}
                    transparent
                    animationType="slide"
                >
                    <View style={styles.modalOverlay}>
                        <View style={[styles.modalContent, { backgroundColor: colors.card }]}>
                            <View style={styles.modalHeader}>
                                <Text style={[styles.modalTitle, { color: colors.text }]}>Select Date</Text>
                                <TouchableOpacity
                                    onPress={() => setCalendarVisible(false)}
                                    style={styles.modalClose}
                                >
                                    <Ionicons name="close" size={24} color={colors.textSecondary} />
                                </TouchableOpacity>
                            </View>
                            <Calendar
                                value={selectedDate}
                                minDate={new Date()}
                                primaryColor="#eab308"
                                onDateSelect={(date) => {
                                    setSelectedDate(date);
                                    const formattedDate = formatDate(date);
                                    setValue('date', formattedDate, { shouldValidate: true });
                                    setCalendarVisible(false);
                                }}
                            />
                        </View>
                    </View>
                </Modal>
                <Modal
                    visible={timePickerVisible}
                    transparent
                    animationType="slide"
                >
                    <View style={styles.modalOverlay}>
                        <View style={[styles.modalContent, { backgroundColor: colors.card }]}>
                            <View style={styles.modalHeader}>
                                <Text style={[styles.modalTitle, { color: colors.text }]}>Select Time</Text>
                                <TouchableOpacity
                                    onPress={() => setTimePickerVisible(false)}
                                    style={styles.modalClose}
                                >
                                    <Ionicons name="close" size={24} color={colors.textSecondary} />
                                </TouchableOpacity>
                            </View>
                            <FlatList
                                data={timeSlots}
                                keyExtractor={(item) => item}
                                style={styles.timeList}
                                renderItem={({ item }) => (
                                    <TouchableOpacity
                                        style={[
                                            styles.timeSlot,
                                            { backgroundColor: colors.background, borderColor: colors.border },
                                            selectedTime === item && styles.timeSlotSelected
                                        ]}
                                        onPress={() => {
                                            setSelectedTime(item);
                                            setValue('time', item, { shouldValidate: true });
                                            setTimePickerVisible(false);
                                        }}
                                    >
                                        <Text style={[
                                            styles.timeSlotText,
                                            { color: colors.text },
                                            selectedTime === item && styles.timeSlotTextSelected
                                        ]}>
                                            {item}
                                        </Text>
                                    </TouchableOpacity>
                                )}
                                numColumns={3}
                            />
                        </View>
                    </View>
                </Modal>
            </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: '#F9FAFB',
    },
    keyboardAvoidingView: {
        flex: 1,
    },
    scrollContent: {
        flexGrow: 1,
    },
    header: {
        paddingTop: Platform.OS === 'ios' ? 0 : 20,
        paddingBottom: 20,
        borderBottomLeftRadius: 30,
        borderBottomRightRadius: 30,
        shadowColor: '#eab308',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.3,
        shadowRadius: 20,
        elevation: 10,
    },
    container: {
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 20,
        paddingVertical: 20,
    },
    backButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    heading: {
        fontSize: 24,
        fontWeight: "800",
        marginLeft: 15,
        color: '#fff',
        letterSpacing: 0.5,
    },
    stepIndicatorContainer: {
        paddingHorizontal: 20,
        marginTop: 10,
    },
    stepsRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 15,
    },
    stepItem: {
        alignItems: 'center',
        flex: 1,
    },
    stepCircle: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: 'rgba(255, 255, 255, 0.3)',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 5,
    },
    stepCircleActive: {
        backgroundColor: '#fff',
    },
    stepCircleCompleted: {
        backgroundColor: '#10B981',
    },
    stepTitle: {
        fontSize: 11,
        color: 'rgba(255, 255, 255, 0.7)',
        fontWeight: '600',
        textAlign: 'center',
    },
    stepTitleActive: {
        color: '#fff',
    },
    progressBarContainer: {
        height: 4,
        backgroundColor: 'rgba(255, 255, 255, 0.3)',
        borderRadius: 2,
        overflow: 'hidden',
    },
    progressBar: {
        height: '100%',
        backgroundColor: '#10B981',
        borderRadius: 2,
    },
    formContainer: {
        padding: 20,
        marginTop: -20,
    },
    stepContent: {
        marginBottom: 20,
    },
    stepCard: {
        padding: 20,
        borderRadius: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 12,
        elevation: 5,
    },
    stepHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 20,
        paddingBottom: 15,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(0, 0, 0, 0.1)',
    },
    stepHeaderText: {
        fontSize: 20,
        fontWeight: '700',
        marginLeft: 10,
        color: '#1F2937',
    },
    inputContainer: {
        marginBottom: 15,
    },
    label: {
        fontSize: 14,
        fontWeight: '600',
        marginBottom: 8,
        color: '#4B5563',
    },
    input: {
        backgroundColor: '#fff',
        borderWidth: 2,
        borderColor: '#E5E7EB',
        borderRadius: 12,
        paddingHorizontal: 16,
        paddingVertical: 14,
        fontSize: 16,
        color: '#1F2937',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        elevation: 2,
    },
    addressInput: {
        minHeight: 80,
        textAlignVertical: 'top',
    },
    inputError: {
        borderColor: '#EF4444',
    },
    errorContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 5,
    },
    errorText: {
        color: '#EF4444',
        fontSize: 12,
        marginLeft: 5,
    },
    serviceCard: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        marginBottom: 12,
        borderRadius: 16,
        backgroundColor: '#fff',
        borderWidth: 2,
        borderColor: '#E5E7EB',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
    },
    serviceCardSelected: {
        borderColor: '#059669',
        backgroundColor: '#F0FDF4',
        shadowColor: '#059669',
        shadowOpacity: 0.2,
    },
    serviceIconContainer: {
        width: 48,
        height: 48,
        borderRadius: 14,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    serviceInfo: {
        flex: 1,
    },
    serviceCardTitle: {
        fontSize: 16,
        fontWeight: '700',
        color: '#1F2937',
        marginBottom: 4,
    },
    serviceCardDescription: {
        fontSize: 13,
        color: '#6B7280',
    },
    scheduleButton: {
        backgroundColor: '#fff',
        borderWidth: 2,
        borderColor: '#E5E7EB',
        borderRadius: 12,
        paddingHorizontal: 16,
        paddingVertical: 16,
        flexDirection: 'row',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        elevation: 2,
    },
    scheduleButtonText: {
        fontSize: 16,
        color: '#1F2937',
        flex: 1,
        marginLeft: 12,
    },
    placeholderText: {
        color: '#9CA3AF',
    },
    confirmationCard: {
        backgroundColor: '#fff',
        borderRadius: 16,
        padding: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
    },
    confirmationItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#F3F4F6',
    },
    confirmationInfo: {
        marginLeft: 12,
        flex: 1,
    },
    confirmationLabel: {
        fontSize: 12,
        color: '#6B7280',
        marginBottom: 2,
    },
    confirmationValue: {
        fontSize: 16,
        fontWeight: '600',
        color: '#1F2937',
    },
    navigationButtons: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 20,
        gap: 12,
    },
    backNavButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 12,
        paddingHorizontal: 20,
        borderRadius: 16,
        borderWidth: 1,
        minWidth: 100,
    },
    backNavText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#eab308',
        marginLeft: 8,
    },
    nextButton: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#eab308',
        paddingVertical: 16,
        borderRadius: 16,
        shadowColor: '#eab308',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 5,
    },
    nextButtonHalf: {
        flex: 0.5,
    },
    nextButtonText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: '700',
        marginRight: 8,
    },
    submitButtonContainer: {
        flex: 1,
    },
    submitButton: {
        borderRadius: 16,
        overflow: 'hidden',
        shadowColor: '#eab308',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 5,
    },
    submitGradient: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 12,
    },
    submitButtonText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: '700',
        marginLeft: 8,
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.6)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    modalContent: {
        backgroundColor: '#fff',
        borderRadius: 24,
        padding: 20,
        width: '90%',
        maxHeight: '80%',
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
    },
    modalTitle: {
        fontSize: 20,
        fontWeight: '700',
        color: '#1F2937',
    },
    modalClose: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: '#F3F4F6',
        justifyContent: 'center',
        alignItems: 'center',
    },
    timeList: {
        maxHeight: 300,
    },
    timeSlot: {
        flex: 1,
        margin: 5,
        paddingVertical: 14,
        paddingHorizontal: 10,
        borderRadius: 12,
        borderWidth: 2,
        borderColor: '#E5E7EB',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#F9FAFB',
    },
    timeSlotSelected: {
        backgroundColor: '#eab308',
        borderColor: '#eab308',
        shadowColor: '#eab308',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
        elevation: 3,
    },
    timeSlotText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#4B5563',
    },
    timeSlotTextSelected: {
        color: '#fff',
    },
});