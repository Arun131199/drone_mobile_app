import { Ionicons } from "@expo/vector-icons";
import { ScrollView, Text, View, TouchableOpacity, StyleSheet, Dimensions, Image, Modal } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { LinearGradient } from 'expo-linear-gradient';
import { useMemo, useState } from "react";

const { width } = Dimensions.get('window');

const certifications = [
    {
        id: 1,
        title: "React Native Developer",
        issuer: "Meta",
        date: "Jan 2024",
        credentialId: "RN-2024-001",
        icon: "logo-react",
        color: "#61DAFB",
        level: "Advanced",
        skills: ["React", "Native", "JavaScript"],
        completionStatus: "Completed"
    },
    {
        id: 2,
        title: "Full Stack Web Development",
        issuer: "Google",
        date: "Dec 2023",
        credentialId: "FS-2023-089",
        icon: "logo-google",
        color: "#4285F4",
        level: "Intermediate",
        skills: ["Node.js", "React", "MongoDB"],
        completionStatus: "In Progress"
    },
    {
        id: 3,
        title: "UI/UX Design Fundamentals",
        issuer: "Figma",
        date: "Nov 2023",
        credentialId: "UX-2023-045",
        icon: "logo-figma",
        color: "#A259FF",
        level: "Beginner",
        skills: ["Figma", "Design", "Prototyping"],
        completionStatus: "Upcoming"
    },
    {
        id: 4,
        title: "Python for Data Science",
        issuer: "IBM",
        date: "Oct 2023",
        credentialId: "PY-2023-123",
        icon: "logo-python",
        color: "#3776AB",
        level: "Advanced",
        skills: ["Python", "Pandas", "NumPy"],
        completionStatus: "Completed"
    },
    {
        id: 5,
        title: "AWS Cloud Practitioner",
        issuer: "Amazon",
        date: "Sep 2023",
        credentialId: "AWS-2023-067",
        icon: "logo-amazon",
        color: "#FF9900",
        level: "Intermediate",
        skills: ["AWS", "Cloud", "DevOps"],
        completionStatus: "In Progress"
    },
];

