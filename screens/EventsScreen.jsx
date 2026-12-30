import { useTabBarSpace } from "../navigation/FloatingTabBar";
import { useCallback, useEffect, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    FlatList,
    Image,
    Modal,
    RefreshControl,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useSelector } from "react-redux";
import { showLoginDialog } from "../components/AppDialog";
import { bookSpecialEvent, getMyEventBookings, getPublishedEvents } from "../service/eventsApi";
import { useTheme } from "../contexts/ThemeContext";

const BRAND_GOLD = "#eab308";
const BRAND_GOLD_SOFT = "#FEF9C3";
const isValidIndianMobile = (val) => /^[6-9]\d{9}$/.test(String(val || "").trim());

const CATEGORY_LABELS = {
    LIGHT_SHOW: "DRONE LIGHT SHOW",
    SWARM_DISPLAY: "SWARM DISPLAY",
    EXPO_DEMO: "EXPO / DEMO",
};

const BOOKING_STATUS = {
    REQUESTED: { label: "Requested", color: "#A16207", bg: "#FEF9C3" },
    CONFIRMED: { label: "Confirmed", color: "#15803D", bg: "#DCFCE7" },
    CANCELLED: { label: "Cancelled", color: "#B91C1C", bg: "#FEE2E2" },
};

/** Dashboard saves yyyy-MM-dd; older events may hold free text, shown as it is. */
const formatEventDate = (value) => {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(value || ""));
    if (!m) return value || "";
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    return `${Number(m[3])} ${months[Number(m[2]) - 1]} ${m[1]}`;
};

