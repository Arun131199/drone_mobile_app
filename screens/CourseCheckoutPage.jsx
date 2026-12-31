import { showLoginDialog } from "../components/AppDialog";
import { errorText, paidErrorText, readable } from "../utils/errorText";
import { Ionicons } from "@expo/vector-icons";
import { useEffect, useState, useRef } from "react";
import { Controller, useForm } from "react-hook-form";
import {
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
    StatusBar,
    Animated,
    KeyboardAvoidingView,
    Platform,
    Alert,
    ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useSelector } from "react-redux";
import { LinearGradient } from "expo-linear-gradient";
import { useNavigation } from "@react-navigation/native";
import RazorpayCheckout from "../components/RazorpayCheckout";
import { createRazorpayOrder, verifyRazorpayPayment } from "../service/paymentApi";
import { enrollCourse } from "../service/courseApi";
import { checkCoupon, COUPON_TARGET } from "../service/couponApi";
import { Analytics } from "../service/analytics";
import { accountMobile, isValidIndianMobile, mobileDigits } from "../utils/mobile";
import GenderDropdown from "../components/customInputs/GenderDropdown";

export default function CourseCheckoutScreen({ route }) {
    const { course } = route.params;
    const navigation = useNavigation();
    const user = useSelector((state) => state.auth.user);
    const addressList = useSelector((state) => state.address.addressItem);
    const defaultAddress = addressList?.find((a) => a.isDefault) || addressList?.[0];
    const [isLoading, setIsLoading] = useState(false);
    const [isAgreed, setIsAgreed] = useState(false);
    const [razorpayVisible, setRazorpayVisible] = useState(false);
    const [razorpayOrder, setRazorpayOrder] = useState(null);
    const fadeAnim = useRef(new Animated.Value(0)).current;

    // Coupon state
    const [couponInput, setCouponInput] = useState("");
    const [appliedCoupon, setAppliedCoupon] = useState(null); // { code, discountAmount, finalAmount, discountPercent }
    const [couponLoading, setCouponLoading] = useState(false);
    const [couponError, setCouponError] = useState("");

    // A combo is booked as its first course, with the second one on the same payment
    const bookCourseId = course?.combo ? course.combo.courses[0].id : course?.id;
    const originalPrice = Number(course?.price ?? 499);
    // The server works out the discount (percent or flat); it is checked again when paying
    const discountAmount = Math.min(originalPrice, Number(appliedCoupon?.discountAmount || 0));
    const discountedPrice = Math.max(0, originalPrice - discountAmount);
    const displayPrice = appliedCoupon ? discountedPrice : originalPrice;

    const {
        control,
        handleSubmit,
        watch,
        setValue,
        formState: { errors },
        reset,
    } = useForm({
        defaultValues: {
            name: user?.name || "",
            email: user?.email || "",
            mobile: accountMobile(user),
            gender: "",
            dob: "",
            age: "",
            address: defaultAddress?.address || "",
            city: defaultAddress?.city || "",
            state: defaultAddress?.state || "",
            pincode: defaultAddress?.postalCode || "",
        },
    });

    useEffect(() => {
        Animated.timing(fadeAnim, {
            toValue: 1,
            duration: 600,
            useNativeDriver: true,
        }).start();
    }, []);

    useEffect(() => {
        const subscription = watch((value, { name }) => {
            if (name === "dob") {
                if (!value.dob) return;
                const birth = new Date(value.dob);
                const today = new Date();
                let age = today.getFullYear() - birth.getFullYear();
                const month = today.getMonth() - birth.getMonth();
                if (month < 0 || (month === 0 && today.getDate() < birth.getDate())) {
                    age--;
                }
                setValue("age", age.toString());
            }
        });
        return () => subscription.unsubscribe();
    }, [watch]);

    const handleApplyCoupon = async () => {
        const code = couponInput.trim();
        if (!code) {
            setCouponError("Please enter a coupon code");
            return;
        }

        setCouponLoading(true);
        setCouponError("");
        try {
            const quote = await checkCoupon(code, COUPON_TARGET.COURSE, originalPrice);
            const couponData = {
                ...quote,
                discountPercent: originalPrice > 0 ? Math.round((quote.discountAmount * 100) / originalPrice) : 0,
            };
            setAppliedCoupon(couponData);
            Analytics.logEvent("course_coupon_applied", {
                course_id: String(course?.id || ""),
                coupon_code: couponData.code,
                discount_percent: couponData.discountPercent,
            });
        } catch (error) {
            setAppliedCoupon(null);
            setCouponError(
                errorText(error, "Invalid or expired coupon code")
            );
        } finally {
            setCouponLoading(false);
        }
    };

    const handleRemoveCoupon = () => {
        setAppliedCoupon(null);
        setCouponInput("");
        setCouponError("");
    };

    const finalizeEnrollment = async (formData, paymentInfo) => {
        try {
            const enrollmentData = {
                userId: user?.id,
                fullName: formData.name,
                email: formData.email,
                mobile: formData.mobile,
                courseId: course.id,
                couponCode: appliedCoupon?.code || null,
                discountPercent: appliedCoupon?.discountPercent || 0,
                originalAmount: originalPrice,
                finalAmount: displayPrice,
                paymentId: paymentInfo?.paymentId || null,
                paymentReference: paymentInfo?.paymentReference || null,
                gender: formData.gender,
                dateOfBirth: formData.dob,
                age: formData.age,
                city: formData.city,
                state: formData.state,
                pinCode: formData.pincode,
            };

            const res = await enrollCourse(enrollmentData);

            if (res?.success) {
                Analytics.logEvent("course_enrollment_success", {
                    course_id: String(course.id),
                    course_name: course?.courseName || "unknown",
                    course_price: displayPrice,
                    currency: "INR",
                });
                reset();
                setAppliedCoupon(null);
                setCouponInput("");
                Alert.alert(
                    "Success",
                    res?.message || "Course enrolled successfully!",
                    [
                        {
                            text: "View Courses",
                            onPress: () => {
                                navigation.reset({
                                    index: 0,
                                    routes: [{ name: "MyCourses" }],
                                });
                            },
                        },
                    ],
                );
            } else {
                Alert.alert("Enrollment Failed", res?.message || "Something went wrong while enrolling in the course.");
            }
        } catch (error) {
            Alert.alert("Enrollment Failed", errorText(error, "Something went wrong while enrolling in the course."));
        } finally {
            setIsLoading(false);
        }
    };

    const onSubmit = async (formData) => {
        if (course?.isEnrolled) {
            Alert.alert(
                "Already Enrolled",
                "You are already enrolled in this course."
            );
            return;
        }

        if (!user?.id) {
            showLoginDialog("Log in to enroll in this course.");
            return;
        }

        setIsLoading(true);
        Analytics.logButton("course_pay_and_enroll", {
            course_id: String(course?.id || ""),
            course_name: course?.courseName || "unknown",
            course_price: displayPrice,
            currency: "INR",
        });

        try {
            const enrollmentData = {
                userId: user.id,
                fullName: formData.name,
                email: formData.email,
                mobile: formData.mobile,
                courseId: bookCourseId,
                couponCode: appliedCoupon?.code || null,
                discountPercent: appliedCoupon?.discountPercent || 0,
                originalAmount: originalPrice,
                finalAmount: displayPrice,
                gender: formData.gender,
                dateOfBirth: formData.dob,
                age: Number(formData.age),
                city: formData.city,
                state: formData.state,
                pinCode: formData.pincode,
            };

            const res = await enrollCourse(enrollmentData);

            if (!res?.success || !res?.data?.enrollmentId) {
                throw new Error(
                    res?.message || "Unable to submit course enrollment."
                );
            }
            Analytics.logEvent("course_enrollment_submitted", {
                course_id: String(course.id),
                course_name: course?.courseName || "unknown",
            });

            navigation.navigate("RpcSlotSelection", {
                bookingType: "COURSE",
                enrollmentId: res.data.enrollmentId,
                courseId: bookCourseId,
                couponCode: appliedCoupon?.code || null,
                discountedAmount: displayPrice,
                originalAmount: originalPrice,
                course: {
                    ...course,
                    price: displayPrice,
                    originalPrice,
                    appliedCoupon,
                },
                userInfo: formData,
            });

            Analytics.logButton("course_slot_selection_opened", {
                course_id: String(course.id),
                enrollment_id: String(res.data.enrollmentId),
            });
        } catch (error) {
            Alert.alert(
                "Enrollment Failed",
                errorText(error, "Unable to submit enrollment.")
            );
        } finally {
            setIsLoading(false);
        }
    };

    const handlePaymentSuccess = async (data) => {
        setRazorpayVisible(false);
        setIsLoading(true);
        try {
            const verifyRes = await verifyRazorpayPayment(
                {
                    razorpay_order_id: data.razorpay_order_id,
                    razorpay_payment_id: data.razorpay_payment_id,
                    razorpay_signature: data.razorpay_signature,
                },
                "COURSE",
                course.id?.toString()
            );

            if (verifyRes?.success) {
                await finalizeEnrollment(razorpayOrder._formData, {
                    paymentId: data.razorpay_payment_id,
                    paymentReference: data.razorpay_order_id,
                });
            } else {
                setIsLoading(false);
                Alert.alert("Payment Verification Failed", paidErrorText(null, data?.razorpay_payment_id));
            }
        } catch (error) {
            setIsLoading(false);
            Alert.alert("Payment Verification Failed", paidErrorText(null, data?.razorpay_payment_id));
        }
    };

    const handlePaymentFailure = (data) => {
        Analytics.logEvent("course_payment_failed", {
            course_id: String(course?.id || ""),
            error_code: String(data?.error?.code || "unknown"),
        });

        setRazorpayVisible(false);

        Alert.alert(
            "Payment Failed",
            readable(data?.error?.description, "Your payment could not be processed.")
        );
    };

    const handlePaymentCancel = () => {
        Analytics.logEvent("course_payment_cancelled", {
            course_id: String(course?.id || ""),
        });

        setRazorpayVisible(false);
    };

    useEffect(() => {
        Analytics.logScreen("course_checkout");
    }, []);

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" backgroundColor="#F8FAFC" />

            <KeyboardAvoidingView
                style={{ flex: 1 }}
                behavior={Platform.OS === "ios" ? "padding" : "height"}
            >
                <Animated.ScrollView
                    showsVerticalScrollIndicator={false}
                    style={{ opacity: fadeAnim }}
                    contentContainerStyle={styles.scrollContent}
                >
                    <View style={styles.header}>
                        <TouchableOpacity
                            onPress={() => navigation.goBack()}
                            style={styles.backButton}
                            activeOpacity={0.7}
                        >
                            <Ionicons name="chevron-back" size={24} color="#1E293B" />
                        </TouchableOpacity>
                        <Text style={styles.headerTitle}>Checkout</Text>
                        <View style={styles.headerRight} />
                    </View>

                    <View style={styles.summaryCard}>
                        <LinearGradient
                            colors={["#eab308", "#eab308"]}
                            style={styles.summaryGradient}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 1 }}
                        >
                            <View style={styles.summaryContent}>
                                <View style={styles.summaryIcon}>
                                    <Ionicons name="book" size={24} color="#FFFFFF" />
                                </View>
                                <View style={styles.summaryInfo}>
                                    <Text style={styles.summaryLabel}>Enrolling in</Text>
                                    <Text style={styles.summaryTitle} numberOfLines={1}>
                                        {course?.courseName}
                                    </Text>
                                </View>
                                <View style={styles.summaryPrice}>
                                    <Text style={styles.summaryPriceLabel}>Price</Text>
                                    {appliedCoupon && (
                                        <Text style={styles.summaryStrikePrice}>
                                            ₹{originalPrice}
                                        </Text>
                                    )}
                                    <Text style={styles.summaryPriceValue}>
                                        ₹{displayPrice}
                                    </Text>
                                </View>
                            </View>
                        </LinearGradient>
                    </View>

                    {/* ---------- COUPON APPLY SECTION ---------- */}
                    <View style={styles.couponSection}>
                        <Text style={styles.sectionTitle}>🎟️ Apply Coupon</Text>
                        <View style={styles.couponRow}>
                            <View style={styles.couponInputWrapper}>
                                <Ionicons name="pricetag-outline" size={18} color="#94A3B8" />
                                <TextInput
                                    style={styles.couponInput}
                                    value={couponInput}
                                    onChangeText={(text) => {
                                        setCouponInput(text);
                                        if (couponError) setCouponError("");
                                    }}
                                    placeholder="Enter coupon code (e.g. Vayuratha25)"
                                    placeholderTextColor="#94A3B8"
                                    autoCapitalize="characters"
                                    editable={!appliedCoupon && !couponLoading}
                                />
                            </View>

                            {appliedCoupon ? (
                                <TouchableOpacity
                                    style={styles.removeCouponBtn}
                                    onPress={handleRemoveCoupon}
                                    activeOpacity={0.8}
                                >
                                    <Text style={styles.removeCouponText}>Remove</Text>
                                </TouchableOpacity>
                            ) : (
                                <TouchableOpacity
                                    style={[styles.applyCouponBtn, couponLoading && styles.payButtonDisabled]}
                                    onPress={handleApplyCoupon}
                                    disabled={couponLoading}
                                    activeOpacity={0.8}
                                >
                                    {couponLoading ? (
                                        <ActivityIndicator size="small" color="#FFFFFF" />
                                    ) : (
                                        <Text style={styles.applyCouponText}>Apply</Text>
                                    )}
                                </TouchableOpacity>
                            )}
                        </View>

                        {!!couponError && (
                            <Text style={styles.errorText}>{couponError}</Text>
                        )}

                        {appliedCoupon && (
                            <View style={styles.couponSuccessBanner}>
                                <Ionicons name="checkmark-circle" size={16} color="#059669" />
                                <Text style={styles.couponSuccessText}>
                                    {appliedCoupon.code} applied — you save ₹{discountAmount}
                                </Text>
                            </View>
                        )}

                        {appliedCoupon && (
                            <View style={styles.breakdownBox}>
                                <View style={styles.breakdownRow}>
                                    <Text style={styles.breakdownLabel}>Original Amount</Text>
                                    <Text style={styles.breakdownStrike}>₹{originalPrice}</Text>
                                </View>
                                <View style={styles.breakdownRow}>
                                    <Text style={styles.breakdownDiscountLabel}>
                                        Discount ({appliedCoupon.code})
                                    </Text>
                                    <Text style={styles.breakdownDiscountValue}>-₹{discountAmount}</Text>
                                </View>
                                <View style={[styles.breakdownRow, styles.breakdownTotalRow]}>
                                    <Text style={styles.breakdownTotalLabel}>Discounted Price</Text>
                                    <Text style={styles.breakdownTotalValue}>₹{discountedPrice}</Text>
                                </View>
                            </View>
                        )}
                    </View>

                    <View style={styles.formSection}>
                        <Text style={styles.sectionTitle}>📝 Student Details</Text>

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

                        <View style={styles.inputGroup}>
                            <Text style={styles.inputLabel}>Email Address</Text>
                            <Controller
                                control={control}
                                name="email"
                                render={({ field: { value } }) => (
                                    <View style={[styles.inputWrapper, styles.inputDisabled]}>
                                        <Ionicons name="mail-outline" size={20} color="#94A3B8" />
                                        <TextInput
                                            style={[styles.input, styles.inputDisabledText]}
                                            value={value}
                                            editable={false}
                                            placeholderTextColor="#94A3B8"
                                        />
                                    </View>
                                )}
                            />
                        </View>

                        <View style={styles.inputGroup}>
                            <Text style={styles.inputLabel}>Mobile Number *</Text>
                            <Controller
                                control={control}
                                name="mobile"
                                rules={{ validate: (v) => isValidIndianMobile(v) || "Enter a valid 10-digit mobile number" }}
                                render={({ field: { value, onChange } }) => (
                                    <View style={[styles.inputWrapper, errors.mobile && styles.inputWrapperError]}>
                                        <Ionicons name="call-outline" size={20} color="#94A3B8" />
                                        <TextInput
                                            style={styles.input}
                                            value={value}
                                            onChangeText={(t) => onChange(mobileDigits(t))}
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

                        <View style={styles.inputGroup}>
                            <Text style={styles.inputLabel}>Gender *</Text>
                            <Controller
                                control={control}
                                name="gender"
                                rules={{ required: "Gender is required" }}
                                render={({ field: { value, onChange } }) => (
                                    <GenderDropdown
                                        value={value}
                                        onChange={onChange}
                                        style={[styles.inputWrapper, errors.gender && styles.inputWrapperError]}
                                    />
                                )}
                            />
                            {errors.gender && (
                                <Text style={styles.errorText}>{errors.gender.message}</Text>
                            )}
                        </View>

                        <View style={styles.inputGroup}>
                            <Text style={styles.inputLabel}>Date of Birth *</Text>
                            <Controller
                                control={control}
                                name="dob"
                                rules={{ required: "Date of Birth is required" }}
                                render={({ field: { value, onChange } }) => (
                                    <View style={[
                                        styles.inputWrapper,
                                        errors.dob && styles.inputWrapperError
                                    ]}>
                                        <Ionicons name="calendar-outline" size={20} color="#94A3B8" />
                                        <TextInput
                                            style={styles.input}
                                            value={value}
                                            onChangeText={onChange}
                                            placeholder="YYYY-MM-DD"
                                            placeholderTextColor="#94A3B8"
                                        />
                                    </View>
                                )}
                            />
                            {errors.dob && (
                                <Text style={styles.errorText}>{errors.dob.message}</Text>
                            )}
                        </View>

                        <View style={styles.inputGroup}>
                            <Text style={styles.inputLabel}>Age</Text>
                            <Controller
                                control={control}
                                name="age"
                                render={({ field: { value } }) => (
                                    <View style={[styles.inputWrapper, styles.inputDisabled]}>
                                        <Ionicons name="calendar-outline" size={20} color="#94A3B8" />
                                        <TextInput
                                            style={[styles.input, styles.inputDisabledText]}
                                            value={value}
                                            editable={false}
                                            placeholder="Auto-calculated"
                                            placeholderTextColor="#94A3B8"
                                        />
                                    </View>
                                )}
                            />
                        </View>

                        <View style={styles.inputGroup}>
                            <Text style={styles.inputLabel}>Address</Text>
                            <Controller
                                control={control}
                                name="address"
                                render={({ field: { value, onChange } }) => (
                                    <View style={styles.inputWrapper}>
                                        <Ionicons name="location-outline" size={20} color="#94A3B8" />
                                        <TextInput
                                            style={[styles.input, styles.textArea]}
                                            value={value}
                                            onChangeText={onChange}
                                            placeholder="Enter your address"
                                            placeholderTextColor="#94A3B8"
                                            multiline
                                            numberOfLines={3}
                                            textAlignVertical="top"
                                        />
                                    </View>
                                )}
                            />
                        </View>

                        <View style={styles.row}>
                            <View style={[styles.inputGroup, styles.flex1]}>
                                <Text style={styles.inputLabel}>City</Text>
                                <Controller
                                    control={control}
                                    name="city"
                                    render={({ field: { value, onChange } }) => (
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
                                    render={({ field: { value, onChange } }) => (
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
                                    render={({ field: { value, onChange } }) => (
                                        <View style={styles.inputWrapper}>
                                            <TextInput
                                                style={styles.input}
                                                value={value}
                                                onChangeText={onChange}
                                                placeholder="Pincode"
                                                placeholderTextColor="#94A3B8"
                                                keyboardType="numeric"
                                            />
                                        </View>
                                    )}
                                />
                            </View>
                        </View>
                    </View>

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
                                I agree to the{" "}
                                <Text style={styles.termsLink} onPress={() => navigation.navigate("TermsAndCondition")}>
                                    Terms & Conditions
                                </Text>
                                {", "}
                                <Text style={styles.termsLink} onPress={() => navigation.navigate("PrivacyPolicy")}>
                                    Privacy Policy
                                </Text>
                                {" "}and{" "}
                                <Text style={styles.termsLink} onPress={() => navigation.navigate("RefundPolicy")}>
                                    Refund Policy
                                </Text>
                            </Text>
                        </TouchableOpacity>
                    </View>

                    <View style={{ height: 100 }} />
                </Animated.ScrollView>

                <View style={styles.bottomContainer}>
                    <View style={styles.bottomContent}>
                        <View style={styles.priceSummary}>
                            <Text style={styles.totalLabel}>Total Amount</Text>
                            <View style={styles.bottomPriceRow}>
                                {appliedCoupon && (
                                    <Text style={styles.bottomStrikePrice}>₹{originalPrice}</Text>
                                )}
                                <Text style={styles.totalPrice}>₹{displayPrice}</Text>
                            </View>
                        </View>
                        <TouchableOpacity
                            style={[styles.payButton, (!isAgreed || isLoading) && styles.payButtonDisabled]}
                            onPress={handleSubmit(onSubmit)}
                            disabled={!isAgreed || isLoading}
                            activeOpacity={0.8}
                        >
                            <LinearGradient
                                colors={["#eab308", "#eab308"]}
                                style={styles.payGradient}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 0 }}
                            >
                                {isLoading ? (
                                    <ActivityIndicator size="small" color="#FFFFFF" />
                                ) : (
                                    <>
                                        <Text style={styles.payButtonText}>Pay & Enroll</Text>
                                        <Ionicons name="arrow-forward" size={20} color="#FFFFFF" />
                                    </>
                                )}
                            </LinearGradient>
                        </TouchableOpacity>
                    </View>
                </View>
            </KeyboardAvoidingView>

            <RazorpayCheckout
                visible={razorpayVisible}
                orderData={razorpayOrder}
                userInfo={{ name: watch("name"), email: watch("email"), mobile: watch("mobile") }}
                onSuccess={handlePaymentSuccess}
                onFailure={handlePaymentFailure}
                onCancel={handlePaymentCancel}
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
    summaryCard: {
        borderRadius: 16,
        overflow: "hidden",
        marginBottom: 18,
        shadowColor: "#eab308",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
        elevation: 4,
    },
    summaryGradient: {
        padding: 16,
    },
    summaryContent: {
        flexDirection: "row",
        alignItems: "center",
    },
    summaryIcon: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: "rgba(255,255,255,0.2)",
        justifyContent: "center",
        alignItems: "center",
        marginRight: 12,
    },
    summaryInfo: {
        flex: 1,
    },
    summaryLabel: {
        fontSize: 12,
        color: "rgba(255,255,255,0.7)",
        fontWeight: "500",
    },
    summaryTitle: {
        fontSize: 16,
        fontWeight: "700",
        color: "#FFFFFF",
        marginTop: 2,
    },
    summaryPrice: {
        alignItems: "flex-end",
    },
    summaryPriceLabel: {
        fontSize: 10,
        color: "rgba(255,255,255,0.6)",
        fontWeight: "500",
    },
    summaryStrikePrice: {
        fontSize: 13,
        color: "rgba(255,255,255,0.75)",
        textDecorationLine: "line-through",
        fontWeight: "600",
    },
    summaryPriceValue: {
        fontSize: 20,
        fontWeight: "800",
        color: "#FFFFFF",
        marginTop: 1,
    },
    couponSection: {
        backgroundColor: "#FFFFFF",
        borderRadius: 16,
        padding: 16,
        borderWidth: 1,
        borderColor: "#E5E7EB",
        marginBottom: 18,
    },
    couponRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
    },
    couponInputWrapper: {
        flex: 1,
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#F9FAFB",
        borderWidth: 1,
        borderColor: "#E5E7EB",
        borderRadius: 12,
        paddingHorizontal: 12,
        height: 46,
    },
    couponInput: {
        flex: 1,
        marginLeft: 8,
        fontSize: 14,
        fontWeight: "600",
        color: "#0F172A",
    },
    applyCouponBtn: {
        height: 46,
        paddingHorizontal: 18,
        borderRadius: 12,
        backgroundColor: "#eab308",
        alignItems: "center",
        justifyContent: "center",
    },
    applyCouponText: {
        color: "#FFFFFF",
        fontWeight: "700",
        fontSize: 14,
    },
    removeCouponBtn: {
        height: 46,
        paddingHorizontal: 14,
        borderRadius: 12,
        backgroundColor: "#FEE2E2",
        alignItems: "center",
        justifyContent: "center",
    },
    removeCouponText: {
        color: "#DC2626",
        fontWeight: "700",
        fontSize: 13,
    },
    couponSuccessBanner: {
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
        marginTop: 10,
        backgroundColor: "#ECFDF5",
        paddingHorizontal: 10,
        paddingVertical: 7,
        borderRadius: 10,
        alignSelf: "flex-start",
    },
    couponSuccessText: {
        color: "#059669",
        fontSize: 12.5,
        fontWeight: "700",
    },
    breakdownBox: {
        marginTop: 12,
        paddingTop: 10,
        borderTopWidth: 1,
        borderTopColor: "#F1F5F9",
        gap: 6,
    },
    breakdownRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },
    breakdownLabel: {
        fontSize: 13.5,
        color: "#64748B",
    },
    breakdownStrike: {
        fontSize: 13.5,
        color: "#94A3B8",
        textDecorationLine: "line-through",
        fontWeight: "600",
    },
    breakdownDiscountLabel: {
        fontSize: 13.5,
        color: "#059669",
        fontWeight: "600",
    },
    breakdownDiscountValue: {
        fontSize: 13.5,
        color: "#059669",
        fontWeight: "700",
    },
    breakdownTotalRow: {
        marginTop: 4,
        paddingTop: 8,
        borderTopWidth: 1,
        borderTopColor: "#F1F5F9",
    },
    breakdownTotalLabel: {
        fontSize: 15,
        fontWeight: "700",
        color: "#0F172A",
    },
    breakdownTotalValue: {
        fontSize: 16,
        fontWeight: "800",
        color: "#0F172A",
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
        marginBottom: 14,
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
    inputDisabled: {
        backgroundColor: "#F3F4F6",
    },
    inputDisabledText: {
        color: "#6B7280",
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
        justifyContent: "space-between",
    },
    priceSummary: {
        flex: 1,
        marginRight: 16,
    },
    totalLabel: {
        fontSize: 12,
        color: "#94A3B8",
        fontWeight: "500",
    },
    bottomPriceRow: {
        flexDirection: "row",
        alignItems: "baseline",
        gap: 8,
        marginTop: 2,
    },
    bottomStrikePrice: {
        fontSize: 15,
        color: "#94A3B8",
        textDecorationLine: "line-through",
        fontWeight: "600",
    },
    totalPrice: {
        fontSize: 24,
        fontWeight: "800",
        color: "#0F172A",
    },
    payButton: {
        borderRadius: 14,
        overflow: "hidden",
        minWidth: 140,
    },
    payButtonDisabled: {
        opacity: 0.5,
    },
    payGradient: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        paddingVertical: 14,
        paddingHorizontal: 20,
        gap: 8,
    },
    payButtonText: {
        color: "#FFFFFF",
        fontSize: 16,
        fontWeight: "700",
    },
});