import { useTabBarSpace } from "../../navigation/FloatingTabBar";
import { errorText } from "../../utils/errorText";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
    ActivityIndicator, Alert, Animated, BackHandler, FlatList, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { TrackedModal as Modal } from "../../components/TrackedTouchable";
import {
    TrackedTouchableOpacity as TouchableOpacity,
    trackAction,
} from "../../components/TrackedTouchable";
import { StatusBar } from "expo-status-bar";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useSelector } from "react-redux";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import useRefreshOnFocus from "../../hooks/useRefreshOnFocus";
import { applyForJobApi, getJobCategoriesApi, getOpenJobsApi } from "../../service/jobs";
import Toast from "../../components/Toast";
import GenderDropdown from "../../components/customInputs/GenderDropdown";
import JobRequest from "../../components/JobRequest";
import pickPdfResume from "../../utils/pickPdfResume";
import CompanyAddress from "../../components/CompanyAddress";
import { accountMobile } from "../../utils/mobile";

// Tile for open jobs that have no category yet, so they never disappear from the app.
const OTHER_CATEGORY_ID = "other";


const COLORS = {
    primary: "#eab308",
    primaryDark: "#b45309",
    primaryLight: "#fffbeb",
    accent: "#047857",
    accentLight: "#ecfdf5",
    dark: "#111827",
    gray: "#6b7280",
    lightGray: "#e5e7eb",
    bg: "#f3f4f6",
    white: "#ffffff",
};

/* ---------- Small reusable components ---------- */

const JobCard = ({ item, onViewDetails, onApply, index }) => {
    const anim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        Animated.timing(anim, {
            toValue: 1,
            duration: 300,
            delay: index * 60,
            useNativeDriver: true,
        }).start();
    }, [anim, index]);

    const initials = (item.title || "J")
        .split(" ")
        .map((w) => w[0])
        .join("")
        .slice(0, 2)
        .toUpperCase();

    return (
        <Animated.View
            style={[
                styles.card,
                {
                    opacity: anim,
                    transform: [
                        {
                            translateY: anim.interpolate({
                                inputRange: [0, 1],
                                outputRange: [20, 0],
                            }),
                        },
                    ],
                },
            ]}
        >
            {/* Header row with avatar + title */}
            <TouchableOpacity
                activeOpacity={0.85}
                onPress={() => onViewDetails(item)}
                style={styles.cardHeader}
            >
                <View style={styles.avatar}>
                    <Text style={styles.avatarText}>{initials}</Text>
                </View>
                <View style={{ flex: 1 }}>
                    <Text style={styles.jobTitle} numberOfLines={2}>
                        {item.title}
                    </Text>
                    {!!item.department && (
                        <Text style={styles.departmentText}>{item.department}</Text>
                    )}
                    <View style={styles.tagRow}>
                        {item.finished && (
                            <View style={[styles.tag, styles.tagFinished]}>
                                <Text style={styles.tagTextFinished}>Finished</Text>
                            </View>
                        )}
                        {!!item.workMode && (
                            <View style={[styles.tag, styles.tagBlue]}>
                                <Text style={styles.tagTextBlue}>
                                    {item.workMode}
                                </Text>
                            </View>
                        )}
                        {!!item.employmentType && (
                            <View style={[styles.tag, styles.tagPurple]}>
                                <Text style={styles.tagTextPurple}>
                                    {item.employmentType.replace("_", " ")}
                                </Text>
                            </View>
                        )}
                    </View>
                </View>
            </TouchableOpacity>

            {/* Meta row */}
            <View style={styles.metaRow}>
                {!!item.location && (
                    <Text style={styles.metaItem}>📍 {item.location}</Text>
                )}
                {!!item.experienceRequired && (
                    <Text style={styles.metaItem}>💼 {item.experienceRequired}</Text>
                )}
                {!!item.salaryRange && (
                    <Text style={[styles.metaItem, styles.salary]}>
                        💰 {item.salaryRange}
                    </Text>
                )}
            </View>

            {/* Description preview */}
            <Text style={styles.desc} numberOfLines={3}>
                {item.description}
            </Text>

            {/* Requirements preview */}
            {!!item.requirements && (
                <View style={styles.reqBox}>
                    <Text style={styles.reqLabel}>Required Skills</Text>
                    <Text style={styles.reqText} numberOfLines={2}>
                        {item.requirements}
                    </Text>
                </View>
            )}

            {/* View Details + Apply buttons */}
            <View style={styles.cardActionRow}>
                <TouchableOpacity
                    onPress={() => onViewDetails(item)}
                    activeOpacity={0.85}
                    style={styles.detailBtn}
                >
                    <Text style={styles.detailBtnText}>View Details</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    disabled={item.alreadyApplied || item.finished}
                    onPress={() => onApply(item)}
                    activeOpacity={0.85}
                    style={[
                        styles.applyBtn,
                        item.finished && styles.finishedBtn,
                        item.alreadyApplied && styles.appliedBtn,
                    ]}
                >
                    <Text
                        style={[
                            styles.applyBtnText,
                            item.finished && styles.finishedBtnText,
                            item.alreadyApplied && styles.appliedBtnText,
                        ]}
                    >
                        {item.alreadyApplied ? "✓ Applied" : item.finished ? "Finished" : "Apply Now →"}
                    </Text>
                </TouchableOpacity>
            </View>
        </Animated.View>
    );
};

