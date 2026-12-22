import { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, Alert, FlatList, RefreshControl, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import {
    TrackedTouchableOpacity as TouchableOpacity,
    trackAction,
} from "../../components/TrackedTouchable";
import { errorText } from "../../utils/errorText";
import { getMyJobApplicationsApi, startJobTestApi } from "../../service/jobs";
import Toast from "../../components/Toast";

const COLORS = {
    primary: "#eab308",
    primaryDark: "#b45309",
    green: "#047857",
    greenLight: "#ecfdf5",
    red: "#b91c1c",
    redLight: "#fef2f2",
    amberLight: "#fffbeb",
    grey: "#9ca3af",
    greyLight: "#f3f4f6",
    dark: "#111827",
    muted: "#6b7280",
    border: "#e5e7eb",
    bg: "#f8fafc",
};

const STEPS = [
    { field: "onlineInterview", title: "Online interview", hint: "Our team will contact you to fix a time." },
    { field: "test", title: "Test", hint: "Take the test here in the app." },
    { field: "inPerson", title: "In-person interview", hint: "Meet our team at the office." },
];

const formatDate = (value) => {
    if (!value) return "";
    const date = new Date(value);
    return Number.isNaN(date.getTime())
        ? ""
        : date.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
};

/** What the candidate sees under one step. */
const stepNote = (app, index, result, open) => {
    if (result === "PASSED") return "Cleared";
    if (result === "FAILED") return "Not selected this time";
    if (!open) return "Opens after the previous step";
    if (index === 1) {
        if (app.testStatus === "SUBMITTED") return "Test submitted. Waiting for the result.";
        if (!app.testAvailable) return "The test will be shared with you soon.";
        if (app.testStatus === "IN_PROGRESS") return "You started the test. Continue before time runs out.";
        return "Your test is ready.";
    }
    return STEPS[index].hint;
};

function StepTracker({ app, onStartTest, starting }) {
    const results = STEPS.map((s) => app[s.field] || "PENDING");
    return (
        <View style={styles.steps}>
            {STEPS.map((step, index) => {
                const result = results[index];
                const open = results.slice(0, index).every((r) => r === "PASSED");
                const isLast = index === STEPS.length - 1;
                const tone =
                    result === "PASSED"
                        ? { dot: COLORS.green, bg: COLORS.greenLight, icon: "checkmark" }
                        : result === "FAILED"
                            ? { dot: COLORS.red, bg: COLORS.redLight, icon: "close" }
                            : open
                                ? { dot: COLORS.primary, bg: COLORS.amberLight, icon: null }
                                : { dot: COLORS.grey, bg: COLORS.greyLight, icon: "lock-closed" };
                const canTakeTest =
                    index === 1 && open && result === "PENDING" && app.testAvailable && app.testStatus !== "SUBMITTED";
                return (
                    <View key={step.field} style={styles.stepRow}>
                        <View style={styles.stepRail}>
                            <View style={[styles.stepDot, { backgroundColor: tone.dot }]}>
                                {tone.icon ? (
                                    <Ionicons name={tone.icon} size={tone.icon === "lock-closed" ? 11 : 14} color="#fff" />
                                ) : (
                                    <Text style={styles.stepNumber}>{index + 1}</Text>
                                )}
                            </View>
                            {!isLast && (
                                <View
                                    style={[
                                        styles.stepLine,
                                        { backgroundColor: result === "PASSED" ? COLORS.green : COLORS.border },
                                    ]}
                                />
                            )}
                        </View>
                        <View style={[styles.stepBody, { backgroundColor: tone.bg }, isLast && { marginBottom: 0 }]}>
                            <Text style={styles.stepTitle}>
                                Step {index + 1}: {step.title}
                            </Text>
                            <Text style={styles.stepNote}>{stepNote(app, index, result, open)}</Text>
                            {canTakeTest && (
                                <TouchableOpacity
                                    style={[styles.testButton, starting && { opacity: 0.6 }]}
                                    disabled={starting}
                                    onPress={trackAction("job_test_start", () => onStartTest(app))}
                                    accessibilityRole="button"
                                >
                                    {starting ? (
                                        <ActivityIndicator color="#fff" size="small" />
                                    ) : (
                                        <>
                                            <Ionicons name="create-outline" size={16} color="#fff" />
                                            <Text style={styles.testButtonText}>
                                                {app.testStatus === "IN_PROGRESS" ? "Continue test" : "Start test"}
                                            </Text>
                                        </>
                                    )}
                                </TouchableOpacity>
                            )}
                        </View>
                    </View>
                );
            })}
        </View>
    );
}

const headline = (app) => {
    if (app.currentStep === 4 || app.status === "HIRED") return { text: "Selected 🎉", color: COLORS.green };
    if (app.currentStep === 0 || app.status === "REJECTED") return { text: "Not selected", color: COLORS.red };
    return { text: `Step ${app.currentStep || 1} of 3`, color: COLORS.primaryDark };
};

export default function MyJobApplicationsScreen({ navigation, route }) {
    const [apps, setApps] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [startingId, setStartingId] = useState(null);

    const load = useCallback(async () => {
        try {
            const list = await getMyJobApplicationsApi();
            setApps(Array.isArray(list) ? list : []);
        } catch (e) {
            Toast.alert("Could not load", errorText(e, "Please try again"));
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    // reload every time the screen opens (after a test, the admin may also have decided a step)
    useFocusEffect(
        useCallback(() => {
            load();
        }, [load])
    );

    const message = route?.params?.message;
    useEffect(() => {
        if (message) {
            Toast.alert("Test submitted", message);
            navigation.setParams({ message: undefined });
        }
    }, [message, navigation]);

    const startTest = (app) => {
        const begin = async () => {
            setStartingId(app.id);
            try {
                const attempt = await startJobTestApi(app.id);
                navigation.navigate("TestExam", {
                    attempt,
                    test: { title: `${app.jobTitle} test` },
                    jobApplicationId: app.id,
                });
            } catch (e) {
                Toast.alert("Could not start the test", errorText(e, "Please try again"));
                load();
            } finally {
                setStartingId(null);
            }
        };
        if (app.testStatus === "IN_PROGRESS") {
            begin();
            return;
        }
        Alert.alert(
            "Start the test?",
            "The timer starts as soon as you begin and you get one try. Find a quiet place with good internet.",
            [
                { text: "Not now", style: "cancel" },
                { text: "Start", onPress: begin },
            ]
        );
    };

    return (
        <SafeAreaView style={styles.container} edges={["top"]}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} hitSlop={10} accessibilityRole="button">
                    <Ionicons name="arrow-back" size={22} color={COLORS.dark} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>My Applications</Text>
                <View style={{ width: 22 }} />
            </View>

            {loading ? (
                <View style={styles.centered}>
                    <ActivityIndicator color={COLORS.primary} />
                </View>
            ) : (
                <FlatList
                    data={apps}
                    keyExtractor={(item) => String(item.id)}
                    contentContainerStyle={apps.length === 0 ? styles.emptyWrap : styles.list}
                    refreshControl={
                        <RefreshControl
                            refreshing={refreshing}
                            onRefresh={() => {
                                setRefreshing(true);
                                load();
                            }}
                            colors={[COLORS.primary]}
                        />
                    }
                    ListEmptyComponent={
                        <View style={styles.centered}>
                            <Ionicons name="briefcase-outline" size={44} color={COLORS.grey} />
                            <Text style={styles.emptyTitle}>No applications yet</Text>
                            <Text style={styles.emptyText}>Apply for a job and follow each step here.</Text>
                        </View>
                    }
                    renderItem={({ item }) => {
                        const head = headline(item);
                        return (
                            <View style={styles.card}>
                                <View style={styles.cardTop}>
                                    <View style={{ flex: 1 }}>
                                        <Text style={styles.jobTitle} numberOfLines={2}>
                                            {item.jobTitle}
                                        </Text>
                                        <Text style={styles.applied}>Applied {formatDate(item.appliedAt)}</Text>
                                    </View>
                                    <View style={[styles.badge, { borderColor: head.color }]}>
                                        <Text style={[styles.badgeText, { color: head.color }]}>{head.text}</Text>
                                    </View>
                                </View>
                                <StepTracker app={item} onStartTest={startTest} starting={startingId === item.id} />
                            </View>
                        );
                    }}
                />
            )}
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: COLORS.bg },
    header: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: 16,
        paddingVertical: 14,
        backgroundColor: "#fff",
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border,
    },
    headerTitle: { fontSize: 17, fontWeight: "700", color: COLORS.dark },
    centered: { flex: 1, alignItems: "center", justifyContent: "center", padding: 24 },
    list: { padding: 16, gap: 14 },
    emptyWrap: { flexGrow: 1 },
    emptyTitle: { marginTop: 12, fontSize: 16, fontWeight: "700", color: COLORS.dark },
    emptyText: { marginTop: 4, fontSize: 13, color: COLORS.muted, textAlign: "center" },
    card: {
        backgroundColor: "#fff",
        borderRadius: 16,
        padding: 16,
        borderWidth: 1,
        borderColor: COLORS.border,
    },
    cardTop: { flexDirection: "row", alignItems: "flex-start", gap: 10, marginBottom: 14 },
    jobTitle: { fontSize: 16, fontWeight: "700", color: COLORS.dark },
    applied: { marginTop: 2, fontSize: 12, color: COLORS.muted },
    badge: { borderWidth: 1, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 },
    badgeText: { fontSize: 12, fontWeight: "700" },
    steps: {},
    stepRow: { flexDirection: "row" },
    stepRail: { width: 30, alignItems: "center" },
    stepDot: { width: 24, height: 24, borderRadius: 12, alignItems: "center", justifyContent: "center" },
    stepNumber: { color: "#fff", fontSize: 12, fontWeight: "700" },
    stepLine: { width: 2, flex: 1, marginVertical: 2 },
    stepBody: { flex: 1, borderRadius: 12, padding: 12, marginBottom: 10, marginLeft: 6 },
    stepTitle: { fontSize: 14, fontWeight: "700", color: COLORS.dark },
    stepNote: { marginTop: 2, fontSize: 12.5, color: COLORS.muted, lineHeight: 18 },
    testButton: {
        marginTop: 10,
        alignSelf: "flex-start",
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
        backgroundColor: COLORS.primaryDark,
        borderRadius: 10,
        paddingHorizontal: 14,
        paddingVertical: 9,
        minHeight: 38,
    },
    testButtonText: { color: "#fff", fontWeight: "700", fontSize: 14 },
});
