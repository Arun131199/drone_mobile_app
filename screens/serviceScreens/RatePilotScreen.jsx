import { errorText } from "../../utils/errorText";
import { useEffect, useState } from "react";
import {
    ActivityIndicator, Alert, Image, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import {
    TrackedTouchableOpacity as TouchableOpacity,
    trackAction,
} from "../../components/TrackedTouchable";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { getBookingReview, submitBookingReview } from "../../service/serviceEnrollmentApi";
import { useTheme } from "../../contexts/ThemeContext";

const BRAND_GOLD = "#eab308";
const LABELS = ["", "Terrible", "Bad", "Okay", "Good", "Excellent"];

/**
 * Job mudinja apram customer, pilot ku review podra screen.
 * navigation.navigate("RatePilot", { bookingId: booking.id })
 */
export default function RatePilotScreen({ route, navigation }) {
    const { bookingId } = route.params || {};
    const { isDark, colors } = useTheme();
    const insets = useSafeAreaInsets();

    const [form, setForm] = useState(null);
    const [rating, setRating] = useState(0);
    const [tags, setTags] = useState([]);
    const [comment, setComment] = useState("");
    const [busy, setBusy] = useState(false);

    const text = isDark ? colors.text : "#0F172A";
    const muted = isDark ? colors.textSecondary : "#64748B";
    const cardBg = isDark ? colors.card : "#FFFFFF";
    const border = isDark ? colors.border : "#E2E8F0";

    useEffect(() => {
        getBookingReview(bookingId)
            .then(setForm)
            .catch((e) => {
                Alert.alert("Could not load", errorText(e, "Please try again"));
                navigation.goBack();
            });
    }, [bookingId, navigation]);

    // 4-5 star ku vera options, 1-3 star ku vera: group maarina select panna options clear
    const pickRating = (n) => {
        if ((n >= 4) !== (rating >= 4)) setTags([]);
        setRating(n);
    };

    const toggleTag = (t) => setTags((prev) => (prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]));

    const done = () => navigation.navigate("MyBookings");

    const submit = async () => {
        if (!rating) return Alert.alert("Select a star rating");
        setBusy(true);
        try {
            await submitBookingReview(bookingId, { rating, tags, comment });
            Alert.alert("Thank you!", "Your review helps other customers pick the right pilot.", [
                {
                    text: "OK",
                    onPress: trackAction("pilot_review_success_dismiss", done),
                },
            ]);
        } catch (e) {
            Alert.alert("Could not submit", errorText(e, "Please try again"));
        } finally {
            setBusy(false);
        }
    };

    if (!form) {
        return (
            <View style={[styles.center, { backgroundColor: isDark ? colors.background : "#F8FAFC" }]}>
                <ActivityIndicator color={BRAND_GOLD} />
            </View>
        );
    }

    const options = rating >= 4 ? form.positiveTags : form.improveTags;
    const pilotName = form.otherPartyName || "your pilot";
    const initials = pilotName
        .split(/\s+/)
        .slice(0, 2)
        .map((p) => p[0]?.toUpperCase() || "")
        .join("");

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: isDark ? colors.background : "#F8FAFC" }]}>
            <View style={[styles.header, { backgroundColor: cardBg, borderBottomColor: border }]}>
                <TouchableOpacity onPress={done} style={styles.iconBtn} hitSlop={10}>
                    <Ionicons name="close" size={22} color={text} />
                </TouchableOpacity>
                <Text style={[styles.headerTitle, { color: text }]}>Rate your service</Text>
                <View style={{ width: 36 }} />
            </View>

            <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
                <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
                    {/* Pilot */}
                    <View style={styles.pilotBlock}>
                        {form.otherPartyPhoto ? (
                            <Image source={{ uri: form.otherPartyPhoto }} style={styles.avatar} />
                        ) : (
                            <View style={[styles.avatar, styles.avatarFallback]}>
                                <Text style={styles.avatarText}>{initials}</Text>
                            </View>
                        )}
                        <Text style={[styles.pilotName, { color: text }]}>{pilotName}</Text>
                        <Text style={[styles.meta, { color: muted }]}>
                            {form.serviceName} • #{form.bookingCode}
                        </Text>
                    </View>

                    {/* Already reviewed */}
                    {form.myReview ? (
                        <View style={[styles.card, { backgroundColor: cardBg, borderColor: border }]}>
                            <Text style={[styles.question, { color: text }]}>Your review</Text>
                            <Stars value={form.myReview.rating} />
                            <View style={styles.chips}>
                                {form.myReview.tags.map((t) => (
                                    <View key={t} style={[styles.chip, styles.chipOn]}>
                                        <Text style={[styles.chipText, styles.chipTextOn]}>{t}</Text>
                                    </View>
                                ))}
                            </View>
                            {form.myReview.comment ? (
                                <Text style={[styles.comment, { color: text }]}>“{form.myReview.comment}”</Text>
                            ) : null}
                        </View>
                    ) : !form.canReview ? (
                        <View style={[styles.card, { backgroundColor: cardBg, borderColor: border }]}>
                            <Text style={{ color: muted }}>You can rate the pilot once the service is completed.</Text>
                        </View>
                    ) : (
                        <>
                            <View style={[styles.card, { backgroundColor: cardBg, borderColor: border }]}>
                                <Text style={[styles.question, { color: text, textAlign: "center" }]}>
                                    How was your {form.serviceName}?
                                </Text>
                                <Stars value={rating} onChange={pickRating} />
                                <Text style={[styles.ratingLabel, { color: rating ? BRAND_GOLD : muted }]}>
                                    {rating ? LABELS[rating] : "Tap a star to rate"}
                                </Text>
                            </View>

                            {/* Star potta apram thaan options varum */}
                            {rating > 0 && (
                                <View style={[styles.card, { backgroundColor: cardBg, borderColor: border }]}>
                                    <Text style={[styles.question, { color: text }]}>
                                        {rating >= 4 ? "What did you like?" : "What could be better?"}
                                    </Text>
                                    <View style={styles.chips}>
                                        {options.map((t) => {
                                            const on = tags.includes(t);
                                            return (
                                                <TouchableOpacity
                                                    key={t}
                                                    onPress={() => toggleTag(t)}
                                                    activeOpacity={0.8}
                                                    style={[styles.chip, { borderColor: border }, on && styles.chipOn]}
                                                >
                                                    {on && <Ionicons name="checkmark" size={14} color="#854D0E" />}
                                                    <Text style={[styles.chipText, { color: text }, on && styles.chipTextOn]}>
                                                        {t}
                                                    </Text>
                                                </TouchableOpacity>
                                            );
                                        })}
                                    </View>

                                    <Text style={[styles.question, { color: text, marginTop: 18 }]}>
                                        Write a review (optional)
                                    </Text>
                                    <TextInput
                                        value={comment}
                                        onChangeText={setComment}
                                        placeholder={
                                            rating >= 4
                                                ? "Tell others what you liked about the service"
                                                : "Tell us what went wrong so we can fix it"
                                        }
                                        placeholderTextColor={muted}
                                        multiline
                                        maxLength={500}
                                        style={[styles.input, { borderColor: border, color: text }]}
                                    />
                                    <Text style={[styles.counter, { color: muted }]}>{comment.length}/500</Text>
                                </View>
                            )}
                        </>
                    )}
                    <View style={{ height: 120 }} />
                </ScrollView>
            </KeyboardAvoidingView>

            <View
                style={[
                    styles.bottomBar,
                    { backgroundColor: cardBg, borderTopColor: border, paddingBottom: Math.max(insets.bottom, 14) },
                ]}
            >
                {form.myReview || !form.canReview ? (
                    <TouchableOpacity style={styles.primaryBtn} onPress={done} activeOpacity={0.85}>
                        <Text style={styles.primaryText}>Back to My Bookings</Text>
                    </TouchableOpacity>
                ) : (
                    <TouchableOpacity
                        style={[styles.primaryBtn, (!rating || busy) && { opacity: 0.5 }]}
                        onPress={submit}
                        disabled={!rating || busy}
                        activeOpacity={0.85}
                    >
                        {busy ? <ActivityIndicator color="#fff" /> : <Text style={styles.primaryText}>Submit review</Text>}
                    </TouchableOpacity>
                )}
            </View>
        </SafeAreaView>
    );
}