export default function EventsScreen({ navigation }) {
    const tabBarSpace = useTabBarSpace();
    const user = useSelector((state) => state.auth?.user);
    const isLoggedIn = useSelector((state) => state.auth?.isLoggedIn);
    const { isDark, colors } = useTheme();

    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [loadError, setLoadError] = useState("");
    const [myBookings, setMyBookings] = useState([]);

    const [selectedEvent, setSelectedEvent] = useState(null);
    const [venueInput, setVenueInput] = useState("");
    const [notesInput, setNotesInput] = useState("");
    const [mobileInput, setMobileInput] = useState(
        isValidIndianMobile(user?.mobile) ? user.mobile : ""
    );
    const [submitting, setSubmitting] = useState(false);

    const loadEvents = useCallback(async () => {
        try {
            const [list, mine] = await Promise.all([
                getPublishedEvents(),
                isLoggedIn ? getMyEventBookings().catch(() => []) : Promise.resolve([]),
            ]);
            setEvents(list);
            setMyBookings(mine);
            setLoadError("");
        } catch (err) {
            setLoadError(err?.response?.data?.message || err?.message || "Could not load events.");
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, [isLoggedIn]);

    useEffect(() => {
        loadEvents();
    }, [loadEvents]);

    const openBookingModal = (ev) => {
        if (!isLoggedIn) {
            showLoginDialog("Log in to book this event.", { returnTo: "Events" });
            return;
        }
        setSelectedEvent(ev);
        setVenueInput(ev?.venue || ev?.city || "");
        setNotesInput("");
    };

    const handleConfirmBooking = async () => {
        if (!selectedEvent) return;
        if (!isValidIndianMobile(mobileInput)) {
            Alert.alert("Invalid Mobile", "Please enter a valid 10-digit mobile number.");
            return;
        }
        if (!venueInput.trim()) {
            Alert.alert("Venue Required", "Please enter the event venue or city.");
            return;
        }

        setSubmitting(true);
        try {
            const booking = await bookSpecialEvent({
                eventId: selectedEvent.id,
                mobileNumber: mobileInput.trim(),
                venue: venueInput.trim(),
                notes: notesInput.trim() || null,
            });
            const title = selectedEvent.title;
            setSelectedEvent(null);
            loadEvents();
            Alert.alert(
                "Booking Requested",
                `${title}\nRef: ${booking?.bookingCode || "-"}\n\nOur team will call you to confirm.`
            );
        } catch (err) {
            Alert.alert("Booking Failed", err?.response?.data?.message || err?.message || "Could not submit booking.");
        } finally {
            setSubmitting(false);
        }
    };

    const headingColor = isDark ? colors.text : "#0F172A";
    const cardBg = isDark ? colors.card : "#FFFFFF";
    const borderCol = isDark ? colors.border : "#E2E8F0";

    const renderEventCard = ({ item }) => {
        const price = Number(item.startingPrice || 0);
        return (
            <View style={[styles.card, { backgroundColor: cardBg, borderColor: borderCol }]}>
                {item.bannerUrl ? (
                    <Image source={{ uri: item.bannerUrl }} style={styles.banner} resizeMode="cover" />
                ) : (
                    <View style={styles.bannerPlaceholder}>
                        <Ionicons name="sparkles" size={32} color="#854D0E" />
                        <Text style={styles.bannerPlaceholderText}>SPECIAL DRONE EVENT</Text>
                    </View>
                )}

                <View style={styles.cardBody}>
                    <View style={styles.rowBetween}>
                        <View style={styles.tagPill}>
                            <Text style={styles.tagText}>{CATEGORY_LABELS[item.category] || "SPECIAL EVENT"}</Text>
                        </View>
                        {price > 0 && (
                            <Text style={styles.priceText}>From ₹{price.toLocaleString("en-IN")}</Text>
                        )}
                    </View>

                    <Text style={[styles.title, { color: headingColor }]}>{item.title}</Text>
                    {item.subtitle ? <Text style={styles.subtitle}>{item.subtitle}</Text> : null}

                    <View style={styles.metaRow}>
                        <Ionicons name="calendar-outline" size={15} color="#64748B" />
                        <Text style={styles.metaText}>
                            {formatEventDate(item.eventDate)} • {item.slotTime}
                        </Text>
                    </View>

                    <View style={styles.metaRow}>
                        <Ionicons name="location-outline" size={15} color="#64748B" />
                        <Text style={styles.metaText} numberOfLines={1}>
                            {item.venue}
                            {item.city ? `, ${item.city}` : ""}
                        </Text>
                    </View>

                    <TouchableOpacity onPress={() => openBookingModal(item)} style={styles.bookBtn}>
                        <Text style={styles.bookBtnText}>Book Special Event</Text>
                        <Ionicons name="arrow-forward" size={17} color="#FFFFFF" />
                    </TouchableOpacity>
                </View>
            </View>
        );
    };

    return (
        <SafeAreaView edges={["top", "left", "right"]} style={[styles.container, { backgroundColor: isDark ? colors.background : "#F8FAFC" }]}>
            <View style={[styles.header, { backgroundColor: cardBg, borderBottomColor: borderCol }]}>
                <Text style={[styles.headerTitle, { color: headingColor }]}>Special Events</Text>
                <TouchableOpacity
                    onPress={() => {
                        setRefreshing(true);
                        loadEvents();
                    }}
                >
                    <Ionicons name="refresh" size={22} color={headingColor} />
                </TouchableOpacity>
            </View>

            {loading ? (
                <View style={styles.center}>
                    <ActivityIndicator size="large" color={BRAND_GOLD} />
                </View>
            ) : (
                <FlatList
                    data={events}
                    keyExtractor={(item) => String(item.id)}
                    renderItem={renderEventCard}
                    contentContainerStyle={[styles.listContent, { paddingBottom: 18 + tabBarSpace }]}
                    refreshControl={
                        <RefreshControl
                            refreshing={refreshing}
                            onRefresh={() => {
                                setRefreshing(true);
                                loadEvents();
                            }}
                            tintColor={BRAND_GOLD}
                        />
                    }
                    ListHeaderComponent={
                        myBookings.length > 0 ? (
                            <View style={[styles.myBox, { backgroundColor: cardBg, borderColor: borderCol }]}>
                                <Text style={[styles.myTitle, { color: headingColor }]}>My Event Bookings</Text>
                                {myBookings.map((bk) => {
                                    const st = BOOKING_STATUS[bk.status] || BOOKING_STATUS.REQUESTED;
                                    const ev = events.find((e) => e.id === bk.eventId);
                                    return (
                                        <View key={bk.id} style={styles.myRow}>
                                            <View style={{ flex: 1 }}>
                                                <Text style={[styles.myEvent, { color: headingColor }]} numberOfLines={1}>
                                                    {ev?.title || bk.venue || "Special event"}
                                                </Text>
                                                <Text style={styles.metaText}>
                                                    {bk.bookingCode} • {formatEventDate(bk.eventDate)}
                                                </Text>
                                            </View>
                                            <View style={[styles.statusPill, { backgroundColor: st.bg }]}>
                                                <Text style={[styles.statusText, { color: st.color }]}>{st.label}</Text>
                                            </View>
                                        </View>
                                    );
                                })}
                            </View>
                        ) : null
                    }
                    ListEmptyComponent={
                        <View style={styles.center}>
                            <Ionicons name={loadError ? "cloud-offline-outline" : "sparkles-outline"} size={48} color="#94A3B8" />
                            <Text style={styles.emptyText}>{loadError || "No special drone events right now."}</Text>
                            {loadError ? (
                                <TouchableOpacity onPress={() => { setLoading(true); loadEvents(); }}>
                                    <Text style={styles.retryText}>Try again</Text>
                                </TouchableOpacity>
                            ) : null}
                        </View>
                    }
                />
            )}

            <Modal visible={Boolean(selectedEvent)} transparent animationType="slide">
                <View style={styles.modalBackdrop}>
                    <View style={[styles.modalCard, { backgroundColor: cardBg }]}>
                        <View style={styles.rowBetween}>
                            <Text style={[styles.modalTitle, { color: headingColor }]}>
                                Book Special Event
                            </Text>
                            <TouchableOpacity onPress={() => setSelectedEvent(null)}>
                                <Ionicons name="close" size={22} color="#64748B" />
                            </TouchableOpacity>
                        </View>

                        <Text style={styles.modalEventName}>{selectedEvent?.title}</Text>

                        <Text style={styles.inputLabel}>Mobile Number (10 digits)</Text>
                        <TextInput
                            value={mobileInput}
                            onChangeText={(t) => setMobileInput(t.replace(/\D/g, "").slice(0, 10))}
                            keyboardType="phone-pad"
                            maxLength={10}
                            placeholder="9876543210"
                            placeholderTextColor="#94A3B8"
                            style={[styles.input, { color: headingColor, borderColor: borderCol }]}
                        />

                        <Text style={styles.inputLabel}>Event Venue / City</Text>
                        <TextInput
                            value={venueInput}
                            onChangeText={setVenueInput}
                            placeholder="Ground, stadium, or city"
                            placeholderTextColor="#94A3B8"
                            style={[styles.input, { color: headingColor, borderColor: borderCol }]}
                        />

                        <Text style={styles.inputLabel}>Notes (Optional)</Text>
                        <TextInput
                            value={notesInput}
                            onChangeText={setNotesInput}
                            placeholder="Drone show theme, timing, requirements"
                            placeholderTextColor="#94A3B8"
                            multiline
                            style={[styles.input, { minHeight: 64, color: headingColor, borderColor: borderCol }]}
                        />

                        <TouchableOpacity
                            disabled={submitting}
                            onPress={handleConfirmBooking}
                            style={[styles.bookBtn, submitting && { opacity: 0.7 }]}
                        >
                            {submitting ? (
                                <ActivityIndicator color="#FFFFFF" />
                            ) : (
                                <Text style={styles.bookBtnText}>Submit Booking</Text>
                            )}
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    header: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: 18,
        paddingVertical: 14,
        borderBottomWidth: 1,
    },
    headerTitle: { fontSize: 18, fontWeight: "800" },
    listContent: { padding: 18, gap: 16 },
    card: { borderRadius: 16, borderWidth: 1, overflow: "hidden" },
    banner: { width: "100%", height: 170 },
    bannerPlaceholder: {
        height: 140,
        backgroundColor: BRAND_GOLD_SOFT,
        alignItems: "center",
        justifyContent: "center",
        gap: 6,
    },
    bannerPlaceholderText: { fontSize: 12, fontWeight: "800", color: "#854D0E", letterSpacing: 1 },
    cardBody: { padding: 16, gap: 6 },
    rowBetween: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
    tagPill: { backgroundColor: BRAND_GOLD_SOFT, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
    tagText: { fontSize: 11, fontWeight: "800", color: "#854D0E" },
    priceText: { fontSize: 14, fontWeight: "800", color: "#A16207" },
    title: { fontSize: 18, fontWeight: "800", marginTop: 4 },
    subtitle: { fontSize: 13.5, color: "#64748B", lineHeight: 19 },
    metaRow: { flexDirection: "row", alignItems: "center", gap: 6, marginTop: 2 },
    metaText: { fontSize: 13, color: "#475569", flex: 1 },
    bookBtn: {
        marginTop: 10,
        backgroundColor: BRAND_GOLD,
        height: 48,
        borderRadius: 12,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
    },
    bookBtnText: { color: "#FFFFFF", fontSize: 15.5, fontWeight: "700" },
    center: { flex: 1, alignItems: "center", justifyContent: "center", padding: 32, gap: 10 },
    emptyText: { fontSize: 14, color: "#64748B", textAlign: "center" },
    retryText: { fontSize: 14, fontWeight: "700", color: "#A16207" },
    myBox: { borderWidth: 1, borderRadius: 16, padding: 14, gap: 10 },
    myTitle: { fontSize: 15, fontWeight: "800" },
    myRow: { flexDirection: "row", alignItems: "center", gap: 10 },
    myEvent: { fontSize: 14, fontWeight: "700" },
    statusPill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
    statusText: { fontSize: 11.5, fontWeight: "800" },
    modalBackdrop: { flex: 1, backgroundColor: "rgba(15,23,42,0.55)", justifyContent: "flex-end" },
    modalCard: { borderTopLeftRadius: 22, borderTopRightRadius: 22, padding: 20, gap: 12 },
    modalTitle: { fontSize: 18, fontWeight: "800" },
    modalEventName: { fontSize: 14.5, fontWeight: "700", color: "#A16207" },
    inputLabel: { fontSize: 13, fontWeight: "700", color: "#64748B", marginTop: 4 },
    input: { borderWidth: 1, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 11, fontSize: 15 },
});