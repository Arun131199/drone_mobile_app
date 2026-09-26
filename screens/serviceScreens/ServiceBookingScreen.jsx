import { useState } from "react";
import {
    Modal,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
    KeyboardAvoidingView,
    Platform,
    ActivityIndicator,
    Alert
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Controller, useForm } from "react-hook-form";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from 'expo-linear-gradient';
import Calendar from "../../components/Calendar/Calendar";
import { useDispatch, useSelector } from "react-redux";
import { addBooking } from "../../redux/bookingSlice";
import { submitServiceBooking } from "../../service/serviceEnrollmentApi";
import { useTheme } from "../../contexts/ThemeContext";


export default function ServiceBookingScreen({ route, navigation }) {
    const { serviceDetail } = route.params;
    const [selectedDate, setSelectedDate] = useState(new Date());
    const [calendarVisible, setCalendarVisible] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [selectedTimeSlot, setSelectedTimeSlot] = useState(null);
    const { isDark, colors } = useTheme();

    const {
        formState: { errors },
        control,
        handleSubmit,
        reset,
        watch
    } = useForm({
        defaultValues: {
            name: '',
            mobile: '',
            email: '',
            notes: ''
        }
    });

    const isLoggedIn = useSelector(
        (state) => state.auth.isLoggedIn
    )

    const timeSlots = [
        '09:00 AM', '10:00 AM', '11:00 AM',
        '12:00 PM', '02:00 PM', '03:00 PM',
        '04:00 PM', '05:00 PM'
    ];
    const dispatch = useDispatch();

    const onSubmit = async (data) => {
        if (!selectedTimeSlot) {
            Alert.alert("Select a Slot", "Please select a preferred time slot");
            return;
        }

        setIsSubmitting(true);

        const formattedDate = selectedDate.toLocaleDateString("en-IN", {
            day: "numeric",
            month: "long",
            year: "numeric",
        });

        try {
            const res = await submitServiceBooking({
                fullName: data.name,
                serviceName: serviceDetail.service_name,
                email: data.email,
                mobileNumber: data.mobile,
                bookingDate: formattedDate,
                slotTime: selectedTimeSlot,
                address: data.address,
                additionalNotes: data.notes || "N/A",
            });

            setIsSubmitting(false);

            if (res?.success) {
                const bookingData = {
                    id: res.data?.id || Date.now(),
                    ...data,
                    service: serviceDetail.service_name,
                    serviceImage: serviceDetail.primaryImageUrl,
                    date: formattedDate,
                    time: selectedTimeSlot,
                    status: "Pending",
                };

                dispatch(addBooking(bookingData));

                Alert.alert(
                    "Booking Confirmed! 🎉",
                    `Your booking for ${serviceDetail.service_name} has been scheduled on ${formattedDate} at ${selectedTimeSlot}. Our team will contact you shortly.`,
                    [
                        {
                            text: "View Bookings",
                            onPress: () => {
                                reset();
                                setSelectedDate(new Date());
                                setSelectedTimeSlot(null);
                                navigation.navigate("MyBookings");
                            },
                        },
                    ]
                );
            } else {
                Alert.alert("Error", res?.message || "Failed to submit booking. Please try again.");
            }
        } catch (error) {
            setIsSubmitting(false);
            Alert.alert("Error", error?.response?.data?.message || "Failed to submit booking. Please try again.");
        }
    };

    const formatDate = (date) => {
        return date.toLocaleDateString("en-IN", {
            day: "numeric",
            month: "long",
            year: "numeric"
        });
    };

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
            <KeyboardAvoidingView
                behavior={Platform.OS === "ios" ? "padding" : "height"}
                style={styles.keyboardView}
            >
                {/* Header */}
                <View style={[styles.header, { backgroundColor: colors.background, borderBottomColor: colors.border }]}>
                    <TouchableOpacity
                        onPress={() => navigation.goBack()}
                        style={[styles.backButton, { backgroundColor: colors.card }]}
                        activeOpacity={0.7}
                    >
                        <Ionicons name="chevron-back" size={24} color={colors.text} />
                    </TouchableOpacity>
                    <Text style={[styles.headerTitle, { color: colors.text }]}>Book Service</Text>
                    <View style={styles.headerRight} />
                </View>

                <ScrollView
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={styles.scrollContent}
                >
                    {/* Service Info Card */}
                    <View style={[styles.serviceCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                        <View style={[styles.serviceIconContainer, { backgroundColor: isDark ? 'rgba(234,179,8,0.15)' : '#FEF3C7' }]}>
                            <Ionicons name="construct-outline" size={32} color="#eab308" />
                        </View>
                        <View style={styles.serviceInfo}>
                            <Text style={[styles.serviceName, { color: colors.text }]}>
                                {serviceDetail.service_name}
                            </Text>
                            <Text style={[styles.serviceSubtext, { color: colors.textSecondary }]}>
                                Schedule your appointment
                            </Text>
                        </View>
                    </View>

                    {/* Booking Form */}
                    <View style={[styles.formContainer, { backgroundColor: colors.background }]}>
                        <Text style={[styles.sectionTitle, { color: colors.text }]}>Personal Details</Text>

                        {/* Name Field */}
                        <View style={styles.inputGroup}>
                            <Text style={[styles.inputLabel, { color: colors.text }]}>
                                <Ionicons name="person-outline" size={16} color="#eab308" />
                                {' '}Full Name
                            </Text>
                            <Controller
                                control={control}
                                name="name"
                                rules={{
                                    required: "Name is required",
                                    minLength: {
                                        value: 2,
                                        message: "Name must be at least 2 characters"
                                    }
                                }}
                                render={({ field: { onChange, value } }) => (
                                    <>
                                        <View style={[
                                            styles.inputWrapper,
                                            { backgroundColor: colors.card, borderColor: colors.border },
                                            errors.name && styles.inputError
                                        ]}>
                                            <TextInput
                                                placeholder="Enter your full name"
                                                value={value}
                                                onChangeText={onChange}
                                                style={[styles.input, { color: colors.text }]}
                                                placeholderTextColor={colors.textSecondary}
                                            />
                                            {value && value.length > 0 && (
                                                <Ionicons
                                                    name="checkmark-circle"
                                                    size={20}
                                                    color="#10B981"
                                                    style={styles.inputIcon}
                                                />
                                            )}
                                        </View>
                                        {errors.name && (
                                            <Text style={styles.errorText}>
                                                <Ionicons name="alert-circle" size={14} color="#EF4444" />
                                                {' '}{errors.name.message}
                                            </Text>
                                        )}
                                    </>
                                )}
                            />
                        </View>

                        {/* Mobile Field */}
                        <View style={styles.inputGroup}>
                            <Text style={[styles.inputLabel, { color: colors.text }]}>
                                <Ionicons name="call-outline" size={16} color="#eab308" />
                                {' '}Mobile Number
                            </Text>
                            <Controller
                                control={control}
                                name="mobile"
                                rules={{
                                    required: "Mobile number is required",
                                    pattern: {
                                        value: /^[6-9]\d{9}$/,
                                        message: "Enter a valid 10-digit mobile number"
                                    }
                                }}
                                render={({ field: { onChange, value } }) => (
                                    <>
                                        <View style={[
                                            styles.inputWrapper,
                                            { backgroundColor: colors.card, borderColor: colors.border },
                                            errors.mobile && styles.inputError
                                        ]}>
                                            <TextInput
                                                placeholder="Enter 10-digit mobile number"
                                                value={value}
                                                onChangeText={onChange}
                                                style={[styles.input, { color: colors.text }]}
                                                keyboardType="phone-pad"
                                                maxLength={10}
                                                placeholderTextColor={colors.textSecondary}
                                            />
                                            {value && value.length === 10 && (
                                                <Ionicons
                                                    name="checkmark-circle"
                                                    size={20}
                                                    color="#10B981"
                                                    style={styles.inputIcon}
                                                />
                                            )}
                                        </View>
                                        {errors.mobile && (
                                            <Text style={styles.errorText}>
                                                <Ionicons name="alert-circle" size={14} color="#EF4444" />
                                                {' '}{errors.mobile.message}
                                            </Text>
                                        )}
                                    </>
                                )}
                            />
                        </View>
                        {/* Email Field */}
                        <View style={styles.inputGroup}>
                            <Text style={[styles.inputLabel, { color: colors.text }]}>
                                <Ionicons name="mail-outline" size={16} color="#eab308" />
                                {' '}Email Address
                            </Text>
                            <Controller
                                control={control}
                                name="email"
                                rules={{
                                    required: "Email is required",
                                    pattern: {
                                        value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                                        message: "Enter a valid email address"
                                    }
                                }}
                                render={({ field: { onChange, value } }) => (
                                    <>
                                        <View style={[
                                            styles.inputWrapper,
                                            { backgroundColor: colors.card, borderColor: colors.border },
                                            errors.email && styles.inputError
                                        ]}>
                                            <TextInput
                                                placeholder="your@email.com"
                                                value={value}
                                                onChangeText={onChange}
                                                style={[styles.input, { color: colors.text }]}
                                                keyboardType="email-address"
                                                autoCapitalize="none"
                                                placeholderTextColor={colors.textSecondary}
                                            />
                                            {value && value.includes('@') && (
                                                <Ionicons
                                                    name="checkmark-circle"
                                                    size={20}
                                                    color="#10B981"
                                                    style={styles.inputIcon}
                                                />
                                            )}
                                        </View>
                                        {errors.email && (
                                            <Text style={styles.errorText}>
                                                <Ionicons name="alert-circle" size={14} color="#EF4444" />
                                                {' '}{errors.email.message}
                                            </Text>
                                        )}
                                    </>
                                )}
                            />
                        </View>

                        {/* Date Selection */}
                        <View style={styles.inputGroup}>
                            <Text style={[styles.inputLabel, { color: colors.text }]}>
                                <Ionicons name="calendar-outline" size={16} color="#eab308" />
                                {' '}Booking Date
                            </Text>
                            <TouchableOpacity
                                onPress={() => setCalendarVisible(true)}
                                style={[styles.datePicker, { backgroundColor: colors.card, borderColor: colors.border }]}
                                activeOpacity={0.7}
                            >
                                <View style={styles.datePickerContent}>
                                    <Ionicons
                                        name="calendar"
                                        size={20}
                                        color="#eab308"
                                    />
                                    <Text style={[styles.datePickerText, { color: colors.text }]}>
                                        {formatDate(selectedDate)}
                                    </Text>
                                </View>
                                <Ionicons
                                    name="chevron-down"
                                    size={20}
                                    color={colors.textSecondary}
                                />
                            </TouchableOpacity>
                        </View>
                        {/* Time Slot Selection */}
                        <View style={styles.inputGroup}>
                            <Text style={[styles.inputLabel, { color: colors.text }]}>
                                <Ionicons name="time-outline" size={16} color="#eab308" />
                                {' '}Select Time Slot
                            </Text>
                            <View style={styles.timeSlotGrid}>
                                {timeSlots.map((slot) => (
                                    <TouchableOpacity
                                        key={slot}
                                        style={[
                                            styles.timeSlot,
                                            { backgroundColor: colors.card, borderColor: colors.border },
                                            selectedTimeSlot === slot && styles.timeSlotSelected
                                        ]}
                                        onPress={() => setSelectedTimeSlot(slot)}
                                        activeOpacity={0.7}
                                    >
                                        <Text style={[
                                            styles.timeSlotText,
                                            { color: colors.text },
                                            selectedTimeSlot === slot && styles.timeSlotTextSelected
                                        ]}>
                                            {slot}
                                        </Text>
                                        {selectedTimeSlot === slot && (
                                            <Ionicons
                                                name="checkmark"
                                                size={16}
                                                color="#fff"
                                                style={styles.timeSlotCheck}
                                            />
                                        )}
                                    </TouchableOpacity>
                                ))}
                            </View>
                            {selectedTimeSlot === null && (
                                <Text style={[styles.hintText, { color: colors.textSecondary }]}>
                                    <Ionicons name="information-circle" size={14} color={colors.textSecondary} />
                                    {' '}Please select a time slot
                                </Text>
                            )}
                        </View>
                        <View style={styles.inputGroup}>
                            <Text style={[styles.inputLabel, { color: colors.text }]}>
                                <Ionicons name="map-outline" size={16} color="#eab308" />
                                {' '}Address
                            </Text>
                            <Controller
                                control={control}
                                name="address"
                                render={({ field: { onChange, value } }) => (
                                    <View style={[styles.textAreaWrapper, { backgroundColor: colors.card, borderColor: colors.border }]}>
                                        <TextInput
                                            placeholder="Enter your full address"
                                            value={value}
                                            onChangeText={onChange}
                                            style={[styles.textArea, { color: colors.text }]}
                                            multiline
                                            numberOfLines={4}
                                            textAlignVertical="top"
                                            placeholderTextColor={colors.textSecondary}
                                        />
                                    </View>
                                )}
                            />
                        </View>


                        {/* Additional Notes */}
                        <View style={styles.inputGroup}>
                            <Text style={[styles.inputLabel, { color: colors.text }]}>
                                <Ionicons name="document-text-outline" size={16} color="#eab308" />
                                {' '}Additional Notes
                            </Text>
                            <Controller
                                control={control}
                                name="notes"
                                render={({ field: { onChange, value } }) => (
                                    <View style={[styles.textAreaWrapper, { backgroundColor: colors.card, borderColor: colors.border }]}>
                                        <TextInput
                                            placeholder="Any special requirements or notes..."
                                            value={value}
                                            onChangeText={onChange}
                                            style={[styles.textArea, { color: colors.text }]}
                                            multiline
                                            numberOfLines={4}
                                            textAlignVertical="top"
                                            placeholderTextColor={colors.textSecondary}
                                        />
                                    </View>
                                )}
                            />
                        </View>
                    </View>

                    {/* Bottom Padding */}
                    <View style={{ height: 100 }} />
                </ScrollView>

                {/* Bottom Action Bar */}
                <View style={[styles.bottomBar, { backgroundColor: colors.card, borderTopColor: colors.border }]}>
                    {/* <View style={styles.priceSummary}>
                        <Text style={styles.priceLabel}>Total Amount</Text>
                        <Text style={styles.priceAmount}>₹499</Text>
                    </View> */}

                    <TouchableOpacity
                        style={[
                            styles.bookButton,
                            (!selectedTimeSlot || isSubmitting) && styles.bookButtonDisabled
                        ]}
                        onPress={handleSubmit(onSubmit)}
                        disabled={!selectedTimeSlot || isSubmitting}
                        activeOpacity={0.8}
                    >
                        <LinearGradient
                            colors={!selectedTimeSlot || isSubmitting ? ['#9CA3AF', '#9CA3AF'] : ['#eab308', '#eab308']}
                            style={styles.bookButtonGradient}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 0 }}
                        >
                            {isSubmitting ? (
                                <ActivityIndicator color="#fff" size="small" />
                            ) : (
                                <>
                                    <Text style={styles.bookButtonText}>
                                        Book Appointment
                                    </Text>
                                    <Ionicons name="arrow-forward" size={20} color="#fff" />
                                </>
                            )}
                        </LinearGradient>
                    </TouchableOpacity>
                </View>

                {/* Calendar Modal */}
                <Modal
                    visible={calendarVisible}
                    transparent
                    animationType="fade"
                >
                    <View style={styles.modalOverlay}>
                        <View style={[styles.modalContent, { backgroundColor: colors.background }]}>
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
                                    setCalendarVisible(false);
                                }}
                            />
                        </View>
                    </View>
                </Modal>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F8F9FE',
    },
    keyboardView: {
        flex: 1,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        paddingVertical: 16,
        backgroundColor: '#fff',
        borderBottomWidth: 1,
        borderBottomColor: '#F0F0F5',
    },
    backButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#F8F9FE',
        justifyContent: 'center',
        alignItems: 'center',
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#1A1A2E',
    },
    headerRight: {
        width: 40,
    },
    scrollContent: {
        paddingHorizontal: 20,
        paddingTop: 20,
    },
    serviceCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#fff',
        borderRadius: 16,
        padding: 16,
        marginBottom: 20,
        shadowColor: '#eab308',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.08,
        shadowRadius: 8,
        elevation: 4,
    },
    serviceIconContainer: {
        width: 56,
        height: 56,
        borderRadius: 28,
        backgroundColor: '#EEF2FF',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 14,
    },
    serviceInfo: {
        flex: 1,
    },
    serviceName: {
        fontSize: 16,
        fontWeight: '700',
        color: '#1A1A2E',
        marginBottom: 2,
    },
    serviceSubtext: {
        fontSize: 13,
        color: '#6B7280',
    },
    formContainer: {
        backgroundColor: '#fff',
        borderRadius: 16,
        padding: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.04,
        shadowRadius: 8,
        elevation: 2,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#1A1A2E',
        marginBottom: 20,
    },
    inputGroup: {
        marginBottom: 20,
    },
    inputLabel: {
        fontSize: 14,
        fontWeight: '600',
        color: '#374151',
        marginBottom: 8,
    },
    inputWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#E5E7EB',
        borderRadius: 12,
        backgroundColor: '#F9FAFB',
        paddingHorizontal: 14,
        paddingVertical: Platform.OS === 'ios' ? 12 : 0,
    },
    inputError: {
        borderColor: '#EF4444',
        backgroundColor: '#FEF2F2',
    },
    input: {
        flex: 1,
        fontSize: 16,
        color: '#1A1A2E',
        paddingVertical: Platform.OS === 'ios' ? 12 : 10,
    },
    inputIcon: {
        marginLeft: 8,
    },
    errorText: {
        fontSize: 13,
        color: '#EF4444',
        marginTop: 6,
    },
    datePicker: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderWidth: 1,
        borderColor: '#E5E7EB',
        borderRadius: 12,
        backgroundColor: '#F9FAFB',
        paddingHorizontal: 14,
        paddingVertical: 14,
    },
    datePickerContent: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    datePickerText: {
        fontSize: 16,
        color: '#1A1A2E',
        marginLeft: 10,
    },
    timeSlotGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 10,
    },
    timeSlot: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: '#E5E7EB',
        backgroundColor: '#F9FAFB',
        minWidth: '30%',
        justifyContent: 'center',
    },
    timeSlotSelected: {
        backgroundColor: '#eab308',
        borderColor: '#eab308',
    },
    timeSlotText: {
        fontSize: 14,
        color: '#374151',
        fontWeight: '500',
    },
    timeSlotTextSelected: {
        color: '#fff',
    },
    timeSlotCheck: {
        marginLeft: 6,
    },
    hintText: {
        fontSize: 13,
        color: '#6B7280',
        marginTop: 8,
    },
    textAreaWrapper: {
        borderWidth: 1,
        borderColor: '#E5E7EB',
        borderRadius: 12,
        backgroundColor: '#F9FAFB',
        paddingHorizontal: 14,
        paddingVertical: 10,
    },
    textArea: {
        fontSize: 16,
        color: '#1A1A2E',
        minHeight: 100,
        padding: 0,
    },
    bottomBar: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 16,
        backgroundColor: '#fff',
        borderTopWidth: 1,
        borderTopColor: '#F0F0F5',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -4 },
        shadowOpacity: 0.06,
        shadowRadius: 10,
        elevation: 10,
    },
    priceSummary: {
        marginRight: 16,
    },
    priceLabel: {
        fontSize: 12,
        color: '#6B7280',
    },
    priceAmount: {
        fontSize: 20,
        fontWeight: '700',
        color: '#1A1A2E',
    },
    bookButton: {
        flex: 1,
        height: 52,
        borderRadius: 26,
        overflow: 'hidden',
    },
    bookButtonDisabled: {
        opacity: 0.7,
    },
    bookButtonGradient: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
    },
    bookButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
        letterSpacing: 0.5,
    },
    modalOverlay: {
        flex: 1,
        justifyContent: 'center',
        backgroundColor: 'rgba(0,0,0,0.5)',
        padding: 20,
    },
    modalContent: {
        backgroundColor: '#fff',
        borderRadius: 24,
        padding: 24,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.25,
        shadowRadius: 20,
        elevation: 20,
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
    },
    modalTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#1A1A2E',
    },
    modalClose: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: '#F3F4F6',
        justifyContent: 'center',
        alignItems: 'center',
    },
});