import { useEffect, useMemo, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    KeyboardAvoidingView,
    Modal,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import Calendar from "../../components/Calendar/Calendar";
import MapPickerModal from "../../components/MapPickerModal";
import RazorpayCheckout from "../../components/RazorpayCheckout";
import { useDispatch, useSelector } from "react-redux";
import { addBooking } from "../../redux/bookingSlice";
import { addAddress, setAddresses } from "../../redux/addressSlice";
import { addUserAddress, getUserAddresses } from "../../service/addressApi";
import {
    createServiceRazorpayOrder,
    submitServiceBooking,
    verifyServiceRazorpayPayment,
} from "../../service/serviceEnrollmentApi";
import { getServicePackages } from "../../service/serviceApi";
import { useTheme } from "../../contexts/ThemeContext";

const BRAND_GOLD = "#eab308";
const BRAND_GOLD_SOFT = "#FEF9C3";
const BYPASS_RAZORPAY_MODAL = true;

const isValidIndianMobile = (val) => /^[6-9]\d{9}$/.test(String(val || "").trim());

const formatINR = (amount) => {
    const num = Math.round(Number(amount || 0));
    return `₹${num.toLocaleString("en-IN")}`;
};

const getUpcomingDays = (baseDate, count = 3) => {
    const days = [];
    for (let i = 0; i < count; i++) {
        const d = new Date(baseDate);
        d.setDate(baseDate.getDate() + i);
        days.push(d);
    }
    return days;
};

const formatAddressLines = (addr) => {
    if (!addr) return "";
    if (typeof addr === "string") return addr;

    const line1 =
        addr.address ||
        addr.addressLine1 ||
        addr.line1 ||
        addr.street ||
        addr.fullAddress ||
        "";
    const line2Parts = [
        addr.landmark,
        addr.city,
        addr.state,
        addr.postalCode || addr.pincode,
    ].filter(Boolean);

    return line2Parts.length > 0 ? `${line1}\n${line2Parts.join(", ")}` : line1;
};

const getAddressLabel = (addr) =>
    addr?.addressType || addr?.label || addr?.title || "Service Site";

export default function ServiceBookingScreen({ route, navigation }) {
    const { serviceDetail, selectedPackage: initialPackage } = route.params;
    const user = useSelector((state) => state.auth.user);
    const savedAddresses = useSelector((state) => state.address?.addressItem || []);
    const { isDark, colors } = useTheme();
    const insets = useSafeAreaInsets();
    const dispatch = useDispatch();

    const [packages, setPackages] = useState(initialPackage ? [initialPackage] : []);
    const [activePackage, setActivePackage] = useState(initialPackage || null);

    // Razorpay WebView Modal State
    const [razorpayVisible, setRazorpayVisible] = useState(false);
    const [razorpayOrder, setRazorpayOrder] = useState(null);

    // Selected saved address from Redux addressItem
    const [selectedAddressId, setSelectedAddressId] = useState(() => {
        const def = savedAddresses.find((a) => a.isDefault) || savedAddresses[0];
        return def ? def.id : null;
    });

    useEffect(() => {
        if (!user?.id) return;
        let mounted = true;
        (async () => {
            try {
                const list = await getUserAddresses(user.id);
                if (mounted && Array.isArray(list)) {
                    dispatch(setAddresses(list));
                }
            } catch {
                // Keep existing Redux addresses
            }
        })();
        return () => {
            mounted = false;
        };
    }, [user?.id, dispatch]);

    useEffect(() => {
        if (savedAddresses.length === 0) {
            setSelectedAddressId(null);
            return;
        }
        const exists = savedAddresses.some((a) => a.id === selectedAddressId);
        if (!exists) {
            const def = savedAddresses.find((a) => a.isDefault) || savedAddresses[0];
            setSelectedAddressId(def.id);
        }
    }, [savedAddresses, selectedAddressId]);

    const activeAddressObj = useMemo(() => {
        if (!savedAddresses.length) return null;
        return savedAddresses.find((a) => a.id === selectedAddressId) || savedAddresses[0];
    }, [savedAddresses, selectedAddressId]);

    const activeAddressText = formatAddressLines(activeAddressObj);
    const activeAddressTitle = getAddressLabel(activeAddressObj);

    // Date & Slot State
    const today = useMemo(() => {
        const d = new Date();
        d.setHours(0, 0, 0, 0);
        return d;
    }, []);
    const [dateWindowStart, setDateWindowStart] = useState(() => {
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        tomorrow.setHours(0, 0, 0, 0);
        return tomorrow;
    });
    const [selectedDate, setSelectedDate] = useState(() => {
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        tomorrow.setHours(0, 0, 0, 0);
        return tomorrow;
    });
    const [selectedTimeSlot, setSelectedTimeSlot] = useState("07:00 AM");
    const [calendarVisible, setCalendarVisible] = useState(false);

    // Map Picker & Address Form Modal State
    const [mapPickerVisible, setMapPickerVisible] = useState(false);
    const [addressFormModalVisible, setAddressFormModalVisible] = useState(false);
    const [savingAddress, setSavingAddress] = useState(false);
    const [addressForm, setAddressForm] = useState({
        addressType: "HOME",
        fullName: user?.name || "",
        mobile: isValidIndianMobile(user?.mobile) ? user.mobile : "",
        houseNo: "",
        streetName: "",
        landmark: "",
        city: "",
        state: "",
        pincode: "",
        isDefault: true,
    });

    // Contact & Notes
    const [fullName, setFullName] = useState(user?.name || "");
    const [mobile, setMobile] = useState(isValidIndianMobile(user?.mobile) ? user.mobile : "");
    const [email, setEmail] = useState(user?.email || "");
    const [notes, setNotes] = useState("");

    const resolvedMobile = useMemo(() => {
        if (isValidIndianMobile(mobile)) return String(mobile).trim();
        if (isValidIndianMobile(activeAddressObj?.mobile)) return String(activeAddressObj.mobile).trim();
        if (isValidIndianMobile(user?.mobile)) return String(user.mobile).trim();
        return "";
    }, [mobile, activeAddressObj?.mobile, user?.mobile]);

    const [isSubmitting, setIsSubmitting] = useState(false);

    const [siteCoords, setSiteCoords] = useState({
        latitude: activeAddressObj?.latitude ?? activeAddressObj?.lat ?? null,
        longitude: activeAddressObj?.longitude ?? activeAddressObj?.lng ?? null,
    });

    useEffect(() => {
        if (activeAddressObj) {
            const lat = activeAddressObj.latitude ?? activeAddressObj.lat ?? null;
            const lng = activeAddressObj.longitude ?? activeAddressObj.lng ?? null;
            if (lat != null && lng != null) {
                setSiteCoords({ latitude: Number(lat), longitude: Number(lng) });
            }
        }
    }, [activeAddressObj]);

    useEffect(() => {
        let mounted = true;
        const fetchPackages = async () => {
            const backendServiceId = serviceDetail?.backendId || serviceDetail?.id;
            if (!backendServiceId) return;
            try {
                const list = await getServicePackages(backendServiceId, false);
                if (!mounted) return;
                const activeList = Array.isArray(list) ? list.filter((p) => p.active !== false) : [];
                if (activeList.length > 0) {
                    setPackages(activeList);
                    setActivePackage((prev) => prev || activeList[0]);
                }
            } catch {
                // Keep initialPackage
            }
        };
        fetchPackages();
        return () => {
            mounted = false;
        };
    }, [serviceDetail]);

    const handleChangeAddressPress = () => {
        setAddressForm({
            addressType: "HOME",
            fullName: fullName || user?.name || "",
            mobile: resolvedMobile || "",
            houseNo: "",
            streetName: "",
            landmark: "",
            city: "",
            state: "",
            pincode: "",
            isDefault: true,
        });
        setMapPickerVisible(true);
    };

    const handleMapConfirm = (addressData) => {
        setMapPickerVisible(false);
        if (addressData?.latitude != null && addressData?.longitude != null) {
            setSiteCoords({
                latitude: Number(addressData.latitude),
                longitude: Number(addressData.longitude),
            });
        }
        setAddressForm((prev) => ({
            ...prev,
            streetName: addressData?.address || "",
            pincode: addressData?.postalCode || prev.pincode || "",
            city: addressData?.city || prev.city || "",
            state: addressData?.state || prev.state || "",
        }));
        setAddressFormModalVisible(true);
    };

    const handleSavePickedAddress = async () => {
        const combinedAddress = [addressForm.houseNo?.trim(), addressForm.streetName?.trim()]
            .filter(Boolean)
            .join(", ");

        if (!combinedAddress) {
            Alert.alert("Address Required", "Please select a location on map or enter street/plot details.");
            return;
        }
        if (!addressForm.fullName?.trim()) {
            Alert.alert("Name Required", "Please enter full name for this address.");
            return;
        }
        if (!isValidIndianMobile(addressForm.mobile)) {
            Alert.alert("Invalid Mobile", "Please enter a valid 10-digit mobile number.");
            return;
        }

        const payload = {
            addressType: addressForm.addressType || "HOME",
            fullName: addressForm.fullName.trim(),
            mobile: addressForm.mobile.trim(),
            address: combinedAddress,
            city: addressForm.city?.trim() || "",
            state: addressForm.state?.trim() || "",
            postalCode: addressForm.pincode?.trim() || "",
            country: "India",
            landmark: addressForm.landmark?.trim() || "",
            isDefault: Boolean(addressForm.isDefault),
        };

        setSavingAddress(true);
        try {
            let savedItem = null;
            if (user?.id) {
                const res = await addUserAddress(user.id, payload);
                if (res?.success && res.data) {
                    savedItem = res.data;
                } else {
                    Alert.alert("Error", res?.message || "Could not save address.");
                    setSavingAddress(false);
                    return;
                }
            } else {
                savedItem = { id: Date.now(), ...payload };
            }

            dispatch(addAddress(savedItem));
            setSelectedAddressId(savedItem.id);
            setFullName(savedItem.fullName || fullName);
            setMobile(savedItem.mobile || mobile);
            setAddressFormModalVisible(false);
        } catch (err) {
            Alert.alert("Error", err?.response?.data?.message || "Failed to save address.");
        } finally {
            setSavingAddress(false);
        }
    };

    const dateCards = useMemo(() => getUpcomingDays(dateWindowStart, 3), [dateWindowStart]);
    const monthLabel = selectedDate.toLocaleDateString("en-US", { month: "short" });

    const timeSlots = ["07:00 AM", "09:30 AM", "04:30 PM"];

    // Bill Calculation (Service Fare + 18% GST)
    const serviceFare = Number(activePackage?.price || 0);
    const gstAmount = Math.round(serviceFare * 0.18);
    const totalPayable = serviceFare + gstAmount;

    const isSameDay = (a, b) =>
        a.getFullYear() === b.getFullYear() &&
        a.getMonth() === b.getMonth() &&
        a.getDate() === b.getDate();

    // Step 1: Create Razorpay Order & Open <RazorpayCheckout /> Modal
    // const handleConfirmAndPay = async () => {
    //     if (!activePackage) {
    //         Alert.alert("Select Package", "Please select a service package.");
    //         return;
    //     }
    //     if (!activeAddressText.trim()) {
    //         Alert.alert("Select Address", "Please pick your service location on the map.", [
    //             { text: "Pick on Map", onPress: handleChangeAddressPress },
    //         ]);
    //         return;
    //     }
    //     if (!fullName.trim() || !mobile.trim() || !email.trim()) {
    //         Alert.alert("Profile Details Missing", "Please ensure your name, mobile, and email are set.");
    //         return;
    //     }
    //     if (!selectedTimeSlot) {
    //         Alert.alert("Select Time Slot", "Please select a preferred time slot.");
    //         return;
    //     }

    //     setIsSubmitting(true);
    //     try {
    //         const orderRes = await createServiceRazorpayOrder(activePackage.id);
    //         setIsSubmitting(false);

    //         if (!orderRes?.success || !orderRes?.data?.orderId) {
    //             Alert.alert("Payment Error", orderRes?.message || "Could not create Razorpay order.");
    //             return;
    //         }

    //         const orderPayload = orderRes.data;
    //         setRazorpayOrder({
    //             ...orderPayload,
    //             key: orderPayload.keyId,
    //             razorpayOrderId: orderPayload.orderId,
    //             name: "Vayuratha",
    //             description: `${serviceDetail.service_name} (${activePackage.name})`,
    //         });
    //         setRazorpayVisible(true);
    //     } catch (error) {
    //         setIsSubmitting(false);
    //         Alert.alert(
    //             "Payment Error",
    //             error?.response?.data?.message || "Failed to initiate payment. Please try again."
    //         );
    //     }
    // };    

    const handleConfirmAndPay = async () => {
        if (!activePackage) {
            Alert.alert("Select Package", "Please select a service package.");
            return;
        }
        if (!activeAddressText.trim()) {
            Alert.alert("Select Address", "Please pick your service location on the map.", [
                { text: "Pick on Map", onPress: handleChangeAddressPress },
            ]);
            return;
        }
        if (!fullName.trim() || !email.trim()) {
            Alert.alert("Profile Details Missing", "Please ensure your name and email are set.");
            return;
        }
        if (!isValidIndianMobile(resolvedMobile)) {
            Alert.alert(
                "Mobile Number Required",
                "Please tap Change on Service Address to enter a valid 10-digit mobile number.",
                [{ text: "Add Address & Mobile", onPress: handleChangeAddressPress }]
            );
            return;
        }
        if (!selectedTimeSlot) {
            Alert.alert("Select Time Slot", "Please select a preferred time slot.");
            return;
        }

        if (BYPASS_RAZORPAY_MODAL) {
            await handlePaymentSuccess({
                razorpay_payment_id: `TEST_BYPASS_${Date.now()}`,
                razorpay_order_id: `ORDER_BYPASS_${Date.now()}`,
                razorpay_signature: "BYPASSED_FOR_DEV_TESTING",
            });
            return;
        }

        setIsSubmitting(true);
        try {
            const orderRes = await createServiceRazorpayOrder(activePackage.id);
            setIsSubmitting(false);

            if (!orderRes?.success || !orderRes?.data?.orderId) {
                Alert.alert("Payment Error", orderRes?.message || "Could not create Razorpay order.");
                return;
            }

            const orderPayload = orderRes.data;
            setRazorpayOrder({
                ...orderPayload,
                key: orderPayload.keyId,
                razorpayOrderId: orderPayload.orderId,
                name: "Vayuratha",
                description: `${serviceDetail.service_name} (${activePackage.name})`,
            });
            setRazorpayVisible(true);
        } catch (error) {
            setIsSubmitting(false);
            Alert.alert(
                "Payment Error",
                error?.response?.data?.message || "Failed to initiate payment. Please try again."
            );
        }
    };

    // Step 2: Verify Payment, Submit Service Enrollment & Navigate to Separate OTP Page
    // const handlePaymentSuccess = async (paymentData) => {
    //     setRazorpayVisible(false);
    //     setIsSubmitting(true);

    //     const formattedDate = selectedDate.toLocaleDateString("en-IN", {
    //         day: "numeric",
    //         month: "long",
    //         year: "numeric",
    //     });
    //     const singleLineAddress = activeAddressText.replace(/\n+/g, ", ").trim();

    //     try {
    //         const verifyRes = await verifyServiceRazorpayPayment({
    //             razorpayOrderId: paymentData.razorpay_order_id,
    //             razorpayPaymentId: paymentData.razorpay_payment_id,
    //             razorpaySignature: paymentData.razorpay_signature,
    //         });

    //         if (!verifyRes?.success) {
    //             setIsSubmitting(false);
    //             Alert.alert("Payment Verification Failed", verifyRes?.message || "Signature mismatch.");
    //             return;
    //         }

    //         const res = await submitServiceBooking({
    //             fullName: fullName.trim(),
    //             serviceId: serviceDetail?.backendId || serviceDetail?.id,
    //             serviceName: serviceDetail.service_name,
    //             packageId: activePackage.id,
    //             email: email.trim(),
    //             mobileNumber: mobile.trim(),
    //             bookingDate: formattedDate,
    //             slotTime: selectedTimeSlot,
    //             address: singleLineAddress,
    //             additionalNotes: notes.trim() || "N/A",
    //             paymentReference: paymentData.razorpay_payment_id,
    //         });

    //         setIsSubmitting(false);

    //         if (res?.success) {
    //             const created = res.data || {};
    //             const bookingPayload = {
    //                 id: created.id || Date.now(),
    //                 serviceEnrollmentId: created.serviceEnrollmentId,
    //                 name: fullName.trim(),
    //                 mobile: mobile.trim(),
    //                 email: email.trim(),
    //                 address: singleLineAddress,
    //                 service: serviceDetail.service_name,
    //                 packageName: created.packageName || activePackage.name,
    //                 amount: totalPayable,
    //                 paymentStatus: "PAID",
    //                 paymentReference: paymentData.razorpay_payment_id,
    //                 startJobOtp: created.startJobOtp,
    //                 serviceImage: serviceDetail.primaryImageUrl,
    //                 date: formattedDate,
    //                 time: selectedTimeSlot,
    //                 status: created.status || "PENDING",
    //             };

    //             dispatch(addBooking(bookingPayload));

    //             navigation.replace("BookingOtp", {
    //                 booking: bookingPayload,
    //             });
    //         } else {
    //             Alert.alert("Booking Failed", res?.message || "Payment succeeded, but booking failed.");
    //         }
    //     } catch (error) {
    //         setIsSubmitting(false);
    //         Alert.alert(
    //             "Error",
    //             error?.response?.data?.message || "Failed to finalize service booking."
    //         );
    //     }
    // };


    const handlePaymentSuccess = async (paymentData) => {
        setRazorpayVisible(false);
        setIsSubmitting(true);

        const formattedDate = selectedDate.toLocaleDateString("en-IN", {
            day: "numeric",
            month: "long",
            year: "numeric",
        });
        const singleLineAddress = activeAddressText.replace(/\n+/g, ", ").trim();
        const isBypassPayment =
            paymentData?.razorpay_signature === "BYPASSED_FOR_DEV_TESTING" ||
            String(paymentData?.razorpay_payment_id || "").startsWith("TEST_BYPASS_");

        try {
            if (!isBypassPayment) {
                const verifyRes = await verifyServiceRazorpayPayment({
                    razorpayOrderId: paymentData.razorpay_order_id,
                    razorpayPaymentId: paymentData.razorpay_payment_id,
                    razorpaySignature: paymentData.razorpay_signature,
                });

                if (!verifyRes?.success) {
                    setIsSubmitting(false);
                    Alert.alert(
                        "Payment Verification Failed",
                        verifyRes?.message || "Signature mismatch."
                    );
                    return;
                }
            }

            let res;
            try {
                res = await submitServiceBooking({
                    fullName: fullName.trim(),
                    serviceId: serviceDetail?.backendId || serviceDetail?.id,
                    serviceName: serviceDetail.service_name,
                    packageId: activePackage.id,
                    email: email.trim(),
                    mobileNumber: resolvedMobile,
                    bookingDate: formattedDate,
                    slotTime: selectedTimeSlot,
                    address: singleLineAddress,
                    additionalNotes: notes.trim() || "N/A",
                    paymentReference: paymentData.razorpay_payment_id,
                    siteLat: siteCoords.latitude,
                    siteLng: siteCoords.longitude,
                });
                console.log("BOOKING_SUCCESS_RES:", JSON.stringify(res));
            } catch (apiError) {
                console.log(
                    "BOOKING_API_ERROR:",
                    apiError?.response?.status,
                    JSON.stringify(apiError?.response?.data || apiError?.message)
                );
                setIsSubmitting(false);
                Alert.alert(
                    "API Error",
                    JSON.stringify(apiError?.response?.data || apiError?.message || "Request failed")
                );
                return;
            }

            setIsSubmitting(false);

            if (res?.success) {
                const created = res.data || {};
                const bookingPayload = {
                    id: created.id || Date.now(),
                    serviceEnrollmentId: created.serviceEnrollmentId,
                    name: fullName.trim(),
                    mobile: resolvedMobile,
                    email: email.trim(),
                    address: singleLineAddress,
                    service: serviceDetail.service_name,
                    packageName: created.packageName || activePackage.name,
                    amount: totalPayable,
                    paymentStatus: "PAID",
                    paymentReference: paymentData.razorpay_payment_id,
                    startJobOtp: created.startJobOtp,
                    serviceImage: serviceDetail.primaryImageUrl,
                    date: formattedDate,
                    time: selectedTimeSlot,
                    status: created.status || "PENDING",
                };

                dispatch(addBooking(bookingPayload));

                navigation.replace("BookingOtp", {
                    booking: bookingPayload,
                });
            } else {
                Alert.alert(
                    "Booking Failed",
                    res?.message || "Payment succeeded, but booking failed."
                );
            }
        } catch (error) {
            setIsSubmitting(false);
            Alert.alert(
                "Error",
                error?.response?.data?.message || "Failed to finalize service booking."
            );
        }
    };

    const handlePaymentFailure = (data) => {
        setRazorpayVisible(false);
        Alert.alert(
            "Payment Failed",
            data?.error?.description || "Your payment could not be processed."
        );
    };

    const handlePaymentCancel = () => {
        setRazorpayVisible(false);
    };

    const headingColor = isDark ? colors.text : "#0F172A";
    const cardBg = isDark ? colors.card : "#FFFFFF";
    const borderCol = isDark ? colors.border : "#E2E8F0";

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: isDark ? colors.background : "#F8FAFC" }]}>
            <KeyboardAvoidingView
                behavior={Platform.OS === "ios" ? "padding" : undefined}
                style={{ flex: 1 }}
            >
                <View
                    style={[
                        styles.header,
                        {
                            backgroundColor: cardBg,
                            borderBottomColor: borderCol,
                        },
                    ]}
                >
                    <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn} hitSlop={10}>
                        <Ionicons name="chevron-back" size={22} color={headingColor} />
                    </TouchableOpacity>
                    <Text style={[styles.headerTitle, { color: headingColor }]}>
                        Slot & Checkout
                    </Text>
                    <View style={{ width: 36 }} />
                </View>

                <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
                    {packages.length > 1 && (
                        <View style={styles.sectionBlock}>
                            <Text style={[styles.sectionHeading, { color: headingColor }]}>
                                Selected package
                            </Text>
                            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
                                {packages.map((pkg) => {
                                    const selected = activePackage?.id === pkg.id;
                                    return (
                                        <TouchableOpacity
                                            key={pkg.id}
                                            onPress={() => setActivePackage(pkg)}
                                            style={[
                                                styles.pkgPill,
                                                {
                                                    backgroundColor: selected
                                                        ? isDark
                                                            ? "rgba(234, 179, 8, 0.14)"
                                                            : BRAND_GOLD_SOFT
                                                        : cardBg,
                                                    borderColor: selected ? BRAND_GOLD : borderCol,
                                                },
                                            ]}
                                        >
                                            <Text
                                                style={[
                                                    styles.pkgPillText,
                                                    { color: selected ? headingColor : isDark ? colors.textSecondary : "#334155" },
                                                ]}
                                            >
                                                {pkg.name} • {formatINR(pkg.price)}
                                            </Text>
                                        </TouchableOpacity>
                                    );
                                })}
                            </ScrollView>
                        </View>
                    )}

                    {/* 1. Service Address */}
                    <View style={styles.sectionBlock}>
                        <Text style={[styles.sectionHeading, { color: headingColor }]}>
                            Service address
                        </Text>
                        <View
                            style={[
                                styles.cardBox,
                                styles.addressRow,
                                {
                                    backgroundColor: cardBg,
                                    borderColor: borderCol,
                                },
                            ]}
                        >
                            <View
                                style={[
                                    styles.pinBadge,
                                    { backgroundColor: isDark ? "rgba(234, 179, 8, 0.15)" : BRAND_GOLD_SOFT },
                                ]}
                            >
                                <Ionicons name="location-outline" size={20} color="#A16207" />
                            </View>
                            <View style={{ flex: 1, paddingRight: 8 }}>
                                <Text style={[styles.siteTitle, { color: headingColor }]}>
                                    {activeAddressObj ? activeAddressTitle : "No address added"}
                                </Text>
                                <Text style={[styles.siteAddress, { color: isDark ? colors.textSecondary : "#475569" }]}>
                                    {activeAddressObj
                                        ? activeAddressText
                                        : "Tap Change to pick your service location on map"}
                                </Text>
                            </View>
                            <TouchableOpacity onPress={handleChangeAddressPress} hitSlop={8}>
                                <Text style={styles.changeLink}>Change</Text>
                            </TouchableOpacity>
                        </View>
                    </View>

                    {/* 2. Select Date */}
                    <View style={styles.sectionBlock}>
                        <View style={styles.sectionHeaderRow}>
                            <Text style={[styles.sectionHeading, { color: headingColor, marginBottom: 0 }]}>
                                Select date
                            </Text>
                            <TouchableOpacity
                                onPress={() => setCalendarVisible(true)}
                                style={styles.monthTrigger}
                                hitSlop={8}
                            >
                                <Ionicons name="calendar-outline" size={16} color="#64748B" />
                                <Text style={styles.monthText}>{monthLabel}</Text>
                            </TouchableOpacity>
                        </View>

                        <View style={styles.threeColRow}>
                            {dateCards.map((d) => {
                                const selected = isSameDay(d, selectedDate);
                                const dayShort = d.toLocaleDateString("en-US", { weekday: "short" });
                                const dayNum = d.getDate();

                                return (
                                    <TouchableOpacity
                                        key={d.toISOString()}
                                        onPress={() => setSelectedDate(d)}
                                        activeOpacity={0.8}
                                        style={[
                                            styles.dateCard,
                                            {
                                                backgroundColor: selected
                                                    ? isDark
                                                        ? "rgba(234, 179, 8, 0.14)"
                                                        : BRAND_GOLD_SOFT
                                                    : cardBg,
                                                borderColor: selected ? BRAND_GOLD : borderCol,
                                            },
                                        ]}
                                    >
                                        <Text
                                            style={[
                                                styles.dateDayText,
                                                { color: selected ? "#A16207" : "#64748B" },
                                            ]}
                                        >
                                            {dayShort}
                                        </Text>
                                        <Text style={[styles.dateNumText, { color: headingColor }]}>
                                            {dayNum}
                                        </Text>
                                    </TouchableOpacity>
                                );
                            })}
                        </View>
                    </View>

                    {/* 3. Select Time Slot */}
                    <View style={styles.sectionBlock}>
                        <Text style={[styles.sectionHeading, { color: headingColor }]}>
                            Select time slot
                        </Text>
                        <View style={styles.threeColRow}>
                            {timeSlots.map((slot) => {
                                const selected = selectedTimeSlot === slot;
                                return (
                                    <TouchableOpacity
                                        key={slot}
                                        onPress={() => setSelectedTimeSlot(slot)}
                                        activeOpacity={0.8}
                                        style={[
                                            styles.slotCard,
                                            {
                                                backgroundColor: selected
                                                    ? isDark
                                                        ? "rgba(234, 179, 8, 0.14)"
                                                        : BRAND_GOLD_SOFT
                                                    : cardBg,
                                                borderColor: selected ? BRAND_GOLD : borderCol,
                                            },
                                        ]}
                                    >
                                        <Text
                                            style={[
                                                styles.slotText,
                                                { color: selected ? "#854D0E" : headingColor },
                                            ]}
                                        >
                                            {slot}
                                        </Text>
                                    </TouchableOpacity>
                                );
                            })}
                        </View>
                    </View>

                    {/* 4. Bill Summary */}
                    <View style={styles.sectionBlock}>
                        <Text style={[styles.sectionHeading, { color: headingColor }]}>
                            Bill summary
                        </Text>
                        <View
                            style={[
                                styles.cardBox,
                                {
                                    backgroundColor: cardBg,
                                    borderColor: borderCol,
                                },
                            ]}
                        >
                            <View style={styles.billRow}>
                                <Text style={[styles.billLabel, { color: isDark ? colors.textSecondary : "#475569" }]}>
                                    Service fare
                                </Text>
                                <Text style={[styles.billValue, { color: headingColor }]}>
                                    {formatINR(serviceFare)}
                                </Text>
                            </View>

                            <View style={[styles.billRow, { marginTop: 12 }]}>
                                <Text style={[styles.billLabel, { color: isDark ? colors.textSecondary : "#475569" }]}>
                                    GST (18%)
                                </Text>
                                <Text style={[styles.billValue, { color: headingColor }]}>
                                    {formatINR(gstAmount)}
                                </Text>
                            </View>

                            <View style={[styles.billDivider, { backgroundColor: borderCol }]} />

                            <View style={styles.billRow}>
                                <Text style={[styles.totalLabel, { color: headingColor }]}>
                                    Total
                                </Text>
                                <Text style={[styles.totalValue, { color: headingColor }]}>
                                    {formatINR(totalPayable)}
                                </Text>
                            </View>
                        </View>
                    </View>

                    <View style={{ height: 120 }} />
                </ScrollView>

                {/* Sticky Bottom Pay Bar */}
                <View
                    style={[
                        styles.bottomBar,
                        {
                            backgroundColor: cardBg,
                            borderTopColor: borderCol,
                            paddingBottom: Math.max(insets.bottom, 14),
                        },
                    ]}
                >
                    <TouchableOpacity
                        activeOpacity={0.85}
                        disabled={isSubmitting || !activePackage}
                        onPress={handleConfirmAndPay}
                        style={[styles.payCtaButton, (isSubmitting || !activePackage) && { opacity: 0.7 }]}
                    >
                        {isSubmitting ? (
                            <ActivityIndicator color="#FFFFFF" size="small" />
                        ) : (
                            <View style={styles.payCtaInner}>
                                <Text style={styles.payCtaText}>Pay {formatINR(totalPayable)} & Confirm</Text>
                                <Ionicons name="arrow-forward" size={18} color="#FFFFFF" />
                            </View>
                        )}
                    </TouchableOpacity>

                    <View style={styles.secureCaptionRow}>
                        <Ionicons name="lock-closed-outline" size={13} color="#64748B" />
                        <Text style={styles.secureCaptionText}>Secure checkout • Instant booking</Text>
                    </View>
                </View>

                {/* Calendar Modal */}
                <Modal visible={calendarVisible} transparent animationType="fade">
                    <View style={styles.modalOverlay}>
                        <View style={[styles.modalCard, { backgroundColor: cardBg }]}>
                            <View style={styles.modalHeader}>
                                <Text style={[styles.modalTitle, { color: headingColor }]}>
                                    Choose Service Date
                                </Text>
                                <TouchableOpacity onPress={() => setCalendarVisible(false)}>
                                    <Ionicons name="close" size={22} color="#64748B" />
                                </TouchableOpacity>
                            </View>
                            <Calendar
                                value={selectedDate}
                                minDate={today}
                                primaryColor={BRAND_GOLD}
                                onDateSelect={(picked) => {
                                    const clean = new Date(picked);
                                    clean.setHours(0, 0, 0, 0);
                                    setSelectedDate(clean);
                                    setDateWindowStart(clean);
                                    setCalendarVisible(false);
                                }}
                            />
                        </View>
                    </View>
                </Modal>

                {/* Map Picker Modal */}
                <MapPickerModal
                    visible={mapPickerVisible}
                    onClose={() => setMapPickerVisible(false)}
                    onConfirm={handleMapConfirm}
                />

                {/* Full Address Confirmation Modal After Map Pick */}
                <Modal visible={addressFormModalVisible} transparent animationType="slide">
                    <View style={styles.modalOverlay}>
                        <View style={[styles.modalCard, { backgroundColor: cardBg }]}>
                            <View style={styles.modalHeader}>
                                <Text style={[styles.modalTitle, { color: headingColor }]}>
                                    Confirm Full Service Address
                                </Text>
                                <TouchableOpacity onPress={() => setAddressFormModalVisible(false)}>
                                    <Ionicons name="close" size={22} color="#64748B" />
                                </TouchableOpacity>
                            </View>

                            <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
                                <TouchableOpacity
                                    onPress={() => {
                                        setAddressFormModalVisible(false);
                                        setMapPickerVisible(true);
                                    }}
                                    style={styles.rePickMapBtn}
                                >
                                    <Ionicons name="map-outline" size={16} color="#854D0E" />
                                    <Text style={styles.rePickMapText}>Pick Another Pin on Map</Text>
                                </TouchableOpacity>

                                <Text style={styles.modalLabel}>Full Name</Text>
                                <TextInput
                                    value={addressForm.fullName}
                                    onChangeText={(t) => setAddressForm((p) => ({ ...p, fullName: t }))}
                                    placeholder="Full Name"
                                    style={[styles.modalInput, { color: headingColor, borderColor: borderCol }]}
                                    placeholderTextColor="#94A3B8"
                                />

                                <Text style={styles.modalLabel}>Mobile Number</Text>
                                <TextInput
                                    value={addressForm.mobile}
                                    onChangeText={(t) =>
                                        setAddressForm((p) => ({ ...p, mobile: t.replace(/\D/g, "") }))
                                    }
                                    placeholder="10-digit mobile"
                                    keyboardType="numeric"
                                    maxLength={10}
                                    style={[styles.modalInput, { color: headingColor, borderColor: borderCol }]}
                                    placeholderTextColor="#94A3B8"
                                />

                                <Text style={styles.modalLabel}>House / Plot / Door No</Text>
                                <TextInput
                                    value={addressForm.houseNo}
                                    onChangeText={(t) => setAddressForm((p) => ({ ...p, houseNo: t }))}
                                    placeholder="e.g., Plot 24"
                                    style={[styles.modalInput, { color: headingColor, borderColor: borderCol }]}
                                    placeholderTextColor="#94A3B8"
                                />

                                <Text style={styles.modalLabel}>Street / Map Address</Text>
                                <TextInput
                                    value={addressForm.streetName}
                                    onChangeText={(t) => setAddressForm((p) => ({ ...p, streetName: t }))}
                                    placeholder="Street / Locality"
                                    multiline
                                    style={[styles.modalInput, { minHeight: 58, color: headingColor, borderColor: borderCol }]}
                                    placeholderTextColor="#94A3B8"
                                />

                                <Text style={styles.modalLabel}>Landmark</Text>
                                <TextInput
                                    value={addressForm.landmark}
                                    onChangeText={(t) => setAddressForm((p) => ({ ...p, landmark: t }))}
                                    placeholder="Nearest landmark"
                                    style={[styles.modalInput, { color: headingColor, borderColor: borderCol }]}
                                    placeholderTextColor="#94A3B8"
                                />

                                <View style={{ flexDirection: "row", gap: 10 }}>
                                    <View style={{ flex: 1 }}>
                                        <Text style={styles.modalLabel}>City</Text>
                                        <TextInput
                                            value={addressForm.city}
                                            onChangeText={(t) => setAddressForm((p) => ({ ...p, city: t }))}
                                            placeholder="City"
                                            style={[styles.modalInput, { color: headingColor, borderColor: borderCol }]}
                                            placeholderTextColor="#94A3B8"
                                        />
                                    </View>
                                    <View style={{ flex: 1 }}>
                                        <Text style={styles.modalLabel}>Pincode</Text>
                                        <TextInput
                                            value={addressForm.pincode}
                                            onChangeText={(t) =>
                                                setAddressForm((p) => ({ ...p, pincode: t.replace(/\D/g, "") }))
                                            }
                                            placeholder="Pincode"
                                            keyboardType="numeric"
                                            maxLength={6}
                                            style={[styles.modalInput, { color: headingColor, borderColor: borderCol }]}
                                            placeholderTextColor="#94A3B8"
                                        />
                                    </View>
                                </View>

                                <Text style={styles.modalLabel}>State</Text>
                                <TextInput
                                    value={addressForm.state}
                                    onChangeText={(t) => setAddressForm((p) => ({ ...p, state: t }))}
                                    placeholder="State"
                                    style={[styles.modalInput, { color: headingColor, borderColor: borderCol }]}
                                    placeholderTextColor="#94A3B8"
                                />

                                <Text style={styles.modalLabel}>Site Notes (Optional)</Text>
                                <TextInput
                                    value={notes}
                                    onChangeText={setNotes}
                                    placeholder="Instructions for pilot"
                                    style={[styles.modalInput, { color: headingColor, borderColor: borderCol }]}
                                    placeholderTextColor="#94A3B8"
                                />

                                <TouchableOpacity
                                    disabled={savingAddress}
                                    onPress={handleSavePickedAddress}
                                    style={[styles.modalSaveBtn, savingAddress && { opacity: 0.7 }]}
                                >
                                    <Text style={styles.modalSaveText}>
                                        {savingAddress ? "Saving Address..." : "Save & Use Address"}
                                    </Text>
                                </TouchableOpacity>
                            </ScrollView>
                        </View>
                    </View>
                </Modal>
            </KeyboardAvoidingView>

            <RazorpayCheckout
                visible={razorpayVisible}
                orderData={razorpayOrder}
                userInfo={{ name: fullName, email, mobile: resolvedMobile }}
                onSuccess={handlePaymentSuccess}
                onFailure={handlePaymentFailure}
                onCancel={handlePaymentCancel}
            />
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    header: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: 16,
        paddingVertical: 14,
        borderBottomWidth: 1,
    },
    backBtn: { width: 36, height: 36, alignItems: "center", justifyContent: "center" },
    headerTitle: { fontSize: 17, fontWeight: "700", letterSpacing: -0.2 },
    scrollContent: { paddingHorizontal: 18, paddingTop: 18 },
    sectionBlock: { marginBottom: 22 },
    sectionHeaderRow: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: 10,
    },
    sectionHeading: { fontSize: 16, fontWeight: "700", marginBottom: 10 },
    monthTrigger: { flexDirection: "row", alignItems: "center", gap: 5 },
    monthText: { fontSize: 14, fontWeight: "600", color: "#64748B" },
    cardBox: { borderRadius: 14, borderWidth: 1, padding: 16 },
    addressRow: { flexDirection: "row", alignItems: "center", gap: 12 },
    pinBadge: {
        width: 40,
        height: 40,
        borderRadius: 10,
        alignItems: "center",
        justifyContent: "center",
    },
    siteTitle: { fontSize: 15, fontWeight: "700", marginBottom: 3 },
    siteAddress: { fontSize: 13.5, lineHeight: 19 },
    changeLink: { fontSize: 14, fontWeight: "700", color: "#A16207" },
    threeColRow: { flexDirection: "row", gap: 10 },
    dateCard: {
        flex: 1,
        borderRadius: 12,
        borderWidth: 1.5,
        paddingVertical: 14,
        alignItems: "center",
        justifyContent: "center",
    },
    dateDayText: { fontSize: 13, fontWeight: "600", marginBottom: 4 },
    dateNumText: { fontSize: 18, fontWeight: "800", fontVariant: ["tabular-nums"] },
    slotCard: {
        flex: 1,
        borderRadius: 12,
        borderWidth: 1.5,
        paddingVertical: 14,
        alignItems: "center",
        justifyContent: "center",
    },
    slotText: { fontSize: 13.5, fontWeight: "700", fontVariant: ["tabular-nums"] },
    billRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
    billLabel: { fontSize: 14.5, fontWeight: "500" },
    billValue: { fontSize: 15, fontWeight: "700", fontVariant: ["tabular-nums"] },
    billDivider: { height: 1, marginVertical: 14 },
    totalLabel: { fontSize: 16, fontWeight: "800" },
    totalValue: { fontSize: 17, fontWeight: "800", fontVariant: ["tabular-nums"] },
    pkgPill: { paddingHorizontal: 14, paddingVertical: 9, borderRadius: 10, borderWidth: 1.5 },
    pkgPillText: { fontSize: 13, fontWeight: "700" },
    bottomBar: {
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 0,
        paddingHorizontal: 18,
        paddingTop: 12,
        borderTopWidth: 1,
    },
    payCtaButton: {
        backgroundColor: BRAND_GOLD,
        height: 52,
        borderRadius: 12,
        alignItems: "center",
        justifyContent: "center",
    },
    payCtaInner: { flexDirection: "row", alignItems: "center", gap: 8 },
    payCtaText: { color: "#FFFFFF", fontSize: 16, fontWeight: "700", fontVariant: ["tabular-nums"] },
    secureCaptionRow: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 5,
        marginTop: 8,
    },
    secureCaptionText: { fontSize: 12.5, color: "#64748B", fontWeight: "500" },
    modalOverlay: {
        flex: 1,
        backgroundColor: "rgba(15, 23, 42, 0.5)",
        justifyContent: "center",
        padding: 18,
    },
    modalCard: { borderRadius: 18, padding: 18, maxHeight: "88%" },
    modalHeader: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: 12,
    },
    modalTitle: { fontSize: 17, fontWeight: "700" },
    rePickMapBtn: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 6,
        backgroundColor: BRAND_GOLD_SOFT,
        paddingVertical: 10,
        borderRadius: 10,
        marginBottom: 6,
    },
    rePickMapText: { color: "#854D0E", fontSize: 13.5, fontWeight: "700" },
    modalLabel: { fontSize: 12.5, fontWeight: "600", color: "#64748B", marginTop: 10, marginBottom: 4 },
    modalInput: {
        borderWidth: 1,
        borderRadius: 10,
        paddingHorizontal: 12,
        paddingVertical: 9,
        fontSize: 14,
    },
    modalSaveBtn: {
        backgroundColor: BRAND_GOLD,
        borderRadius: 10,
        paddingVertical: 13,
        alignItems: "center",
        marginTop: 16,
        marginBottom: 6,
    },
    modalSaveText: { color: "#FFFFFF", fontSize: 15, fontWeight: "700" },
});