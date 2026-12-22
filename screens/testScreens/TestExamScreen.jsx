import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
    ActivityIndicator, Alert, BackHandler, ScrollView, StatusBar, StyleSheet, Text, View } from "react-native";
import {
    TrackedTouchableOpacity as TouchableOpacity,
    trackAction,
} from "../../components/TrackedTouchable";
import { SafeAreaView } from "react-native-safe-area-context";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../../contexts/ThemeContext";
import { getErrorMessage, submitTestAttempt } from "../../service/mobileTestApi";
import { submitJobTestApi } from "../../service/jobs";

const OPTION_KEYS = ["A", "B", "C", "D"];

const formatTime = (totalSeconds) => {
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
};

export default function TestExamScreen({ navigation, route }) {
    // jobApplicationId is set when this is step 2 of a job application, not the paid app test
    const { attempt, test, jobApplicationId } = route.params;
    const isJobTest = jobApplicationId != null;
    const { isDark, colors } = useTheme();

    const questions = attempt.questions ?? [];
    const storageKey = isJobTest
        ? `jobTestAnswers:${jobApplicationId}`
        : `mobileTestAnswers:${attempt.attemptId}`;
    const expiresAtMs = useMemo(() => Date.parse(attempt.expiresAt), [attempt.expiresAt]);
    const offsetMs = attempt.serverOffsetMs ?? 0;

    const computeRemaining = useCallback(
        () => Math.max(0, Math.floor((expiresAtMs - (Date.now() + offsetMs)) / 1000)),
        [expiresAtMs, offsetMs]
    );

    const [answers, setAnswers] = useState({});
    const [currentIndex, setCurrentIndex] = useState(0);
    const [remaining, setRemaining] = useState(computeRemaining);
    const [submitting, setSubmitting] = useState(false);

    const answersRef = useRef({});
    const submittingRef = useRef(false);
    const autoSubmittedRef = useRef(false);
    const submitRef = useRef(() => { });

    // Restore saved answers (app was closed / crashed)
    useEffect(() => {
        let active = true;
        const restoreAnswers = async () => {
            try {
                const stored = await AsyncStorage.getItem(storageKey);
                if (stored && active) {
                    const parsed = JSON.parse(stored);
                    answersRef.current = { ...parsed, ...answersRef.current };
                    setAnswers(answersRef.current);
                }
            } catch (error) {
                console.error(error);
            }
        };
        restoreAnswers();
        return () => {
            active = false;
        };
    }, [storageKey]);

    const selectOption = (questionId, optionKey) => {
        const next = { ...answersRef.current, [questionId]: optionKey };
        answersRef.current = next;
        setAnswers(next);
        AsyncStorage.setItem(storageKey, JSON.stringify(next)).catch((error) => console.error(error));
    };

    const doSubmit = async () => {
        if (submittingRef.current) return;
        submittingRef.current = true;
        setSubmitting(true);

        try {
            const payload = questions
                .filter((question) => answersRef.current[question.id])
                .map((question) => ({
                    questionId: question.id,
                    selected: answersRef.current[question.id],
                }));

            if (isJobTest) {
                const done = await submitJobTestApi(jobApplicationId, payload);
                await AsyncStorage.removeItem(storageKey);
                navigation.replace("MyJobApplications", {
                    message: done?.message || "Test submitted. Our team will let you know the result.",
                });
                return;
            }
            const result = await submitTestAttempt(attempt.attemptId, payload);
            await AsyncStorage.removeItem(storageKey);
            navigation.replace("TestResult", { result, test });
        } catch (error) {
            console.error(error);
            submittingRef.current = false;
            setSubmitting(false);
            Alert.alert("Submit failed", getErrorMessage(error, "Unable to submit your answers."), [
                {
                    text: "Retry",
                    onPress: trackAction("test_submit_retry", () => submitRef.current()),
                },
            ]);
        }
    };
    submitRef.current = doSubmit;

    // Timer
    useEffect(() => {
        const interval = setInterval(() => {
            const left = computeRemaining();
            setRemaining(left);
            if (left <= 0 && !autoSubmittedRef.current) {
                autoSubmittedRef.current = true;
                submitRef.current();
            }
        }, 1000);
        return () => clearInterval(interval);
    }, [computeRemaining]);

    // Hardware back button
    useEffect(() => {
        const subscription = BackHandler.addEventListener("hardwareBackPress", () => {
            Alert.alert(
                "Leave the test?",
                "Your timer keeps running. You can come back and continue until time is up.",
                [
                    {
                        text: "Stay",
                        style: "cancel",
                        onPress: trackAction("test_exit_cancel"),
                    },
                    {
                        text: "Leave",
                        style: "destructive",
                        onPress: trackAction("test_exit_confirm", () =>
                            isJobTest
                                ? navigation.navigate("MyJobApplications")
                                : navigation.navigate("MainTabs", { screen: "Home" })
                        ),
                    },
                ]
            );
            return true;
        });
        return () => subscription.remove();
    }, [navigation, isJobTest]);

    const confirmSubmit = () => {
        const unanswered = questions.filter((question) => !answersRef.current[question.id]).length;
        Alert.alert(
            "Submit test?",
            unanswered > 0
                ? `${unanswered} question(s) are still unanswered.`
                : "You have answered all the questions.",
            [
                {
                    text: "Review",
                    style: "cancel",
                    onPress: trackAction("test_submit_review"),
                },
                {
                    text: "Submit",
                    onPress: trackAction("test_submit_confirm", () => submitRef.current()),
                },
            ]
        );
    };

    if (questions.length === 0) {
        return (
            <SafeAreaView style={[styles.container, styles.centered, { backgroundColor: colors.background }]}>
                <Text style={[styles.emptyText, { color: colors.text }]}>No questions found for this test.</Text>
                <TouchableOpacity
                    style={styles.primaryButton}
                    onPress={() => navigation.navigate("MainTabs", { screen: "Home" })}
                >
                    <Text style={styles.primaryButtonText}>Back to Home</Text>
                </TouchableOpacity>
            </SafeAreaView>
        );
    }

    const question = questions[currentIndex];
    const options = [question.optionA, question.optionB, question.optionC, question.optionD];
    const isLast = currentIndex === questions.length - 1;
    const answeredCount = questions.filter((q) => answers[q.id]).length;
    const progress = (answeredCount / questions.length) * 100;
    const lowTime = remaining <= 60;

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
            <StatusBar barStyle={isDark ? "light-content" : "dark-content"} backgroundColor={colors.background} />

            <View style={[styles.topBar, { borderBottomColor: colors.border }]}>
                <View style={styles.topLeft}>
                    <Text style={[styles.topTitle, { color: colors.text }]} numberOfLines={1}>
                        {test?.title || "Test"}
                    </Text>
                    <Text style={[styles.topSub, { color: colors.textSecondary }]}>
                        Question {currentIndex + 1} of {questions.length} · {answeredCount} answered
                    </Text>
                </View>
                <View style={[styles.timerPill, lowTime && styles.timerPillLow]}>
                    <Ionicons name="timer-outline" size={16} color={lowTime ? "#FFFFFF" : "#92400E"} />
                    <Text style={[styles.timerText, lowTime && styles.timerTextLow]}>{formatTime(remaining)}</Text>
                </View>
            </View>

            <View style={[styles.progressTrack, { backgroundColor: colors.border }]}>
                <View style={[styles.progressFill, { width: `${progress}%` }]} />
            </View>

            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={styles.paletteScroll}
                contentContainerStyle={styles.paletteContent}
            >
                {questions.map((item, index) => {
                    const isCurrent = index === currentIndex;
                    const isAnswered = Boolean(answers[item.id]);
                    return (
                        <TouchableOpacity
                            key={item.id}
                            onPress={() => setCurrentIndex(index)}
                            style={[
                                styles.paletteChip,
                                { borderColor: colors.border, backgroundColor: colors.card },
                                isAnswered && styles.paletteChipAnswered,
                                isCurrent && styles.paletteChipCurrent,
                            ]}
                        >
                            <Text
                                style={[
                                    styles.paletteText,
                                    { color: colors.text },
                                    isAnswered && styles.paletteTextAnswered,
                                ]}
                            >
                                {index + 1}
                            </Text>
                        </TouchableOpacity>
                    );
                })}
            </ScrollView>

            <ScrollView contentContainerStyle={styles.questionContent} showsVerticalScrollIndicator={false}>
                <Text style={[styles.questionText, { color: colors.text }]}>{question.question}</Text>

                {options.map((optionText, index) => {
                    const key = OPTION_KEYS[index];
                    const selected = answers[question.id] === key;
                    return (
                        <TouchableOpacity
                            key={key}
                            activeOpacity={0.8}
                            onPress={() => selectOption(question.id, key)}
                            style={[
                                styles.optionRow,
                                { backgroundColor: colors.card, borderColor: colors.border },
                                selected && styles.optionRowSelected,
                            ]}
                        >
                            <View style={[styles.optionBadge, selected && styles.optionBadgeSelected]}>
                                <Text style={[styles.optionBadgeText, selected && styles.optionBadgeTextSelected]}>{key}</Text>
                            </View>
                            <Text style={[styles.optionText, { color: colors.text }]}>{optionText}</Text>
                        </TouchableOpacity>
                    );
                })}
            </ScrollView>

            <View style={[styles.footer, { backgroundColor: colors.surface, borderTopColor: colors.border }]}>
                <TouchableOpacity
                    style={[styles.navButton, { borderColor: colors.border }, currentIndex === 0 && styles.buttonDisabled]}
                    disabled={currentIndex === 0 || submitting}
                    onPress={() => setCurrentIndex((index) => Math.max(0, index - 1))}
                >
                    <Ionicons name="chevron-back" size={20} color={colors.text} />
                    <Text style={[styles.navButtonText, { color: colors.text }]}>Prev</Text>
                </TouchableOpacity>

                {isLast ? (
                    <TouchableOpacity
                        style={[styles.primaryButton, styles.footerPrimary, submitting && styles.buttonDisabled]}
                        disabled={submitting}
                        onPress={confirmSubmit}
                    >
                        {submitting ? (
                            <ActivityIndicator color="#FFFFFF" />
                        ) : (
                            <Text style={styles.primaryButtonText}>Submit</Text>
                        )}
                    </TouchableOpacity>
                ) : (
                    <TouchableOpacity
                        style={[styles.primaryButton, styles.footerPrimary]}
                        disabled={submitting}
                        onPress={() => setCurrentIndex((index) => Math.min(questions.length - 1, index + 1))}
                    >
                        <Text style={styles.primaryButtonText}>Next</Text>
                        <Ionicons name="chevron-forward" size={20} color="#FFFFFF" />
                    </TouchableOpacity>
                )}
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    centered: { alignItems: "center", justifyContent: "center", gap: 16 },
    emptyText: { fontSize: 16, fontWeight: "600" },
    topBar: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderBottomWidth: 1,
    },
    topLeft: { flex: 1, marginRight: 12 },
    topTitle: { fontSize: 16, fontWeight: "700" },
    topSub: { fontSize: 12, marginTop: 2 },
    timerPill: {
        flexDirection: "row",
        alignItems: "center",
        gap: 5,
        paddingHorizontal: 12,
        paddingVertical: 7,
        borderRadius: 16,
        backgroundColor: "#FEF3C7",
    },
    timerPillLow: { backgroundColor: "#DC2626" },
    timerText: { fontSize: 15, fontWeight: "800", color: "#92400E" },
    timerTextLow: { color: "#FFFFFF" },
    progressTrack: { height: 4 },
    progressFill: { height: 4, backgroundColor: "#eab308" },
    paletteScroll: { flexGrow: 0 },
    paletteContent: { paddingHorizontal: 12, paddingVertical: 12, gap: 8 },
    paletteChip: {
        width: 36,
        height: 36,
        borderRadius: 18,
        borderWidth: 1,
        alignItems: "center",
        justifyContent: "center",
    },
    paletteChipAnswered: { backgroundColor: "#eab308", borderColor: "#eab308" },
    paletteChipCurrent: { borderWidth: 2, borderColor: "#B45309" },
    paletteText: { fontSize: 13, fontWeight: "700" },
    paletteTextAnswered: { color: "#FFFFFF" },
    questionContent: { padding: 16, paddingBottom: 28, gap: 12 },
    questionText: { fontSize: 18, fontWeight: "700", lineHeight: 26, marginBottom: 6 },
    optionRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        padding: 14,
        borderRadius: 14,
        borderWidth: 1.5,
    },
    optionRowSelected: { borderColor: "#eab308", backgroundColor: "rgba(234,179,8,0.12)" },
    optionBadge: {
        width: 32,
        height: 32,
        borderRadius: 16,
        borderWidth: 1.5,
        borderColor: "#9CA3AF",
        alignItems: "center",
        justifyContent: "center",
    },
    optionBadgeSelected: { backgroundColor: "#eab308", borderColor: "#eab308" },
    optionBadgeText: { fontSize: 14, fontWeight: "800", color: "#6B7280" },
    optionBadgeTextSelected: { color: "#FFFFFF" },
    optionText: { flex: 1, fontSize: 15, lineHeight: 21 },
    footer: {
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        padding: 16,
        borderTopWidth: 1,
    },
    navButton: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        height: 50,
        paddingHorizontal: 18,
        borderRadius: 14,
        borderWidth: 1.5,
    },
    navButtonText: { fontSize: 15, fontWeight: "700" },
    primaryButton: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 4,
        height: 50,
        borderRadius: 14,
        paddingHorizontal: 24,
        backgroundColor: "#eab308",
    },
    footerPrimary: { flex: 1 },
    primaryButtonText: { color: "#FFFFFF", fontSize: 16, fontWeight: "800" },
    buttonDisabled: { opacity: 0.5 },
});