function Stars({ value, onChange }) {
    return (
        <View style={styles.stars}>
            {[1, 2, 3, 4, 5].map((n) => (
                <TouchableOpacity key={n} onPress={() => onChange?.(n)} disabled={!onChange} hitSlop={6}>
                    <Ionicons name={n <= value ? "star" : "star-outline"} size={40} color={n <= value ? BRAND_GOLD : "#CBD5E1"} />
                </TouchableOpacity>
            ))}
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    center: { flex: 1, alignItems: "center", justifyContent: "center" },
    header: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: 16,
        paddingVertical: 14,
        borderBottomWidth: 1,
    },
    iconBtn: { width: 36, height: 36, alignItems: "center", justifyContent: "center" },
    headerTitle: { fontSize: 17, fontWeight: "700" },
    content: { padding: 18 },
    pilotBlock: { alignItems: "center", marginBottom: 18 },
    avatar: { width: 72, height: 72, borderRadius: 36, marginBottom: 10 },
    avatarFallback: { backgroundColor: "#FEF9C3", alignItems: "center", justifyContent: "center" },
    avatarText: { color: "#854D0E", fontSize: 24, fontWeight: "800" },
    pilotName: { fontSize: 18, fontWeight: "800" },
    meta: { fontSize: 13, marginTop: 2 },
    card: { borderRadius: 14, borderWidth: 1, padding: 16, marginBottom: 14 },
    question: { fontSize: 15.5, fontWeight: "700", marginBottom: 12 },
    stars: { flexDirection: "row", justifyContent: "center", gap: 10 },
    ratingLabel: { textAlign: "center", marginTop: 10, fontWeight: "700", fontSize: 14 },
    chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
    chip: {
        flexDirection: "row",
        alignItems: "center",
        gap: 4,
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 999,
        borderWidth: 1,
    },
    chipOn: { borderColor: BRAND_GOLD, backgroundColor: "#FEF9C3" },
    chipText: { fontSize: 13, fontWeight: "600" },
    chipTextOn: { color: "#854D0E" },
    input: { minHeight: 100, borderWidth: 1, borderRadius: 12, padding: 12, textAlignVertical: "top", fontSize: 14 },
    counter: { alignSelf: "flex-end", fontSize: 11, marginTop: 4 },
    comment: { marginTop: 12, fontStyle: "italic" },
    bottomBar: { position: "absolute", left: 0, right: 0, bottom: 0, paddingHorizontal: 18, paddingTop: 12, borderTopWidth: 1 },
    primaryBtn: { backgroundColor: BRAND_GOLD, height: 52, borderRadius: 12, alignItems: "center", justifyContent: "center" },
    primaryText: { color: "#fff", fontSize: 16, fontWeight: "700" },
});