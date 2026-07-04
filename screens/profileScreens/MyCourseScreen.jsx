import { Ionicons } from "@expo/vector-icons";
import {
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
    Image,
    TextInput,
    FlatList,
    Dimensions
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useState } from "react";
import { useNavigation } from "@react-navigation/native";

const { width } = Dimensions.get("window");

export default function MyCourseScreen() {
    const [searchQuery, setSearchQuery] = useState("");
    const [activeTab, setActiveTab] = useState("all");
    const courses = [
        {
            id: "1",
            title: "React Native Masterclass",
            instructor: "John Doe",
            rating: 4.8,
            students: 1234,
            price: "$49.99",
            image: "https://via.placeholder.com/300x200",
            progress: 75,
            category: "Development",
            duration: "12 hours",
            lectures: 45
        },
        {
            id: "2",
            title: "UI/UX Design Fundamentals",
            instructor: "Jane Smith",
            rating: 4.9,
            students: 856,
            price: "$39.99",
            image: "https://via.placeholder.com/300x200",
            progress: 40,
            category: "Design",
            duration: "8 hours",
            lectures: 32
        },
        {
            id: "3",
            title: "Python for Data Science",
            instructor: "Bob Johnson",
            rating: 4.7,
            students: 2100,
            price: "$59.99",
            image: "https://via.placeholder.com/300x200",
            progress: 0,
            category: "Development",
            duration: "15 hours",
            lectures: 60
        },
        {
            id: "4",
            title: "Digital Marketing Mastery",
            instructor: "Alice Williams",
            rating: 4.6,
            students: 1567,
            price: "$44.99",
            image: "https://via.placeholder.com/300x200",
            progress: 100,
            category: "Marketing",
            duration: "10 hours",
            lectures: 40
        }
    ];

    const navigation = useNavigation()

    const filteredCourses = courses.filter(course => {
        const matchesSearch = course.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            course.instructor.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesTab = activeTab === "all" ||
            (activeTab === "progress" && course.progress && course.progress > 0 && course.progress < 100) ||
            (activeTab === "completed" && course.progress === 100) ||
            (activeTab === "not-started" && course.progress === 0);
        return matchesSearch && matchesTab;
    });

    const renderCourseCard = ({ item }) => (
        <TouchableOpacity style={styles.courseCard}>
            <Image source={{ uri: item.image }} style={styles.courseImage} />

            {/* Progress Badge */}
            {item.progress !== undefined && item.progress > 0 && item.progress < 100 && (
                <View style={styles.progressBadge}>
                    <Text style={styles.progressText}>{item.progress}%</Text>
                </View>
            )}
            {item.progress === 100 && (
                <View style={[styles.progressBadge, styles.completedBadge]}>
                    <Ionicons name="checkmark-circle" size={16} color="#FFFFFF" />
                    <Text style={styles.progressText}>Completed</Text>
                </View>
            )}

            <View style={styles.courseContent}>
                <View style={styles.courseHeader}>
                    <Text style={styles.categoryText}>{item.category}</Text>
                    <View style={styles.ratingContainer}>
                        <Ionicons name="star" size={16} color="#FBBF24" />
                        <Text style={styles.ratingText}>{item.rating}</Text>
                    </View>
                </View>

                <Text style={styles.courseTitle} numberOfLines={2}>
                    {item.title}
                </Text>

                <View style={styles.instructorContainer}>
                    <Ionicons name="person-outline" size={14} color="#6B7280" />
                    <Text style={styles.instructorText}>{item.instructor}</Text>
                </View>

                <View style={styles.courseStats}>
                    <View style={styles.statItem}>
                        <Ionicons name="time-outline" size={14} color="#6B7280" />
                        <Text style={styles.statText}>{item.duration}</Text>
                    </View>
                    <View style={styles.statItem}>
                        <Ionicons name="play-circle-outline" size={14} color="#6B7280" />
                        <Text style={styles.statText}>{item.lectures} lectures</Text>
                    </View>
                    <View style={styles.statItem}>
                        <Ionicons name="people-outline" size={14} color="#6B7280" />
                        <Text style={styles.statText}>{item.students}</Text>
                    </View>
                </View>

                {/* Progress Bar */}
                {item.progress !== undefined && item.progress > 0 && item.progress < 100 && (
                    <View style={styles.progressBarContainer}>
                        <View style={[styles.progressBar, { width: `${item.progress}%` }]} />
                    </View>
                )}

                <View style={styles.courseFooter}>
                    <Text style={styles.priceText}>{item.price}</Text>
                    <TouchableOpacity style={styles.continueButton}>
                        <Text style={styles.continueButtonText}>
                            {item.progress === 0 ? "Start Course" :
                                item.progress === 100 ? "Review" : "Continue"}
                        </Text>
                        <Ionicons
                            name={item.progress === 0 ? "play-circle-outline" :
                                item.progress === 100 ? "refresh-outline" : "arrow-forward"}
                            size={18}
                            color="#FFFFFF"
                        />
                    </TouchableOpacity>
                </View>
            </View>
        </TouchableOpacity>
    );

    const getTabCount = (tab) => {
        if (tab === "all") return courses.length;
        if (tab === "progress") return courses.filter(c => c.progress && c.progress > 0 && c.progress < 100).length;
        if (tab === "completed") return courses.filter(c => c.progress === 100).length;
        if (tab === "not-started") return courses.filter(c => c.progress === 0).length;
        return 0;
    };

    return (
        <SafeAreaView style={styles.safeArea}>
            <View style={styles.container}>
                {/* Header */}
                <View style={styles.header}>
                    <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
                        <Ionicons name="chevron-back" size={26} color="#1F2937" />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>My Courses</Text>
                    <TouchableOpacity style={styles.optionsButton}>
                        <Ionicons name="options-outline" size={26} color="#1F2937" />
                    </TouchableOpacity>
                </View>

                {/* Search Bar */}
                <View style={styles.searchContainer}>
                    <Ionicons name="search-outline" size={20} color="#9CA3AF" style={styles.searchIcon} />
                    <TextInput
                        style={styles.searchInput}
                        placeholder="Search your courses..."
                        placeholderTextColor="#9CA3AF"
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                    />
                    {searchQuery.length > 0 && (
                        <TouchableOpacity onPress={() => setSearchQuery("")}>
                            <Ionicons name="close-circle" size={20} color="#9CA3AF" />
                        </TouchableOpacity>
                    )}
                </View>

                {/* Stats Cards */}
                <View style={styles.statsContainer}>
                    <View style={styles.statCard}>
                        <Text style={styles.statNumber}>{courses.length}</Text>
                        <Text style={styles.statLabel}>Total Courses</Text>
                    </View>
                    <View style={[styles.statCard, styles.statCardProgress]}>
                        <Text style={styles.statNumber}>
                            {courses.filter(c => c.progress && c.progress > 0 && c.progress < 100).length}
                        </Text>
                        <Text style={styles.statLabel}>In Progress</Text>
                    </View>
                    <View style={[styles.statCard, styles.statCardCompleted]}>
                        <Text style={styles.statNumber}>
                            {courses.filter(c => c.progress === 100).length}
                        </Text>
                        <Text style={styles.statLabel}>Completed</Text>
                    </View>
                </View>

                {/* Filter Tabs */}
                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    style={styles.tabsContainer}
                >
                    {/* {["all", "progress", "completed", "not-started"].map((tab) => (
                        <TouchableOpacity
                            key={tab}
                            style={[
                                styles.tab,
                                activeTab === tab && styles.activeTab
                            ]}
                            onPress={() => setActiveTab(tab)}
                        >
                            <Text style={[
                                styles.tabText,
                                activeTab === tab && styles.activeTabText
                            ]}>
                                {tab.charAt(0).toUpperCase() + tab.slice(1).replace("-", " ")}
                            </Text>
                            <View style={[
                                styles.tabBadge,
                                activeTab === tab && styles.activeTabBadge
                            ]}>
                                <Text style={[
                                    styles.tabBadgeText,
                                    activeTab === tab && styles.activeTabBadgeText
                                ]}>
                                    {getTabCount(tab)}
                                </Text>
                            </View>
                        </TouchableOpacity>
                    ))} */}
                </ScrollView>

                {/* Course List */}
                {filteredCourses.length > 0 ? (
                    <FlatList
                        data={filteredCourses}
                        renderItem={renderCourseCard}
                        keyExtractor={item => item.id}
                        showsVerticalScrollIndicator={false}
                        contentContainerStyle={styles.coursesList}
                    />
                ) : (
                    <View style={styles.emptyContainer}>
                        <Ionicons name="book-outline" size={64} color="#D1D5DB" />
                        <Text style={styles.emptyTitle}>No Courses Found</Text>
                        <Text style={styles.emptySubtitle}>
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
    optionsButton: {
        padding: 4,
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
        marginBottom: 20,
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
    courseImage: {
        width: "100%",
        height: 160,
        resizeMode: "cover",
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
    },
    completedBadge: {
        backgroundColor: "#10B981",
    },
    progressText: {
        color: "#FFFFFF",
        fontSize: 12,
        fontWeight: "600",
        marginLeft: 4,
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
    categoryText: {
        fontSize: 12,
        color: "#eab308",
        fontWeight: "600",
        backgroundColor: "#EEF2FF",
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 12,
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
        marginBottom: 8,
    },
    instructorContainer: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 12,
    },
    instructorText: {
        fontSize: 14,
        color: "#6B7280",
        marginLeft: 6,
    },
    courseStats: {
        flexDirection: "row",
        marginBottom: 12,
    },
    statItem: {
        flexDirection: "row",
        alignItems: "center",
        marginRight: 16,
    },
    statText: {
        fontSize: 12,
        color: "#6B7280",
        marginLeft: 4,
    },
    progressBarContainer: {
        height: 4,
        backgroundColor: "#E5E7EB",
        borderRadius: 2,
        marginBottom: 12,
        overflow: "hidden",
    },
    progressBar: {
        height: "100%",
        backgroundColor: "#eab308",
        borderRadius: 2,
    },
    courseFooter: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },
    priceText: {
        fontSize: 18,
        fontWeight: "700",
        color: "#1F2937",
    },
    continueButton: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#eab308",
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
    },
    continueButtonText: {
        color: "#FFFFFF",
        fontSize: 14,
        fontWeight: "600",
        marginRight: 6,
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