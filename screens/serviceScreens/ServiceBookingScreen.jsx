import { errorText, paidErrorText, readable } from "../../utils/errorText";
import { useEffect, useMemo, useState } from "react";
import {
    ActivityIndicator, Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { TrackedModal as Modal } from "../../components/TrackedTouchable";
import {
    TrackedTouchableOpacity as TouchableOpacity,
    trackAction,
} from "../../components/TrackedTouchable";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import Calendar from "../../components/Calendar/Calendar";
import MapPickerModal from "../../components/MapPickerModal";
import RazorpayCheckout from "../../components/RazorpayCheckout";
import RefundPolicyNote from "../../components/RefundPolicyNote";
import TimeSlotPicker, { slotHour } from "../../components/TimeSlotPicker";
import { useDispatch, useSelector } from "react-redux";
import { addBooking } from "../../redux/bookingSlice";
import { addAddress, setAddresses, updateAddress } from "../../redux/addressSlice";
import { addUserAddress, getUserAddresses, updateUserAddress } from "../../service/addressApi";
import {
    createServiceRazorpayOrder,
    getBookingSlots,
    submitServiceBooking,
    verifyServiceRazorpayPayment,
} from "../../service/serviceEnrollmentApi";
import { getServicePackages } from "../../service/serviceApi";
import { checkCoupon, COUPON_TARGET } from "../../service/couponApi";
import { useTheme } from "../../contexts/ThemeContext";
import { isValidIndianMobile, mobileDigits } from "../../utils/mobile";

const BRAND_GOLD = "#eab308";
const BRAND_GOLD_SOFT = "#FEF9C3";
// Used only when the server list cannot be loaded
const FALLBACK_SLOTS = ["07:00 AM", "09:30 AM", "04:30 PM"];
const BYPASS_RAZORPAY_MODAL = true;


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
    const [selectedTimeSlot, setSelectedTimeSlot] = useState(null);
    const [allSlots, setAllSlots] = useState(FALLBACK_SLOTS);

    useEffect(() => {
        getBookingSlots()
            .then((list) => list.length > 0 && setAllSlots(list))
            .catch(() => {});
    }, []);
    const [calendarVisible, setCalendarVisible] = useState(false);

    // Map Picker & Address Form Modal State
    const [mapPickerVisible, setMapPickerVisible] = useState(false);
    const [addressFormModalVisible, setAddressFormModalVisible] = useState(false);
    const [savingAddress, setSavingAddress] = useState(false);
    // Set while the map is open only to add a location to this saved address
    const [pinAddress, setPinAddress] = useState(null);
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

    // Filled in for the customer below, and theirs to change: never swapped for another number without telling them
    const resolvedMobile = mobile.trim();

    useEffect(() => {
        if (!fullName.trim()) {
            const n = user?.name || activeAddressObj?.fullName || "";
            if (n) setFullName(n);
        }
        if (!isValidIndianMobile(mobile)) {
            const m = [user?.mobile, activeAddressObj?.mobile].find(isValidIndianMobile);
            if (m) setMobile(String(m).trim());
        }
        if (!email.trim() && user?.email) setEmail(user.email);

    }, [user?.name, user?.mobile, user?.email, activeAddressObj?.id]);

    const isValidEmail = (val) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(val || "").trim());

    const [isSubmitting, setIsSubmitting] = useState(false);

    const hasMapPin = activeAddressObj?.latitude != null && activeAddressObj?.longitude != null;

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

    const handleAddMapLocation = () => {
        if (!activeAddressObj) {
            handleChangeAddressPress();
            return;
        }
        setPinAddress(activeAddressObj);
        setMapPickerVisible(true);
    };

    /** Keeps the saved address as it is and only adds the point picked on the map. */
    const saveMapLocation = async (address, { latitude, longitude }) => {
        if (latitude == null || longitude == null) return;
        setSavingAddress(true);
        try {
            if (user?.id) {
                const isDefault = Boolean(address.isDefault ?? address.default);
                const res = await updateUserAddress(user.id, address.id, {
                    addressType: address.addressType || "HOME",
                    fullName: address.fullName,
                    mobile: address.mobile,
                    address: address.address,
                    city: address.city,
                    state: address.state,
                    postalCode: address.postalCode,
                    country: address.country || "India",
                    landmark: address.landmark || "",
                    isDefault,
                    default: isDefault,
                    latitude,
                    longitude,
                });
                if (!res?.success) {
                    Alert.alert("Error", readable(res?.message, "Could not save the map location."));
                    return;
                }
            }
            dispatch(updateAddress({ id: address.id, latitude, longitude }));
        } catch (err) {
            Alert.alert("Error", errorText(err, "Could not save the map location."));
        } finally {
            setSavingAddress(false);
        }
    };

    const handleChangeAddressPress = () => {
        setPinAddress(null);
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
        if (pinAddress) {
            setPinAddress(null);
            saveMapLocation(pinAddress, addressData);
            return;
        }
        setAddressForm((prev) => ({
            ...prev,
            streetName: addressData?.address || "",
            pincode: addressData?.postalCode || prev.pincode || "",
            city: addressData?.city || prev.city || "",
            state: addressData?.state || prev.state || "",
            latitude: addressData?.latitude ?? null,
            longitude: addressData?.longitude ?? null,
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
            latitude: addressForm.latitude ?? null,
            longitude: addressForm.longitude ?? null,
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
            Alert.alert("Error", errorText(err, "Failed to save address."));
        } finally {
            setSavingAddress(false);
        }
    };

    const dateCards = useMemo(() => getUpcomingDays(dateWindowStart, 3), [dateWindowStart]);
    const monthLabel = selectedDate.toLocaleDateString("en-US", { month: "short" });

    // Today: only the times that are still ahead
    const now = new Date();
    const timeSlots = selectedDate.toDateString() === now.toDateString()
        ? allSlots.filter((s) => slotHour(s) > now.getHours() + now.getMinutes() / 60)
        : allSlots;

    // Coupon: lowers the service fare; GST is worked out on the lower fare (the server does the same)
    const [couponInput, setCouponInput] = useState("");
    const [serviceCoupon, setServiceCoupon] = useState(null);
    const [couponBusy, setCouponBusy] = useState(false);
    const [couponError, setCouponError] = useState("");
    const baseFare = Number(activePackage?.price || 0);
    useEffect(() => {
        // A coupon was checked against one package's price
        setServiceCoupon(null);
        setCouponError("");
    }, [activePackage?.id]);

    const applyServiceCoupon = async () => {
        const code = couponInput.trim();
        if (!code) {
            setCouponError("Please enter a coupon code");
            return;
        }
        if (!activePackage) {
            setCouponError("Please select a package first");
            return;
        }
        setCouponBusy(true);
        setCouponError("");
        try {
            setServiceCoupon(await checkCoupon(code, COUPON_TARGET.SERVICE, baseFare));
        } catch (error) {
            setServiceCoupon(null);
            setCouponError(errorText(error, "Invalid or expired coupon code"));
        } finally {
            setCouponBusy(false);
        }
    };

    const removeServiceCoupon = () => {
        setServiceCoupon(null);
        setCouponInput("");
        setCouponError("");
    };

    // Bill Calculation (Service Fare - coupon + 18% GST)
    const couponDiscount = serviceCoupon ? Math.min(baseFare, Number(serviceCoupon.discountAmount) || 0) : 0;
    const serviceFare = baseFare - couponDiscount;
    const gstAmount = Math.round(serviceFare * 0.18);
    const totalPayable = serviceFare + gstAmount;

    const isSameDay = (a, b) =>
        a.getFullYear() === b.getFullYear() &&
        a.getMonth() === b.getMonth() &&
        a.getDate() === b.getDate();

    // Step 1: Create Razorpay Order & Open <RazorpayCheckout /> Modal
    const handleConfirmAndPay = async () => {
        if (!activePackage) {
            Alert.alert("Select Package", "Please select a service package.");
            return;
        }
        if (!activeAddressText.trim()) {
            Alert.alert("Select Address", "Please pick your service location on the map.", [
                {
                    text: "Pick on Map",
                    onPress: trackAction("service_booking_pick_address_on_map", handleChangeAddressPress),
                },
            ]);
            return;
        }
        // Without it the job cannot be matched to pilots by distance
        if (!hasMapPin) {
            Alert.alert("Map location needed", "Please mark this address on the map, so a nearby pilot can find you.", [
                { text: "Cancel", style: "cancel" },
                {
                    text: "Pick on Map",
                    onPress: trackAction("service_booking_add_map_location", handleAddMapLocation),
                },
            ]);
            return;
        }
        if (!fullName.trim()) {
            Alert.alert("Name required", "Please enter your full name in Contact details.");
            return;
        }
        if (!isValidIndianMobile(resolvedMobile)) {
            Alert.alert("Mobile required", "Please enter a valid 10-digit mobile number under Contact number.");
            return;
        }
        if (!isValidEmail(email)) {
            Alert.alert("Email required", "Please enter a valid email in Contact details. We send your booking receipt here.");
            return;
        }
        if (!timeSlots.includes(selectedTimeSlot)) {
            Alert.alert("Select time", "Please select the time that suits you.");
            return;
        }

        setIsSubmitting(true);
        try {
            const orderRes = await createServiceRazorpayOrder(activePackage.id, serviceCoupon?.code || null);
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
                errorText(error, "Failed to initiate payment. Please try again.")
            );
        }
    };


    // Step 2: Verify Payment, Submit Service Enrollment & Navigate to Separate OTP Page
    const handlePaymentSuccess = async (paymentData) => {
        setRazorpayVisible(false);
        setIsSubmitting(true);

        const formattedDate = selectedDate.toLocaleDateString("en-IN", {
            day: "numeric",
            month: "long",
            year: "numeric",
        });
        const singleLineAddress = activeAddressText.replace(/\n+/g, ", ").trim();

        try {
            const verifyRes = await verifyServiceRazorpayPayment({
                razorpayOrderId: paymentData.razorpay_order_id,
                razorpayPaymentId: paymentData.razorpay_payment_id,
                razorpaySignature: paymentData.razorpay_signature,
            });

            if (!verifyRes?.success) {
                setIsSubmitting(false);
                Alert.alert("Payment Verification Failed", paidErrorText(null, paymentData?.razorpay_payment_id));
                return;
            }

            const res = await submitServiceBooking({
                fullName: fullName.trim(),
                serviceId: serviceDetail?.backendId || serviceDetail?.id,
                serviceName: serviceDetail.service_name,
                packageId: activePackage.id,
                email: email.trim(),
                mobileNumber: resolvedMobile,
                bookingDate: formattedDate,
                slotTime: selectedTimeSlot,
                address: singleLineAddress,
                siteLat: hasMapPin ? activeAddressObj.latitude : null,
                siteLng: hasMapPin ? activeAddressObj.longitude : null,
                additionalNotes: notes.trim() || "N/A",
                paymentReference: paymentData.razorpay_payment_id,
            });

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
                Alert.alert("Booking Failed", readable(res?.message, paidErrorText(null, paymentData?.razorpay_payment_id)));
            }
        } catch (error) {
            setIsSubmitting(false);
            Alert.alert(
                "Error",
                paidErrorText(error, paymentData?.razorpay_payment_id)
            );
        }
    };

    const handlePaymentFailure = (data) => {
        setRazorpayVisible(false);
        Alert.alert(
            "Payment Failed",
            readable(data?.error?.description, "Your payment could not be processed.")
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
                                {activeAddressObj && !hasMapPin && (
                                    <TouchableOpacity
                                        onPress={handleAddMapLocation}
                                        disabled={savingAddress}
                                        accessibilityRole="button"
                                        hitSlop={8}
                                    >
                                        <Text style={styles.noPinText}>
                                            {savingAddress
                                                ? "Saving map location..."
                                                : "Map location needed to book. Tap here to mark this address on the map."}
                                        </Text>
                                    </TouchableOpacity>
                                )}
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
                            Select time
                        </Text>
                        <TimeSlotPicker slots={timeSlots} value={selectedTimeSlot} onChange={setSelectedTimeSlot} />
                    </View>

                    <View style={styles.sectionBlock}>
                        <Text style={[styles.sectionHeading, { color: headingColor }]}>
                            Contact number
                        </Text>
                        <TextInput
                            style={[styles.modalInput, { color: headingColor, borderColor: borderCol, backgroundColor: cardBg }]}
                            value={mobile}
                            onChangeText={(t) => setMobile(mobileDigits(t))}
                            placeholder="10-digit mobile number"
                            placeholderTextColor="#94A3B8"
                            keyboardType="phone-pad"
                            maxLength={10}
                            accessibilityLabel="Contact number"
                        />
                        <Text style={{ color: "#64748B", fontSize: 12, marginTop: 4 }}>The pilot calls this number about your booking.</Text>
                    </View>

                    {/* Coupon */}
                    <View style={styles.sectionBlock}>
                        <Text style={[styles.sectionHeading, { color: headingColor }]}>
                            Coupon
                        </Text>
                        <View style={styles.couponRow}>
                            <TextInput
                                style={[styles.couponInput, { color: headingColor, borderColor: borderCol, backgroundColor: cardBg }]}
                                placeholder="Enter coupon code"
                                placeholderTextColor="#94A3B8"
                                autoCapitalize="characters"
                                autoCorrect={false}
                                value={couponInput}
                                onChangeText={(t) => { setCouponInput(t); setCouponError(""); }}
                                editable={!serviceCoupon && !couponBusy}
                                accessibilityLabel="Coupon code"
                            />
                            <TouchableOpacity
                                style={[styles.couponButton, couponBusy && { opacity: 0.6 }]}
                                onPress={serviceCoupon ? removeServiceCoupon : applyServiceCoupon}
                                disabled={couponBusy}
                                accessibilityRole="button"
                            >
                                {couponBusy
                                    ? <ActivityIndicator size="small" color="#FFFFFF" />
                                    : <Text style={styles.couponButtonText}>{serviceCoupon ? "Remove" : "Apply"}</Text>}
                            </TouchableOpacity>
                        </View>
                        {!!couponError && <Text style={styles.couponError}>{couponError}</Text>}
                        {!!serviceCoupon && (
                            <Text style={styles.couponOk}>
                                {serviceCoupon.code} applied — you save {formatINR(couponDiscount)}
                            </Text>
                        )}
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
                                    {formatINR(baseFare)}
                                </Text>
                            </View>

                            {couponDiscount > 0 && (
                                <View style={[styles.billRow, { marginTop: 12 }]}>
                                    <Text style={[styles.billLabel, { color: "#059669" }]}>
                                        Coupon ({serviceCoupon.code})
                                    </Text>
                                    <Text style={[styles.billValue, { color: "#059669" }]}>
                                        -{formatINR(couponDiscount)}
                                    </Text>
                                </View>
                            )}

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
                        disabled={isSubmitting || savingAddress || !activePackage}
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
                    <RefundPolicyNote style={styles.refundNote} />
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
                    pinOnly={!!pinAddress}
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
                onCancel={trackAction("service_booking_payment_cancel", handlePaymentCancel)}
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
    noPinText: { fontSize: 12.5, lineHeight: 18, color: "#A16207", marginTop: 6 },
    billRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
    couponRow: { flexDirection: "row", gap: 8 },
    couponInput: { flex: 1, borderWidth: 1, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 11, fontSize: 14.5, letterSpacing: 1 },
    couponButton: { backgroundColor: "#eab308", borderRadius: 12, paddingHorizontal: 18, justifyContent: "center", alignItems: "center", minWidth: 88 },
    couponButtonText: { color: "#FFFFFF", fontWeight: "800", fontSize: 14 },
    couponError: { color: "#DC2626", fontSize: 12.5, marginTop: 6 },
    couponOk: { color: "#059669", fontSize: 13, fontWeight: "700", marginTop: 6 },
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
    refundNote: { marginTop: 4 },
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