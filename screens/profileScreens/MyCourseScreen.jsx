import { Ionicons } from "@expo/vector-icons";
import {
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
    Image,
    TextInput,
    FlatList,
    Dimensions,
    ActivityIndicator
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useState, useCallback } from "react";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { useSelector } from "react-redux";
import { getMyCourseEnrollments } from "../../service/courseApi";
import { mapEnrollmentToUI } from "../../utils/courseMapper";
import { useTheme } from "../../contexts/ThemeContext";

const { width } = Dimensions.get("window");

const statusColors = {
    ENROLLED: { bg: "#EEF2FF", text: "#eab308" },
    COMPLETED: { bg: "#ECFDF5", text: "#10B981" },
    PENDING: { bg: "#FEF3C7", text: "#B45309" },
    UNDER_REVIEW: { bg: "#FEF3C7", text: "#B45309" },
    PAYMENT_PENDING: { bg: "#FEF3C7", text: "#B45309" },
    PAYMENT_APPROVED: { bg: "#EFF6FF", text: "#2563EB" },
    REJECTED: { bg: "#FEE2E2", text: "#DC2626" },
    DROPPED: { bg: "#FEE2E2", text: "#DC2626" },
};

export default function MyCourseScreen({ route }) {
    const [searchQuery, setSearchQuery] = useState("");
    const [activeTab, setActiveTab] = useState("all");
    const [myCourse, setMyCourse] = useState([]);
    const [loadingCourses, setLoadingCourses] = useState(true);
    const rpcBooking = route?.params?.rpcBooking;
    const { isDark, colors } = useTheme();
    const currentUser = useSelector((state) => state.auth.user);
    const navigation = useNavigation();

    const loadMyCourses = useCallback(async () => {
        if (!currentUser?.id) {
            setLoadingCourses(false);
            return;
        }
        setLoadingCourses(true);
        try {
            const data = await getMyCourseEnrollments(currentUser.id);
            setMyCourse(data.map(mapEnrollmentToUI));
        } catch {
        } finally {
            setLoadingCourses(false);
        }
    }, [currentUser?.id]);

    useFocusEffect(useCallback(() => {
        loadMyCourses();
    }, [loadMyCourses]));

    const tabs = [
        { key: "all", label: "All" },
        { key: "progress", label: "In Progress" },
        { key: "completed", label: "Completed" },
        { key: "not-started", label: "Not Started" },
    ];

    const getTabCount = (tab) => {
        if (tab === "all") return myCourse.length;
        if (tab === "progress") return myCourse.filter(c => c.progress > 0 && c.progress < 100).length;
        if (tab === "completed") return myCourse.filter(c => c.progress === 100).length;
        if (tab === "not-started") return myCourse.filter(c => c.progress === 0).length;
        return 0;
    };

    const filteredCourses = myCourse.filter((course) => {
        const query = searchQuery.toLowerCase();
        const matchesSearch =
            !query ||
            course.courseName?.toLowerCase().includes(query) ||
            course.student?.name?.toLowerCase().includes(query);

        const matchesTab =
            activeTab === "all" ||
            (activeTab === "progress" && course.progress > 0 && course.progress < 100) ||
            (activeTab === "completed" && course.progress === 100) ||
            (activeTab === "not-started" && course.progress === 0);

        return matchesSearch && matchesTab;
    });

    const rpcSearchText = [
        "rpc training",
        rpcBooking?.userInfo?.name,
        rpcBooking?.enrollmentId,
        rpcBooking?.slot?.batchName,
        rpcBooking?.slot?.batchDay,
    ].filter(Boolean).join(" ").toLowerCase();
    const showRpcBooking = Boolean(
        rpcBooking && (!searchQuery || rpcSearchText.includes(searchQuery.toLowerCase()))
    );

    const formatRpcDate = (value) => {
        if (!value) return "To be announced";
        const [year, month, day] = String(value).split("T")[0].split("-").map(Number);
        const monthName = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][month - 1];
        return year && monthName && day ? `${String(day).padStart(2, "0")} ${monthName} ${year}` : String(value);
    };

    const renderCourseCard = ({ item }) => {
        const statusStyle = statusColors[item.status] || statusColors.PENDING;

        return (
            <TouchableOpacity
                style={[styles.courseCard, { backgroundColor: colors.card, borderColor: colors.border }]}
                onPress={() => navigation.navigate("MyCourseDetail", { enrollment: item })}
                activeOpacity={0.9}
            >
                <View>
                    <Image
                        source={item.cardImg ? { uri: item.cardImg } : undefined}
                        style={styles.courseImage}
                        resizeMode="cover"
                    />
                    <View style={[
                        styles.progressBadge,
                        item.progress === 100 && styles.completedBadge
                    ]}>
                        <Ionicons
                            name={item.progress === 100 ? "checkmark-circle" : "time-outline"}
                            size={14}
                            color="#FFFFFF"
                        />
                        <Text style={styles.progressText}>
                            {item.progress === 100 ? "Completed" : `${item.progress}%`}
                        </Text>
                    </View>
                </View>

                <View style={styles.courseContent}>
                    <View style={styles.courseHeader}>
                        <View style={[styles.statusChip, { backgroundColor: statusStyle.bg }]}>
                            <Text style={[styles.categoryText, { color: statusStyle.text }]}>
                                {item.status?.replace(/_/g, " ")}
                            </Text>
                        </View>
                        <View style={styles.ratingContainer}>
                            <Ionicons name="star" size={16} color="#FBBF24" />
                            <Text style={[styles.ratingText, { color: colors.text }]}>{item.ratings}</Text>
                        </View>
                    </View>

                    <Text style={[styles.courseTitle, { color: colors.text }]} numberOfLines={2}>
                        {item.courseName}
                    </Text>

                    <View style={styles.courseStats}>
                        <View style={styles.statItem}>
                            <Ionicons name="person-outline" size={14} color={colors.textSecondary} />
                            <Text style={[styles.statText, { color: colors.textSecondary }]}>{item.student.name}</Text>
                        </View>
                        {item.enrolledAt && (
                            <View style={styles.statItem}>
                                <Ionicons name="calendar-outline" size={14} color={colors.textSecondary} />
                                <Text style={[styles.statText, { color: colors.textSecondary }]}>
                                    {new Date(item.enrolledAt).toLocaleDateString("en-IN")}
                                </Text>
                            </View>
                        )}
                    </View>

                    <View style={[styles.progressBarContainer, { backgroundColor: colors.border }]}>
                        <View style={[styles.progressBar, { width: `${item.progress}%` }]} />
                    </View>

                    <View style={styles.courseFooter}>
                        <Text style={[styles.enrollmentIdText, { color: colors.textSecondary }]}>{item.enrollmentId}</Text>

                        {item.certificateUrl ? (
                            <TouchableOpacity
                                style={[styles.continueButton, { backgroundColor: "#10B981" }]}
                                onPress={() => navigation.navigate("MyCertification")}
                            >
                                <Text style={styles.continueButtonText}>Certificate</Text>
                                <Ionicons name="ribbon-outline" size={18} color="#FFFFFF" />
                            </TouchableOpacity>
                        ) : (
                            <TouchableOpacity style={styles.continueButton} onPress={() => navigation.navigate("MyCourseDetail", { enrollment: item })}>
                                <Text style={styles.continueButtonText}>View Course</Text>
                                <Ionicons name="arrow-forward" size={18} color="#FFFFFF" />
                            </TouchableOpacity>
                        )}
                    </View>
                </View>
            </TouchableOpacity>
        );
    };

    return (
        <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
            <View style={styles.container}>
                <View style={styles.header}>
                    <TouchableOpacity style={[styles.backButton, { backgroundColor: colors.card }]} onPress={() => navigation.goBack()}>
                        <Ionicons name="chevron-back" size={26} color={colors.text} />
                    </TouchableOpacity>
                    <Text style={[styles.headerTitle, { color: colors.text }]}>My Courses</Text>
                    <View style={{ width: 42 }} />
                </View>

                <View style={[styles.searchContainer, { backgroundColor: colors.card, borderColor: colors.border }]}>
                    <Ionicons name="search-outline" size={20} color={colors.textSecondary} style={styles.searchIcon} />
                    <TextInput
                        style={[styles.searchInput, { color: colors.text }]}
                        placeholder="Search your courses..."
                        placeholderTextColor={colors.textSecondary}
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                    />
                    {searchQuery.length > 0 && (
                        <TouchableOpacity onPress={() => setSearchQuery("")}>
                            <Ionicons name="close-circle" size={20} color={colors.textSecondary} />
                        </TouchableOpacity>
                    )}
                </View>

                <View style={styles.statsContainer}>
                    <View style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                        <Text style={[styles.statNumber, { color: colors.text }]}>{myCourse.length}</Text>
                        <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Total Courses</Text>
                    </View>
                    <View style={[styles.statCard, styles.statCardProgress]}>
                        <Text style={[styles.statNumber]}>{getTabCount("progress")}</Text>
                        <Text style={[styles.statLabel, { color: colors.textSecondary }]}>In Progress</Text>
                    </View>
                    <View style={[styles.statCard, styles.statCardCompleted]}>
                        <Text style={[styles.statNumber,]}>{getTabCount("completed")}</Text>
                        <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Completed</Text>
                    </View>
                </View>

                <FlatList
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    style={styles.tabsContainer}
                    contentContainerStyle={{ alignItems: 'center', paddingRight: 8 }}
                    data={tabs}
                    keyExtractor={(t) => t.key}
                    renderItem={({ item: tab }) => {
                        const isActive = activeTab === tab.key;
                        return (
                            <TouchableOpacity
                                style={[styles.tab, { backgroundColor: colors.card, borderColor: colors.border }, isActive && styles.activeTab]}
                                onPress={() => setActiveTab(tab.key)}
                            >
                                <Text style={[styles.tabText, { color: colors.textSecondary }, isActive && styles.activeTabText]}>
                                    {tab.label}
                                </Text>
                                <View style={[styles.tabBadge, { backgroundColor: colors.background }, isActive && styles.activeTabBadge]}>
                                    <Text style={[styles.tabBadgeText, { color: colors.textSecondary }, isActive && styles.activeTabBadgeText]}>
                                        {getTabCount(tab.key)}
                                    </Text>
                                </View>
                            </TouchableOpacity>
                        );
                    }}
                />

                {showRpcBooking && (
                    <View style={[styles.rpcCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                        <View style={styles.rpcCardHeader}>
                            <View style={styles.rpcIconContainer}>
                                <Ionicons name="airplane-outline" size={22} color="#FFFFFF" />
                            </View>
                            <View style={styles.rpcHeading}>
                                <Text style={[styles.rpcTitle, { color: colors.text }]}>RPC Training</Text>
                                <Text style={[styles.rpcSubtitle, { color: colors.textSecondary }]}>Remote Pilot Certificate</Text>
                            </View>
                            <View style={styles.rpcStatus}>
                                <Text style={styles.rpcStatusText}>CONFIRMED</Text>
                            </View>
                        </View>
                        <View style={styles.rpcDetails}>
                            <View style={styles.rpcDetailRow}>
                                <Text style={[styles.rpcDetailLabel, { color: colors.textSecondary }]}>Student</Text>
                                <Text style={[styles.rpcDetailValue, { color: colors.text }]}>{rpcBooking.userInfo?.name || "N/A"}</Text>
                            </View>
                            <View style={styles.rpcDetailRow}>
                                <Text style={[styles.rpcDetailLabel, { color: colors.textSecondary }]}>Batch</Text>
                                <Text style={[styles.rpcDetailValue, { color: colors.text }]}>
                                    {rpcBooking.slot?.batchName || rpcBooking.slot?.batchDay || "Selected batch"}
                                </Text>
                            </View>
                            <View style={styles.rpcDetailRow}>
                                <Text style={[styles.rpcDetailLabel, { color: colors.textSecondary }]}>Date</Text>
                                <Text style={[styles.rpcDetailValue, { color: colors.text }]}>{formatRpcDate(rpcBooking.slot?.batchDate)}</Text>
                            </View>
                            <View style={[styles.rpcDetailRow, styles.rpcEnrollmentRow]}>
                                <Text style={[styles.rpcDetailLabel, { color: colors.textSecondary }]}>Enrollment ID</Text>
                                <Text style={[styles.rpcDetailValue, { color: colors.text }]}>{String(rpcBooking.enrollmentId)}</Text>
                            </View>
                        </View>
                    </View>
                )}

                {loadingCourses ? (
                    <View style={{ paddingVertical: 40, alignItems: 'center' }}>
                        <ActivityIndicator size="large" color="#eab308" />
                    </View>
                ) : filteredCourses.length > 0 ? (
                    <FlatList
                        data={filteredCourses}
                        renderItem={renderCourseCard}
                        keyExtractor={item => item.id.toString()}
                        showsVerticalScrollIndicator={false}
                        contentContainerStyle={styles.coursesList}
                    />
                ) : showRpcBooking ? (
                    null
                ) : (
                    <View style={styles.emptyContainer}>
                        <Ionicons name="book-outline" size={64} color={colors.textSecondary} />
                        <Text style={[styles.emptyTitle, { color: colors.text }]}>No Courses Found</Text>
                        <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>
                            {searchQuery ? "Try adjusting your search" : "Start learning new courses today"}
                        </Text>
                    </View>
                )}
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: "#F9FAFB",
    },
    container: {
        flex: 1,
        paddingHorizontal: 16,
    },
    header: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingVertical: 16,
    },
    backButton: {
        backgroundColor: "#F3F4F6",
        padding: 8,
        borderRadius: 100,
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: "700",
        color: "#1F2937",
    },
    searchContainer: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#FFFFFF",
        borderRadius: 12,
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderWidth: 1,
        borderColor: "#E5E7EB",
        marginBottom: 16,
    },
    searchIcon: {
        marginRight: 12,
    },
    searchInput: {
        flex: 1,
        fontSize: 16,
        color: "#1F2937",
        padding: 0,
    },
    statsContainer: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginBottom: 16,
    },
    statCard: {
        flex: 1,
        backgroundColor: "#FFFFFF",
        borderRadius: 12,
        padding: 12,
        alignItems: "center",
        marginHorizontal: 4,
        borderWidth: 1,
        borderColor: "#E5E7EB",
    },
    statCardProgress: {
        backgroundColor: "#EEF2FF",
        borderColor: "#eab308",
    },
    statCardCompleted: {
        backgroundColor: "#ECFDF5",
        borderColor: "#10B981",
    },
    statNumber: {
        fontSize: 20,
        fontWeight: "700",
        color: "#1F2937",
        marginBottom: 4,
    },
    statLabel: {
        fontSize: 12,
        color: "#6B7280",
    },
    tabsContainer: {
        marginBottom: 16,
        height: 44,
        flexGrow: 0,
        flexShrink: 0,
    },
    tab: {
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 16,
        paddingVertical: 8,
        backgroundColor: "#FFFFFF",
        borderRadius: 20,
        marginRight: 8,
        borderWidth: 1,
        borderColor: "#E5E7EB",
    },
    activeTab: {
        backgroundColor: "#eab308",
        borderColor: "#eab308",
    },
    tabText: {
        fontSize: 14,
        color: "#6B7280",
        marginRight: 6,
    },
    activeTabText: {
        color: "#FFFFFF",
    },
    tabBadge: {
        backgroundColor: "#F3F4F6",
        borderRadius: 12,
        paddingHorizontal: 6,
        paddingVertical: 2,
    },
    activeTabBadge: {
        backgroundColor: "rgba(255, 255, 255, 0.3)",
    },
    tabBadgeText: {
        fontSize: 12,
        fontWeight: "600",
        color: "#6B7280",
    },
    activeTabBadgeText: {
        color: "#FFFFFF",
    },
    coursesList: {
        paddingBottom: 20,
    },
    courseCard: {
        backgroundColor: "#FFFFFF",
        borderRadius: 16,
        marginBottom: 16,
        overflow: "hidden",
        borderWidth: 1,
        borderColor: "#E5E7EB",
    },
    rpcCard: {
        borderRadius: 16,
        marginBottom: 16,
        padding: 16,
        borderWidth: 1,
    },
    rpcCardHeader: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 16,
    },
    rpcIconContainer: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: "#4F46E5",
        alignItems: "center",
        justifyContent: "center",
    },
    rpcHeading: {
        flex: 1,
        marginLeft: 12,
    },
    rpcTitle: {
        fontSize: 17,
        fontWeight: "700",
    },
    rpcSubtitle: {
        fontSize: 12,
        marginTop: 3,
    },
    rpcStatus: {
        backgroundColor: "#D1FAE5",
        borderRadius: 12,
        paddingHorizontal: 9,
        paddingVertical: 5,
    },
    rpcStatusText: {
        color: "#047857",
        fontSize: 10,
        fontWeight: "700",
    },
    rpcDetails: {
        borderTopWidth: 1,
        borderTopColor: "#E5E7EB",
        paddingTop: 12,
    },
    rpcDetailRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 10,
    },
    rpcEnrollmentRow: {
        marginBottom: 0,
    },
    rpcDetailLabel: {
        fontSize: 13,
    },
    rpcDetailValue: {
        flex: 1,
        fontSize: 13,
        fontWeight: "600",
        textAlign: "right",
        marginLeft: 12,
    },
    courseImage: {
        width: "100%",
        height: 160,
        backgroundColor: "#F3F4F6",
    },
    progressBadge: {
        position: "absolute",
        top: 12,
        right: 12,
        backgroundColor: "#eab308",
        paddingHorizontal: 12,
        paddingVertical: 4,
        borderRadius: 20,
        flexDirection: "row",
        alignItems: "center",
        gap: 4,
    },
    completedBadge: {
        backgroundColor: "#10B981",
    },
    progressText: {
        color: "#FFFFFF",
        fontSize: 12,
        fontWeight: "600",
    },
    courseContent: {
        padding: 16,
    },
    courseHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 8,
    },
    statusChip: {
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 12,
    },
    categoryText: {
        fontSize: 11,
        fontWeight: "700",
    },
    ratingContainer: {
        flexDirection: "row",
        alignItems: "center",
    },
    ratingText: {
        fontSize: 14,
        fontWeight: "600",
        color: "#1F2937",
        marginLeft: 4,
    },
    courseTitle: {
        fontSize: 18,
        fontWeight: "600",
        color: "#1F2937",
        marginBottom: 10,
    },
    courseStats: {
        flexDirection: "row",
        marginBottom: 12,
        gap: 16,
    },
    statItem: {
        flexDirection: "row",
        alignItems: "center",
    },
    statText: {
        fontSize: 12,
        color: "#6B7280",
        marginLeft: 4,
    },
    progressBarContainer: {
        height: 6,
        backgroundColor: "#E5E7EB",
        borderRadius: 3,
        marginBottom: 12,
        overflow: "hidden",
    },
    progressBar: {
        height: "100%",
        backgroundColor: "#eab308",
        borderRadius: 3,
    },
    courseFooter: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },
    enrollmentIdText: {
        fontSize: 13,
        fontWeight: "600",
        color: "#9CA3AF",
    },
    continueButton: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#eab308",
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        gap: 6,
    },
    continueButtonText: {
        color: "#FFFFFF",
        fontSize: 14,
        fontWeight: "600",
    },
    emptyContainer: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        paddingVertical: 60,
    },
    emptyTitle: {
        fontSize: 20,
        fontWeight: "600",
        color: "#1F2937",
        marginTop: 16,
    },
    emptySubtitle: {
        fontSize: 14,
        color: "#6B7280",
        marginTop: 8,
    },
});