export default function CertificationScreen() {
    const navigation = useNavigation();
    const [filterModalVisible, setFilterModalVisible] = useState(false);
    const [selectedCompletionFilter, setSelectedCompletionFilter] = useState("All");
    const [selectedCourseFilter, setSelectedCourseFilter] = useState("All");
    const [selectedLevelFilter, setSelectedLevelFilter] = useState("All");

    const handleBackPress = () => {
        navigation.goBack();
    };

    const getLevelColor = (level) => {
        switch (level) {
            case 'Advanced': return '#4CAF50';
            case 'Intermediate': return '#FF9800';
            case 'Beginner': return '#2196F3';
            default: return '#666';
        }
    };

    const getLevelIcon = (level) => {
        switch (level) {
            case 'Advanced': return 'trophy-outline';
            case 'Intermediate': return 'star-outline';
            case 'Beginner': return 'school-outline';
            default: return 'help-outline';
        }
    };

    const completionOptions = ["All", "Completed", "In Progress", "Upcoming"];
    const levelOptions = ["All", "Advanced", "Intermediate", "Beginner"];
    const courseOptions = useMemo(() => ["All", ...new Set(certifications.map((cert) => cert.title))], []);

    const filteredCertifications = useMemo(() => {
        return certifications.filter((cert) => {
            const matchesCompletion = selectedCompletionFilter === "All" || cert.completionStatus === selectedCompletionFilter;
            const matchesCourse = selectedCourseFilter === "All" || cert.title === selectedCourseFilter;
            const matchesLevel = selectedLevelFilter === "All" || cert.level === selectedLevelFilter;
            return matchesCompletion && matchesCourse && matchesLevel;
        });
    }, [selectedCompletionFilter, selectedCourseFilter, selectedLevelFilter]);

    const activeFilterCount = [selectedCompletionFilter !== "All", selectedCourseFilter !== "All", selectedLevelFilter !== "All"].filter(Boolean).length;

    const resetFilters = () => {
        setSelectedCompletionFilter("All");
        setSelectedCourseFilter("All");
        setSelectedLevelFilter("All");
    };

    return (
        <SafeAreaView style={styles.container}>
            <LinearGradient
                colors={['#f8f9fa', '#e8edf5']}
                style={styles.gradientBackground}
            >
                <ScrollView
                    contentContainerStyle={styles.scrollContent}
                    showsVerticalScrollIndicator={false}
                >
                    {/* Header */}
                    <View style={styles.header}>
                        <TouchableOpacity
                            style={styles.backButton}
                            onPress={handleBackPress}
                            activeOpacity={0.7}
                        >
                            <Ionicons name="chevron-back" size={28} color="#1a1a1a" />
                        </TouchableOpacity>
                        <View style={styles.headerTitleContainer}>
                            <Text style={styles.headerTitle}>My Certifications</Text>
                            <View style={styles.headerBadge}>
                                <Text style={styles.headerBadgeText}>{certifications.length}</Text>
                            </View>
                        </View>
                        <TouchableOpacity style={styles.filterButton} onPress={() => setFilterModalVisible(true)}>
                            <Ionicons name="options-outline" size={24} color="#1a1a1a" />
                        </TouchableOpacity>
                    </View>

                    {/* Stats Cards */}
                    <View style={styles.statsContainer}>
                        <View style={styles.statsCard}>
                            <LinearGradient
                                colors={['#eab308', '#764ba2']}
                                style={styles.statsGradient}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 1 }}
                            >
                                <View style={styles.statsIconContainer}>
                                    <Ionicons name="ribbon-outline" size={22} color="#fff" />
                                </View>
                                <Text style={styles.statsNumber}>{certifications.length}</Text>
                                <Text style={styles.statsLabel}>Total Certifications</Text>
                            </LinearGradient>
                        </View>

                        <View style={styles.statsCard}>
                            <LinearGradient
                                colors={['#f093fb', '#f5576c']}
                                style={styles.statsGradient}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 1 }}
                            >
                                <View style={styles.statsIconContainer}>
                                    <Ionicons name="trophy-outline" size={22} color="#fff" />
                                </View>
                                <Text style={styles.statsNumber}>3</Text>
                                <Text style={styles.statsLabel}>Advanced Level</Text>
                            </LinearGradient>
                        </View>
                    </View>

                    <View style={{ margin: 10 }}>
                        <View style={{ display: "flex", flexDirection: "row", gap: 12, }}>
                            <Ionicons name="filter" size={20} color={"#eab308"} />
                            <Text style={{}}>Applied Filter</Text>
                        </View>
                        <View>

                        </View>
                    </View>

                    {/* Certification Cards */}
                    <View style={styles.certificationsList}>
                        {filteredCertifications.map((cert, index) => (
                            <TouchableOpacity
                                key={cert.id}
                                style={styles.certCard}
                                activeOpacity={0.8}
                                onPress={() => { }}
                            >
                                <LinearGradient
                                    colors={['#ffffff', '#f8f9fa']}
                                    style={styles.certGradient}
                                    start={{ x: 0, y: 0 }}
                                    end={{ x: 1, y: 1 }}
                                >
                                    <View style={styles.certHeader}>
                                        <View style={[styles.iconWrapper, { backgroundColor: `${cert.color}15` }]}>
                                            <Ionicons name={cert.icon} size={30} color={cert.color} />
                                        </View>
                                        <View style={styles.certMeta}>
                                            <Text style={styles.certTitle}>{cert.title}</Text>
                                            <Text style={styles.certIssuer}>{cert.issuer}</Text>
                                        </View>
                                        <View style={[styles.levelBadge, { backgroundColor: `${getLevelColor(cert.level)}15` }]}>
                                            <Ionicons name={getLevelIcon(cert.level)} size={12} color={getLevelColor(cert.level)} />
                                            <Text style={[styles.levelText, { color: getLevelColor(cert.level) }]}>
                                                {cert.level}
                                            </Text>
                                        </View>
                                    </View>

                                    <View style={styles.certDetails}>
                                        <View style={styles.detailItem}>
                                            <Ionicons name="calendar-outline" size={16} color="#666" />
                                            <Text style={styles.detailText}>Issued: {cert.date}</Text>
                                        </View>
                                        <View style={styles.detailItem}>
                                            <Ionicons name="id-card-outline" size={16} color="#666" />
                                            <Text style={styles.detailText}>ID: {cert.credentialId}</Text>
                                        </View>
                                    </View>

                                    <View style={styles.skillsContainer}>
                                        {cert.skills.map((skill, idx) => (
                                            <View key={idx} style={styles.skillTag}>
                                                <Text style={styles.skillText}>{skill}</Text>
                                            </View>
                                        ))}
                                    </View>

                                    <View style={styles.certFooter}>
                                        <TouchableOpacity style={styles.verifyButton}>
                                            <Ionicons name="checkmark-circle" size={16} color="#4CAF50" />
                                            <Text style={styles.verifyText}>Verified</Text>
                                        </TouchableOpacity>
                                        <TouchableOpacity style={styles.shareButton}>
                                            <Ionicons name="share-social-outline" size={18} color="#eab308" />
                                        </TouchableOpacity>
                                    </View>
                                </LinearGradient>
                            </TouchableOpacity>
                        ))}
                    </View>


                    {/* Achievement Section */}
                    <View style={styles.achievementSection}>
                        <Text style={styles.achievementTitle}>🏆 Recent Achievements</Text>
                        <View style={styles.achievementGrid}>
                            <View style={styles.achievementItem}>
                                <View style={styles.achievementIcon}>
                                    <Ionicons name="star" size={24} color="#FFD700" />
                                </View>
                                <Text style={styles.achievementName}>Top Performer</Text>
                            </View>
                            <View style={styles.achievementItem}>
                                <View style={styles.achievementIcon}>
                                    <Ionicons name="flash" size={24} color="#FF6B6B" />
                                </View>
                                <Text style={styles.achievementName}>Fast Learner</Text>
                            </View>
                            <View style={styles.achievementItem}>
                                <View style={styles.achievementIcon}>
                                    <Ionicons name="bulb" size={24} color="#FFA500" />
                                </View>
                                <Text style={styles.achievementName}>Innovator</Text>
                            </View>
                        </View>
                    </View>
                </ScrollView>
            </LinearGradient>
            <Modal
                visible={filterModalVisible}
                transparent
                animationType="slide"
                onRequestClose={() => setFilterModalVisible(false)}
            >
                <View style={styles.modalOverlay}>

                    <TouchableOpacity
                        style={{ flex: 1 }}
                        activeOpacity={1}
                        onPress={() => setFilterModalVisible(false)}
                    />

                    <View style={styles.bottomSheet}>

                        <View style={styles.dragHandle} />

                        <View style={styles.modalHeader}>

                            <Text style={styles.modalTitle}>
                                Filter Courses
                            </Text>

                            <TouchableOpacity
                                style={styles.closeButton}
                                onPress={() => setFilterModalVisible(false)}
                            >
                                <Ionicons
                                    name="close"
                                    size={22}
                                    color="#374151"
                                />
                            </TouchableOpacity>

                        </View>

                        <ScrollView
                            showsVerticalScrollIndicator={false}
                        >

                            {/* Completion */}

                            <View style={styles.filterCard}>

                                <Text style={styles.sectionTitle}>
                                    Completion Status
                                </Text>

                                <View style={styles.optionRow}>
                                    {completionOptions.map((option) => {
                                        const selected =
                                            selectedCompletionFilter === option;

                                        return (
                                            <TouchableOpacity
                                                key={option}
                                                style={[
                                                    styles.chip,
                                                    selected && styles.activeChip
                                                ]}
                                                onPress={() =>
                                                    setSelectedCompletionFilter(option)
                                                }
                                            >
                                                <Text
                                                    style={[
                                                        styles.chipText,
                                                        selected && styles.activeChipText
                                                    ]}
                                                >
                                                    {option}
                                                </Text>
                                            </TouchableOpacity>
                                        );
                                    })}
                                </View>

                            </View>

                            {/* Course */}

                            <View style={styles.filterCard}>

                                <Text style={styles.sectionTitle}>
                                    Course Name
                                </Text>

                                <View style={styles.optionRow}>
                                    {courseOptions.map((option) => {
                                        const selected =
                                            selectedCourseFilter === option;

                                        return (
                                            <TouchableOpacity
                                                key={option}
                                                style={[
                                                    styles.chip,
                                                    selected && styles.activeChip
                                                ]}
                                                onPress={() =>
                                                    setSelectedCourseFilter(option)
                                                }
                                            >
                                                <Text
                                                    style={[
                                                        styles.chipText,
                                                        selected && styles.activeChipText
                                                    ]}
                                                >
                                                    {option}
                                                </Text>
                                            </TouchableOpacity>
                                        );
                                    })}
                                </View>

                            </View>

                            {/* Level */}

                            <View style={styles.filterCard}>

                                <Text style={styles.sectionTitle}>
                                    Course Level
                                </Text>

                                <View style={styles.optionRow}>
                                    {levelOptions.map((option) => {
                                        const selected =
                                            selectedLevelFilter === option;

                                        return (
                                            <TouchableOpacity
                                                key={option}
                                                style={[
                                                    styles.chip,
                                                    selected && styles.activeChip
                                                ]}
                                                onPress={() =>
                                                    setSelectedLevelFilter(option)
                                                }
                                            >
                                                <Text
                                                    style={[
                                                        styles.chipText,
                                                        selected && styles.activeChipText
                                                    ]}
                                                >
                                                    {option}
                                                </Text>
                                            </TouchableOpacity>
                                        );
                                    })}
                                </View>

                            </View>

                        </ScrollView>

                        <View style={styles.footer}>

                            <TouchableOpacity
                                style={styles.resetBtn}
                                onPress={resetFilters}
                            >
                                <Ionicons
                                    name="refresh"
                                    size={18}
                                    color="#eab308"
                                />

                                <Text style={styles.resetText}>
                                    Reset
                                </Text>

                            </TouchableOpacity>

                            <TouchableOpacity
                                style={styles.applyBtn}
                                onPress={() => setFilterModalVisible(false)}
                            >
                                <Ionicons
                                    name="filter"
                                    size={18}
                                    color="#fff"
                                />

                                <Text style={styles.applyText}>
                                    Apply Filters
                                </Text>

                            </TouchableOpacity>

                        </View>

                    </View>

                </View>
            </Modal>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    gradientBackground: {
        flex: 1,
    },
    scrollContent: {
        paddingHorizontal: 20,
        paddingBottom: 40,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 16,
    },
    backButton: {
        width: 44,
        height: 44,
        borderRadius: 100,
        backgroundColor: '#fff',
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.08,
        shadowRadius: 8,
        elevation: 3,
    },
    headerTitleContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },
    headerTitle: {
        fontSize: 22,
        fontWeight: '700',
        color: '#1a1a1a',
        letterSpacing: -0.3,
    },
    headerBadge: {
        backgroundColor: '#eab308',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 20,
    },
    headerBadgeText: {
        fontSize: 12,
        color: '#fff',
        fontWeight: '600',
    },
    filterButton: {
        width: 44,
        height: 44,
        borderRadius: 100,
        backgroundColor: '#fff',
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.08,
        shadowRadius: 8,
        elevation: 3,
    },
    statsContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 24,
    },
    statsCard: {
        width: '48%',
        borderRadius: 16,
        overflow: 'hidden',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 4,
    },
    statsGradient: {
        padding: 16,
        alignItems: 'center',
    },
    statsIconContainer: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: 'rgba(255,255,255,0.2)',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 4,
    },
    statsNumber: {
        fontSize: 24,
        fontWeight: '700',
        color: '#fff',
    },
    statsLabel: {
        fontSize: 12,
        color: 'rgba(255,255,255,0.9)',
        fontWeight: '500',
    },

    activeChip: {
        backgroundColor: '#eab308',
        shadowColor: '#eab308',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 4,
    },
    activeChipText: {
        color: '#fff',
        fontWeight: '600',
        fontSize: 13,
    },
    chipText: {
        color: '#666',
        fontWeight: '500',
        fontSize: 13,
    },
    certificationsList: {
        marginBottom: 20,
    },
    certCard: {
        borderRadius: 16,
        marginBottom: 14,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.08,
        shadowRadius: 12,
        elevation: 4,
    },
    certGradient: {
        padding: 16,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: 'rgba(0,0,0,0.04)',
    },
    certHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
    },
    iconWrapper: {
        width: 50,
        height: 50,
        borderRadius: 25,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    certMeta: {
        flex: 1,
    },
    certTitle: {
        fontSize: 15,
        fontWeight: '700',
        color: '#1a1a1a',
        marginBottom: 2,
    },
    certIssuer: {
        fontSize: 13,
        color: '#666',
    },
    levelBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 12,
    },
    levelText: {
        fontSize: 10,
        fontWeight: '600',
    },
    certDetails: {
        flexDirection: 'row',
        gap: 20,
        marginBottom: 10,
    },
    detailItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    detailText: {
        fontSize: 12,
        color: '#666',
    },
    skillsContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 6,
        marginBottom: 12,
    },
    skillTag: {
        backgroundColor: '#f0f0f0',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 12,
    },
    skillText: {
        fontSize: 11,
        color: '#555',
        fontWeight: '500',
    },
    certFooter: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderTopWidth: 1,
        borderTopColor: '#f0f0f0',
        paddingTop: 12,
    },
    verifyButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    verifyText: {
        fontSize: 12,
        color: '#4CAF50',
        fontWeight: '600',
    },
    shareButton: {
        padding: 6,
        borderRadius: 8,
        backgroundColor: '#f5f5f5',
    },
    addButton: {
        borderRadius: 16,
        overflow: 'hidden',
        marginBottom: 24,
        shadowColor: '#eab308',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 12,
        elevation: 6,
    },
    addGradient: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 16,
        gap: 10,
    },
    addButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
    achievementSection: {
        backgroundColor: '#fff',
        borderRadius: 16,
        padding: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.04,
        shadowRadius: 8,
        elevation: 2,
    },
    achievementTitle: {
        fontSize: 16,
        fontWeight: '700',
        color: '#1a1a1a',
        marginBottom: 12,
    },
    achievementGrid: {
        flexDirection: 'row',
        justifyContent: 'space-around',
    },
    achievementItem: {
        alignItems: 'center',
    },
    achievementIcon: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: '#f5f5f5',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 4,
    },
    achievementName: {
        fontSize: 11,
        color: '#666',
        fontWeight: '500',
    },

    modalOverlay: {
        flex: 1,
        backgroundColor: "rgba(0,0,0,0.45)",
        justifyContent: "flex-end",
    },

    bottomSheet: {
        backgroundColor: "#fff",
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        paddingHorizontal: 20,
        paddingTop: 12,
        paddingBottom: 25,
        maxHeight: "82%",
    },

    dragHandle: {
        width: 55,
        height: 5,
        backgroundColor: "#D1D5DB",
        alignSelf: "center",
        borderRadius: 50,
        marginBottom: 18,
    },

    modalHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 20,
    },

    modalTitle: {
        fontSize: 22,
        fontWeight: "700",
        color: "#111827",
    },

    closeButton: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: "#F3F4F6",
        justifyContent: "center",
        alignItems: "center",
    },

    filterCard: {
        marginBottom: 22,
    },

    sectionTitle: {
        fontSize: 16,
        fontWeight: "700",
        color: "#111827",
        marginBottom: 12,
    },

    optionRow: {
        flexDirection: "row",
        flexWrap: "wrap",
    },

    chip: {
        paddingHorizontal: 18,
        paddingVertical: 10,
        borderRadius: 25,
        borderWidth: 1,
        borderColor: "#E5E7EB",
        backgroundColor: "#F9FAFB",
        marginRight: 10,
        marginBottom: 10,
    },

    activeChip: {
        backgroundColor: "#eab308",
        borderColor: "#eab308",
    },

    chipText: {
        color: "#374151",
        fontWeight: "500",
    },

    activeChipText: {
        color: "#fff",
        fontWeight: "700",
    },

    footer: {
        flexDirection: "row",
        marginTop: 12,
    },

    resetBtn: {
        flex: 1,
        flexDirection: "row",
        justifyContent: "center",
        alignItems: "center",
        borderWidth: 1,
        borderColor: "#eab308",
        borderRadius: 14,
        paddingVertical: 15,
        marginRight: 10,
    },

    resetText: {
        marginLeft: 6,
        color: "#eab308",
        fontWeight: "700",
    },

    applyBtn: {
        flex: 2,
        flexDirection: "row",
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "#eab308",
        borderRadius: 14,
        paddingVertical: 15,
    },

    applyText: {
        marginLeft: 6,
        color: "#fff",
        fontWeight: "700",
    },
});