const CategoryTile = ({ item, onPress }) => (
    <TouchableOpacity
        onPress={() => onPress(item)}
        activeOpacity={0.85}
        accessibilityRole="button"
        style={styles.categoryCard}
    >
        <View style={styles.categoryIcon}>
            <Ionicons
                name={
                    Ionicons.glyphMap[item.icon] ? item.icon : "briefcase-outline"
                }
                size={26}
                color={COLORS.primaryDark}
            />
        </View>
        <Text style={styles.categoryTitle} numberOfLines={2}>
            {item.name}
        </Text>
        {!!item.description && (
            <Text style={styles.categorySub} numberOfLines={2}>
                {item.description}
            </Text>
        )}
        <Text style={styles.categoryCount}>
            {item.count} opening{item.count === 1 ? "" : "s"}
        </Text>
    </TouchableOpacity>
);

/* ---------- Main screen ---------- */

export default function JobsScreen({ navigation }) {
    const tabBarSpace = useTabBarSpace();
    const insets = useSafeAreaInsets();
    const currentUser = useSelector((state) => state.auth?.user);
    const isLoggedIn = useSelector((state) => state.auth?.isLoggedIn);

    const [jobs, setJobs] = useState([]);
    const [categories, setCategories] = useState([]);
    const [selectedCategoryId, setSelectedCategoryId] = useState(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    // Full Job Details View Modal
    const [detailJob, setDetailJob] = useState(null);

    // Apply Modal
    const [selectedJob, setSelectedJob] = useState(null);
    const [resumeFile, setResumeFile] = useState(null);
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [mobileNumber, setMobileNumber] = useState("");
    const [gender, setGender] = useState("");
    const [portfolioUrl, setPortfolioUrl] = useState("");
    const [coverNote, setCoverNote] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [focusedField, setFocusedField] = useState(null);

    const shownJobs = useRef("");
    const fetchJobs = useCallback(async (silent = false, background = false) => {
        if (!silent) setLoading(true);
        try {
            // Without categories the screen falls back to one plain job list.
            const [list, categoryList] = await Promise.all([
                getOpenJobsApi(),
                getJobCategoriesApi().catch(() => []),
            ]);
            const received = JSON.stringify([list, categoryList]);
            if (received === shownJobs.current) return; // the same list again must not redraw the page
            shownJobs.current = received;
            // Finished jobs (last date over) go below the ones still open
            setJobs(Array.isArray(list) ? [...list].sort((a, b) => Number(!!a.finished) - Number(!!b.finished)) : []);
            setCategories(Array.isArray(categoryList) ? categoryList : []);
        } catch (e) {
            // The page can load before it is opened: no popup over another tab
            if (!background && navigation.isFocused()) Alert.alert("Error", errorText(e, "Could not load job openings"));
            return false;
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, [navigation]);

    // Loads again each time the tab opens, so a job from a notification or the badge is in the list
    const refreshJobs = useCallback(() => {
        if (!isLoggedIn) return undefined;
        const hasList = shownJobs.current !== "";
        return fetchJobs(hasList, hasList);
    }, [fetchJobs, isLoggedIn]);
    useRefreshOnFocus(refreshJobs);

    const categoryTiles = useMemo(() => {
        if (categories.length === 0) return [];
        const tiles = categories.map((cat) => ({
            ...cat,
            count: jobs.filter((job) => job.categoryId === cat.id && !job.finished).length,
        }));
        const otherJobs = jobs.filter((job) => job.categoryId == null);
        if (otherJobs.length > 0) {
            tiles.push({
                id: OTHER_CATEGORY_ID,
                name: "Other Jobs",
                count: otherJobs.filter((job) => !job.finished).length,
            });
        }
        return tiles;
    }, [categories, jobs]);

    // null when nothing is picked, or when the picked category was removed on refresh
    const selectedCategory =
        categoryTiles.find((cat) => cat.id === selectedCategoryId) || null;
    const showCategories = categoryTiles.length > 0 && !selectedCategory;

    const visibleJobs = selectedCategory
        ? jobs.filter((job) =>
              selectedCategory.id === OTHER_CATEGORY_ID
                  ? job.categoryId == null
                  : job.categoryId === selectedCategory.id
          )
        : jobs;
    const openCount = visibleJobs.filter((job) => !job.finished).length;

    // Android back goes from a category's jobs to the category list first
    const isInsideCategory = Boolean(selectedCategory);
    useFocusEffect(
        useCallback(() => {
            if (!isInsideCategory) return undefined;
            const subscription = BackHandler.addEventListener(
                "hardwareBackPress",
                () => {
                    setSelectedCategoryId(null);
                    return true;
                }
            );
            return () => subscription.remove();
        }, [isInsideCategory])
    );

    const onRefresh = () => {
        setRefreshing(true);
        fetchJobs(true);
    };

    const openApplyModal = (job) => {
        if (job.finished) return;
        setDetailJob(null);
        setSelectedJob(job);
        setName(currentUser?.name || "");
        setEmail(currentUser?.email || "");
        setMobileNumber(accountMobile(currentUser));
        setGender("");
        setResumeFile(null);
        setPortfolioUrl("");
        setCoverNote("");
    };

    const closeModal = () => {
        if (submitting) return;
        setSelectedJob(null);
        setFocusedField(null);
    };

    const attachResume = async () => {
        const file = await pickPdfResume();
        if (file) setResumeFile(file);
    };

    const handleApply = async () => {
        if (!selectedJob) return;

        if (!name.trim()) {
            Toast.alert("Name Required", "Please enter your full name.");
            return;
        }
        if (!email.trim()) {
            Toast.alert("Email Required", "Please enter your email address.");
            return;
        }
        if (!/^\d{10,15}$/.test(mobileNumber.replace(/[^\d]/g, ""))) {
            Toast.alert(
                "Valid Mobile Required",
                "Please enter a valid mobile number."
            );
            return;
        }
        if (!gender) {
            Toast.alert("Gender Required", "Please select your gender.");
            return;
        }
        if (!resumeFile) {
            Toast.alert(
                "Resume Required",
                "Please attach your resume in PDF format."
            );
            return;
        }

        setSubmitting(true);
        try {
            await applyForJobApi(selectedJob.id, {
                name,
                email,
                mobileNumber,
                gender,
                resumeFile,
                portfolioUrl,
                coverNote,
            });

            Toast.alert(
                "🎉 Application Sent!",
                "Our team will contact you for the online interview. Follow your steps in My Applications."
            );
            setSelectedJob(null);
            setResumeFile(null);
            setPortfolioUrl("");
            setCoverNote("");
            fetchJobs(true);
            navigation.navigate("MyJobApplications");
        } catch (e) {
            Toast.alert(
                "Application Failed",
                errorText(e, "Please try again")
            );
        } finally {
            setSubmitting(false);
        }
    };

    if (!isLoggedIn) {
        return (
            <View style={[styles.center, styles.loginWrap, { paddingTop: insets.top }]}>
                <StatusBar style="dark" />
                <Ionicons name="briefcase-outline" size={56} color={COLORS.primaryDark} />
                <Text style={styles.loginTitle}>Login to see jobs</Text>
                <Text style={styles.loginText}>
                    Please login to view open positions and apply with your resume.
                </Text>
                <TouchableOpacity
                    style={styles.loginButton}
                    accessibilityRole="button"
                    onPress={() => navigation.navigate("Login", { returnTo: "Jobs" })}
                >
                    <Text style={styles.loginButtonText}>Login</Text>
                </TouchableOpacity>
            </View>
        );
    }

    if (loading) {
        return (
            <View style={[styles.center, { paddingTop: insets.top }]}>
                <StatusBar style="dark" />
                <ActivityIndicator size="large" color={COLORS.primary} />
                <Text style={styles.loadingText}>Finding great roles...</Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <StatusBar style="light" />

            {/* Header banner — safe from status bar */}
            <View
                style={[
                    styles.headerBanner,
                    { paddingTop: insets.top + 16 },
                ]}
            >
                {selectedCategory && (
                    <TouchableOpacity
                        onPress={() => setSelectedCategoryId(null)}
                        hitSlop={10}
                        accessibilityRole="button"
                        style={styles.backRow}
                    >
                        <Ionicons name="arrow-back" size={18} color="#fff" />
                        <Text style={styles.backText}>All categories</Text>
                    </TouchableOpacity>
                )}
                <Text style={styles.headerTitle}>
                    {selectedCategory ? selectedCategory.name : "Open Positions"}
                </Text>
                <Text style={styles.headerSubtitle}>
                    {openCount} role{openCount === 1 ? "" : "s"}{" "}
                    waiting for you
                </Text>
                <TouchableOpacity
                    onPress={() => navigation.navigate("MyJobApplications")}
                    accessibilityRole="button"
                    style={styles.myAppsButton}
                >
                    <Ionicons name="list-outline" size={16} color="#fff" />
                    <Text style={styles.myAppsText}>My Applications</Text>
                </TouchableOpacity>
            </View>

            {showCategories ? (
                <FlatList
                    key="categories"
                    data={categoryTiles}
                    keyExtractor={(item) => String(item.id)}
                    numColumns={2}
                    columnWrapperStyle={styles.categoryRow}
                    contentContainerStyle={[styles.categoryList, { paddingBottom: 24 + tabBarSpace }]}
                    refreshing={refreshing}
                    onRefresh={trackAction("job_categories_refresh", onRefresh)}
                    showsVerticalScrollIndicator={false}
                    ListHeaderComponent={<JobRequest user={currentUser} style={{ marginBottom: 14 }} />}
                    renderItem={({ item }) => (
                        <CategoryTile
                            item={item}
                            onPress={(cat) => setSelectedCategoryId(cat.id)}
                        />
                    )}
                />
            ) : (
            <FlatList
                key="jobs"
                data={visibleJobs}
                keyExtractor={(item) => String(item.id)}
                contentContainerStyle={{
                    padding: 16,
                    gap: 14,
                    paddingBottom: 24 + tabBarSpace,
                }}
                refreshing={refreshing}
                onRefresh={trackAction("job_list_refresh", onRefresh)}
                showsVerticalScrollIndicator={false}
                ListHeaderComponent={<JobRequest user={currentUser} />}
                ListEmptyComponent={
                    <View style={styles.emptyWrap}>
                        <Text style={styles.emptyIcon}>📭</Text>
                        <Text style={styles.emptyText}>
                            No open positions right now
                        </Text>
                        <Text style={styles.emptySub}>
                            Pull down to refresh and check again
                        </Text>
                    </View>
                }
                renderItem={({ item, index }) => (
                    <JobCard
                        item={item}
                        index={index}
                        onViewDetails={(job) => setDetailJob(job)}
                        onApply={openApplyModal}
                    />
                )}
            />
            )}

            {/* Full Job Details View Modal */}
            <Modal
                visible={!!detailJob}
                transparent
                animationType="slide"
                onRequestClose={() => setDetailJob(null)}
            >
                <View style={styles.modalBackdrop}>
                    <View
                        style={[
                            styles.detailModalCard,
                            { paddingBottom: Math.max(insets.bottom, 16) },
                        ]}
                    >
                        <View style={styles.grabber} />

                        <View style={styles.modalHeaderRow}>
                            <View style={{ flex: 1 }}>
                                <Text style={styles.modalEyebrow}>
                                    JOB DETAILS
                                </Text>
                                <Text style={styles.modalTitle}>
                                    {detailJob?.title}
                                </Text>
                                {!!detailJob?.department && (
                                    <Text style={styles.departmentText}>
                                        {detailJob.department}
                                    </Text>
                                )}
                            </View>
                            <TouchableOpacity
                                onPress={() => setDetailJob(null)}
                                hitSlop={10}
                                style={styles.closeBtn}
                            >
                                <Text style={styles.closeText}>✕</Text>
                            </TouchableOpacity>
                        </View>

                        {detailJob && (
                            <ScrollView
                                showsVerticalScrollIndicator={false}
                                contentContainerStyle={{ paddingBottom: 16 }}
                            >
                                <View style={styles.detailGrid}>
                                    <View style={styles.detailInfoBox}>
                                        <Text style={styles.detailInfoLabel}>
                                            Location & Mode
                                        </Text>
                                        <Text style={styles.detailInfoValue}>
                                            {detailJob.location} ·{" "}
                                            {detailJob.workMode}
                                        </Text>
                                    </View>
                                    <View style={styles.detailInfoBox}>
                                        <Text style={styles.detailInfoLabel}>
                                            Employment Type
                                        </Text>
                                        <Text style={styles.detailInfoValue}>
                                            {(
                                                detailJob.employmentType || ""
                                            ).replace("_", " ")}
                                        </Text>
                                    </View>
                                    <View style={styles.detailInfoBox}>
                                        <Text style={styles.detailInfoLabel}>
                                            Experience
                                        </Text>
                                        <Text style={styles.detailInfoValue}>
                                            {detailJob.experienceRequired ||
                                                "Not specified"}
                                        </Text>
                                    </View>
                                    <View style={styles.detailInfoBox}>
                                        <Text style={styles.detailInfoLabel}>
                                            Salary / CTC
                                        </Text>
                                        <Text
                                            style={[
                                                styles.detailInfoValue,
                                                { color: COLORS.accent },
                                            ]}
                                        >
                                            {detailJob.salaryRange ||
                                                "Not disclosed"}
                                        </Text>
                                    </View>
                                    {!!detailJob.applicationDeadline && (
                                        <View style={styles.detailInfoBoxFull}>
                                            <Text style={styles.detailInfoLabel}>
                                                {detailJob.finished ? "Last date to apply (finished)" : "Last date to apply"}
                                            </Text>
                                            <Text style={styles.detailInfoValue}>
                                                {detailJob.applicationDeadline}
                                            </Text>
                                        </View>
                                    )}
                                </View>

                                <Text style={styles.detailSectionTitle}>
                                    About the Role & Responsibilities
                                </Text>
                                <Text style={styles.detailFullText}>
                                    {detailJob.description}
                                </Text>

                                {!!detailJob.requirements && (
                                    <>
                                        <Text style={styles.detailSectionTitle}>
                                            Requirements & Qualifications
                                        </Text>
                                        <Text style={styles.detailFullText}>
                                            {detailJob.requirements}
                                        </Text>
                                    </>
                                )}

                                <Text style={styles.detailSectionTitle}>Our Office</Text>
                                <CompanyAddress style={{ marginTop: 8 }} />
                            </ScrollView>
                        )}

                        {detailJob && (
                            <View style={styles.modalActions}>
                                <TouchableOpacity
                                    onPress={() => setDetailJob(null)}
                                    style={styles.cancelBtn}
                                    activeOpacity={0.8}
                                >
                                    <Text style={styles.cancelText}>Close</Text>
                                </TouchableOpacity>

                                <TouchableOpacity
                                    disabled={detailJob.alreadyApplied || detailJob.finished}
                                    onPress={() => openApplyModal(detailJob)}
                                    style={[
                                        styles.submitBtn,
                                        { backgroundColor: COLORS.primary },
                                        detailJob.finished && styles.finishedBtn,
                                        detailJob.alreadyApplied &&
                                        styles.appliedBtn,
                                    ]}
                                    activeOpacity={0.85}
                                >
                                    <Text
                                        style={[
                                            styles.submitText,
                                            detailJob.finished && styles.finishedBtnText,
                                            detailJob.alreadyApplied &&
                                            styles.appliedBtnText,
                                        ]}
                                    >
                                        {detailJob.alreadyApplied
                                            ? "✓ Applied"
                                            : detailJob.finished
                                              ? "Finished"
                                              : "Apply Now →"}
                                    </Text>
                                </TouchableOpacity>
                            </View>
                        )}
                    </View>
                </View>
            </Modal>

            {/* Apply modal */}
            <Modal
                visible={!!selectedJob}
                transparent
                animationType="slide"
                onRequestClose={closeModal}
            >
                <KeyboardAvoidingView
                    behavior={Platform.OS === "ios" ? "padding" : undefined}
                    style={styles.modalBackdrop}
                >
                    <View
                        style={[
                            styles.modalCard,
                            { paddingBottom: Math.max(insets.bottom, 16) },
                        ]}
                    >
                        {/* Grabber */}
                        <View style={styles.grabber} />

                        <View style={styles.modalHeaderRow}>
                            <View style={{ flex: 1 }}>
                                <Text style={styles.modalEyebrow}>
                                    APPLYING FOR
                                </Text>
                                <Text
                                    style={styles.modalTitle}
                                    numberOfLines={2}
                                >
                                    {selectedJob?.title}
                                </Text>
                            </View>
                            <TouchableOpacity
                                onPress={closeModal}
                                hitSlop={10}
                                style={styles.closeBtn}
                            >
                                <Text style={styles.closeText}>✕</Text>
                            </TouchableOpacity>
                        </View>

                        <ScrollView
                            showsVerticalScrollIndicator={false}
                            contentContainerStyle={{ paddingBottom: 8 }}
                        >
                            {/* Resume picker */}
                            <TouchableOpacity
                                style={[
                                    styles.pdfPicker,
                                    resumeFile && styles.pdfPickerSelected,
                                ]}
                                onPress={attachResume}
                                activeOpacity={0.8}
                            >
                                <Text style={styles.pdfIcon}>
                                    {resumeFile ? "✅" : "📎"}
                                </Text>
                                <View style={{ flex: 1 }}>
                                    <Text style={styles.pdfPickerText}>
                                        {resumeFile
                                            ? resumeFile.name
                                            : "Attach Resume (PDF)"}
                                    </Text>
                                    <Text style={styles.pdfPickerHint}>
                                        {resumeFile
                                            ? "Tap to change file"
                                            : "PDF only, max 5MB"}
                                    </Text>
                                </View>
                            </TouchableOpacity>

                            <Text style={styles.fieldLabel}>
                                Full Name *
                            </Text>
                            <TextInput
                                value={name}
                                onChangeText={setName}
                                placeholder="Enter your full name"
                                placeholderTextColor="#9ca3af"
                                onFocus={() => setFocusedField("name")}
                                onBlur={() => setFocusedField(null)}
                                style={[
                                    styles.input,
                                    focusedField === "name" &&
                                    styles.inputFocused,
                                ]}
                            />

                            <Text style={styles.fieldLabel}>Email *</Text>
                            <TextInput
                                value={email}
                                onChangeText={setEmail}
                                placeholder="you@example.com"
                                placeholderTextColor="#9ca3af"
                                keyboardType="email-address"
                                autoCapitalize="none"
                                onFocus={() => setFocusedField("email")}
                                onBlur={() => setFocusedField(null)}
                                style={[
                                    styles.input,
                                    focusedField === "email" &&
                                    styles.inputFocused,
                                ]}
                            />

                            <Text style={styles.fieldLabel}>Mobile *</Text>
                            <TextInput
                                value={mobileNumber}
                                onChangeText={setMobileNumber}
                                placeholder="10-15 digit number"
                                placeholderTextColor="#9ca3af"
                                keyboardType="phone-pad"
                                onFocus={() => setFocusedField("mobile")}
                                onBlur={() => setFocusedField(null)}
                                style={[
                                    styles.input,
                                    focusedField === "mobile" &&
                                    styles.inputFocused,
                                ]}
                            />

                            <Text style={styles.fieldLabel}>Gender *</Text>
                            <GenderDropdown
                                value={gender}
                                onChange={setGender}
                                showIcon={false}
                                style={styles.input}
                                textStyle={{ fontSize: 14 }}
                            />

                            <Text style={styles.fieldLabel}>
                                Portfolio / LinkedIn
                            </Text>
                            <TextInput
                                value={portfolioUrl}
                                onChangeText={setPortfolioUrl}
                                placeholder="https://..."
                                placeholderTextColor="#9ca3af"
                                autoCapitalize="none"
                                onFocus={() =>
                                    setFocusedField("portfolio")
                                }
                                onBlur={() => setFocusedField(null)}
                                style={[
                                    styles.input,
                                    focusedField === "portfolio" &&
                                    styles.inputFocused,
                                ]}
                            />

                            <Text style={styles.fieldLabel}>
                                Cover Note
                            </Text>
                            <TextInput
                                value={coverNote}
                                onChangeText={setCoverNote}
                                placeholder="Tell them why you're a great fit..."
                                placeholderTextColor="#9ca3af"
                                multiline
                                onFocus={() => setFocusedField("note")}
                                onBlur={() => setFocusedField(null)}
                                style={[
                                    styles.input,
                                    styles.textArea,
                                    focusedField === "note" &&
                                    styles.inputFocused,
                                ]}
                            />
                        </ScrollView>

                        <View style={styles.modalActions}>
                            <TouchableOpacity
                                onPress={closeModal}
                                style={styles.cancelBtn}
                                activeOpacity={0.8}
                            >
                                <Text style={styles.cancelText}>Cancel</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                disabled={submitting}
                                onPress={handleApply}
                                style={[
                                    styles.submitBtn,
                                    submitting && { opacity: 0.7 },
                                ]}
                                activeOpacity={0.85}
                            >
                                {submitting ? (
                                    <View style={styles.submitLoadingRow}>
                                        <ActivityIndicator
                                            size="small"
                                            color="#fff"
                                        />
                                        <Text style={styles.submitText}>
                                            {" "}
                                            Submitting...
                                        </Text>
                                    </View>
                                ) : (
                                    <Text style={styles.submitText}>
                                        Submit Application
                                    </Text>
                                )}
                            </TouchableOpacity>
                        </View>
                    </View>
                </KeyboardAvoidingView>
            </Modal>
        </View>
    );
}

const styles = StyleSheet.create({
    myAppsButton: {
        marginTop: 12,
        alignSelf: "flex-start",
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
        backgroundColor: "rgba(255,255,255,0.18)",
        borderWidth: 1,
        borderColor: "rgba(255,255,255,0.45)",
        borderRadius: 999,
        paddingHorizontal: 14,
        paddingVertical: 7,
    },
    myAppsText: { color: "#fff", fontWeight: "700", fontSize: 13 },
    container: { flex: 1, backgroundColor: COLORS.bg },
    center: { flex: 1, justifyContent: "center", alignItems: "center" },
    loadingText: { marginTop: 12, color: COLORS.gray, fontSize: 13 },
    loginWrap: { paddingHorizontal: 32, backgroundColor: COLORS.bg },
    loginTitle: { marginTop: 16, fontSize: 20, fontWeight: "800", color: COLORS.dark },
    loginText: { marginTop: 8, fontSize: 14, lineHeight: 21, color: COLORS.gray, textAlign: "center" },
    loginButton: {
        marginTop: 20,
        minHeight: 48,
        paddingHorizontal: 48,
        borderRadius: 12,
        backgroundColor: COLORS.primary,
        alignItems: "center",
        justifyContent: "center",
    },
    loginButtonText: { fontSize: 16, fontWeight: "700", color: COLORS.dark },

    /* Header */
    headerBanner: {
        backgroundColor: COLORS.primary,
        paddingHorizontal: 20,
        paddingBottom: 22,
        borderBottomLeftRadius: 24,
        borderBottomRightRadius: 24,
    },
    headerTitle: { fontSize: 24, fontWeight: "800", color: "#fff" },
    headerSubtitle: {
        fontSize: 13,
        color: "rgba(255,255,255,0.85)",
        marginTop: 4,
    },

    backRow: {
        flexDirection: "row",
        alignItems: "center",
        alignSelf: "flex-start",
        gap: 6,
        marginBottom: 10,
    },
    backText: { color: "#fff", fontSize: 14, fontWeight: "700" },

    /* Categories */
    categoryList: { padding: 16, paddingBottom: 40 },
    categoryRow: { justifyContent: "space-between", marginBottom: 12 },
    categoryCard: {
        width: "48%",
        backgroundColor: COLORS.white,
        borderRadius: 18,
        padding: 14,
        borderWidth: 1,
        borderColor: COLORS.lightGray,
    },
    categoryIcon: {
        width: 52,
        height: 52,
        borderRadius: 16,
        backgroundColor: "#fef3c7",
        alignItems: "center",
        justifyContent: "center",
        marginBottom: 10,
    },
    categoryTitle: { fontSize: 15, fontWeight: "700", color: COLORS.dark },
    categorySub: { fontSize: 12, color: COLORS.gray, marginTop: 4 },
    categoryCount: {
        fontSize: 12,
        fontWeight: "700",
        color: COLORS.primaryDark,
        marginTop: 10,
    },

    /* Empty */
    emptyWrap: { alignItems: "center", marginTop: 60 },
    emptyIcon: { fontSize: 48 },
    emptyText: {
        fontSize: 16,
        fontWeight: "600",
        color: COLORS.dark,
        marginTop: 12,
    },
    emptySub: { fontSize: 13, color: COLORS.gray, marginTop: 4 },

    /* Card */
    card: {
        backgroundColor: COLORS.white,
        borderRadius: 18,
        padding: 16,
        borderWidth: 1,
        borderColor: "#f0f0f0",
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.06,
        shadowRadius: 10,
        elevation: 3,
    },
    cardHeader: {
        flexDirection: "row",
        gap: 12,
        alignItems: "flex-start",
    },
    avatar: {
        width: 48,
        height: 48,
        borderRadius: 12,
        backgroundColor: COLORS.primaryLight,
        alignItems: "center",
        justifyContent: "center",
        borderWidth: 1,
        borderColor: "#fde68a",
    },
    avatarText: {
        color: COLORS.primaryDark,
        fontWeight: "800",
        fontSize: 16,
    },
    jobTitle: {
        fontSize: 17,
        fontWeight: "700",
        color: COLORS.dark,
        lineHeight: 22,
    },
    departmentText: {
        fontSize: 12,
        fontWeight: "600",
        color: COLORS.gray,
        marginTop: 2,
    },
    tagRow: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 6,
        marginTop: 6,
    },
    tag: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
    tagBlue: { backgroundColor: "#eff6ff" },
    tagTextBlue: {
        fontSize: 10,
        fontWeight: "700",
        color: "#1d4ed8",
        textTransform: "capitalize",
    },
    tagPurple: { backgroundColor: "#f5f3ff" },
    tagTextPurple: {
        fontSize: 10,
        fontWeight: "700",
        color: "#6d28d9",
        textTransform: "capitalize",
    },

    metaRow: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 14,
        marginTop: 12,
    },
    metaItem: { fontSize: 12, color: COLORS.gray, fontWeight: "500" },
    salary: { color: COLORS.accent, fontWeight: "700" },

    desc: {
        fontSize: 13,
        color: "#374151",
        marginTop: 10,
        lineHeight: 19,
    },
    reqBox: {
        marginTop: 12,
        backgroundColor: "#f9fafb",
        borderRadius: 10,
        padding: 10,
        borderLeftWidth: 3,
        borderLeftColor: COLORS.primary,
    },
    reqLabel: {
        fontSize: 10,
        fontWeight: "700",
        color: COLORS.primaryDark,
        textTransform: "uppercase",
        letterSpacing: 0.5,
        marginBottom: 3,
    },
    reqText: { fontSize: 12, color: "#4b5563", lineHeight: 17 },

    cardActionRow: {
        flexDirection: "row",
        gap: 10,
        marginTop: 14,
    },
    detailBtn: {
        flex: 1,
        paddingVertical: 13,
        borderRadius: 12,
        alignItems: "center",
        backgroundColor: "#f9fafb",
        borderWidth: 1,
        borderColor: COLORS.lightGray,
    },
    detailBtnText: {
        color: COLORS.dark,
        fontWeight: "700",
        fontSize: 13,
    },
    applyBtn: {
        flex: 1.3,
        backgroundColor: COLORS.primary,
        paddingVertical: 13,
        borderRadius: 12,
        alignItems: "center",
        shadowColor: COLORS.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.25,
        shadowRadius: 8,
        elevation: 3,
    },
    finishedBtn: { backgroundColor: "#e5e7eb", shadowOpacity: 0, elevation: 0 },
    finishedBtnText: { color: "#6b7280" },
    tagFinished: { backgroundColor: "#fee2e2" },
    tagTextFinished: { color: "#b91c1c", fontSize: 10, fontWeight: "700" },
    appliedBtn: {
        backgroundColor: "#f3f4f6",
        shadowOpacity: 0,
        elevation: 0,
        borderWidth: 1,
        borderColor: "#e5e7eb",
    },
    applyBtnText: { color: "#fff", fontWeight: "700", fontSize: 14 },
    appliedBtnText: { color: "#6b7280" },

    /* Detail Modal */
    detailModalCard: {
        backgroundColor: COLORS.white,
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        paddingTop: 14,
        paddingHorizontal: 20,
        maxHeight: "90%",
    },
    detailGrid: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 10,
        marginBottom: 14,
    },
    detailInfoBox: {
        width: "48%",
        backgroundColor: "#f9fafb",
        borderRadius: 12,
        padding: 10,
        borderWidth: 1,
        borderColor: COLORS.lightGray,
    },
    detailInfoBoxFull: {
        width: "100%",
        backgroundColor: "#f9fafb",
        borderRadius: 12,
        padding: 10,
        borderWidth: 1,
        borderColor: COLORS.lightGray,
    },
    detailInfoLabel: {
        fontSize: 10,
        fontWeight: "700",
        color: COLORS.gray,
        textTransform: "uppercase",
    },
    detailInfoValue: {
        fontSize: 13,
        fontWeight: "700",
        color: COLORS.dark,
        marginTop: 3,
    },
    detailSectionTitle: {
        fontSize: 14,
        fontWeight: "800",
        color: COLORS.dark,
        marginTop: 10,
        marginBottom: 6,
    },
    detailFullText: {
        fontSize: 13,
        color: "#374151",
        lineHeight: 20,
    },

    /* Modal */
    modalBackdrop: {
        flex: 1,
        backgroundColor: "rgba(17,24,39,0.6)",
        justifyContent: "flex-end",
    },
    modalCard: {
        backgroundColor: COLORS.white,
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        paddingTop: 14,
        paddingHorizontal: 20,
        maxHeight: "92%",
    },
    grabber: {
        width: 40,
        height: 4,
        borderRadius: 2,
        backgroundColor: "#d1d5db",
        alignSelf: "center",
        marginBottom: 14,
    },
    modalHeaderRow: {
        flexDirection: "row",
        alignItems: "flex-start",
        marginBottom: 16,
        gap: 10,
    },
    modalEyebrow: {
        fontSize: 10,
        fontWeight: "700",
        color: COLORS.primaryDark,
        letterSpacing: 1,
    },
    modalTitle: {
        fontSize: 18,
        fontWeight: "800",
        color: COLORS.dark,
        marginTop: 2,
    },
    closeBtn: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: "#f3f4f6",
        alignItems: "center",
        justifyContent: "center",
    },
    closeText: { fontSize: 14, color: "#4b5563", fontWeight: "700" },

    pdfPicker: {
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        borderWidth: 1.5,
        borderStyle: "dashed",
        borderColor: COLORS.primary,
        backgroundColor: COLORS.primaryLight,
        padding: 14,
        borderRadius: 14,
        marginBottom: 16,
    },
    pdfPickerSelected: {
        borderStyle: "solid",
        backgroundColor: COLORS.accentLight,
        borderColor: COLORS.accent,
    },
    pdfIcon: { fontSize: 24 },
    pdfPickerText: {
        color: COLORS.primaryDark,
        fontWeight: "700",
        fontSize: 13,
    },
    pdfPickerHint: {
        color: "#92400e",
        fontSize: 11,
        marginTop: 2,
    },

    fieldLabel: {
        fontSize: 11,
        fontWeight: "700",
        color: "#4b5563",
        textTransform: "uppercase",
        letterSpacing: 0.5,
        marginBottom: 6,
    },
    input: {
        borderWidth: 1.5,
        borderColor: COLORS.lightGray,
        borderRadius: 12,
        paddingHorizontal: 14,
        paddingVertical: 12,
        fontSize: 14,
        marginBottom: 14,
        color: COLORS.dark,
        backgroundColor: "#fff",
    },
    inputFocused: {
        borderColor: COLORS.primary,
        backgroundColor: COLORS.primaryLight,
    },
    textArea: {
        height: 88,
        textAlignVertical: "top",
    },


    modalActions: {
        flexDirection: "row",
        justifyContent: "flex-end",
        gap: 10,
        marginTop: 12,
        paddingTop: 14,
        borderTopWidth: 1,
        borderTopColor: "#f3f4f6",
    },
    cancelBtn: {
        paddingVertical: 12,
        paddingHorizontal: 18,
        borderRadius: 12,
        backgroundColor: "#f3f4f6",
    },
    cancelText: { color: "#4b5563", fontWeight: "700", fontSize: 13 },
    submitBtn: {
        backgroundColor: COLORS.dark,
        paddingVertical: 12,
        paddingHorizontal: 20,
        borderRadius: 12,
        shadowColor: COLORS.dark,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
        elevation: 3,
    },
    submitText: { color: "#fff", fontWeight: "700", fontSize: 13 },
    submitLoadingRow: { flexDirection: "row", alignItems: "center" },
});