import { Ionicons } from "@expo/vector-icons";
import { ScrollView, Text, View, TouchableOpacity, StyleSheet, Dimensions, Share, Linking, ActivityIndicator, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { LinearGradient } from 'expo-linear-gradient';
import { useMemo, useState, useEffect, useCallback } from "react";
import { useSelector } from "react-redux";
import { getMyCertificates } from "../../service/courseApi";
import { useTheme } from "../../contexts/ThemeContext";
import { File, Directory, Paths } from "expo-file-system";
import * as Sharing from "expo-sharing";
import { Analytics } from "../../service/analytics";

const { width } = Dimensions.get('window');

export default function CertificationScreen() {
    const navigation = useNavigation();
    const currentUser = useSelector((state) => state.auth.user);
    const [certifications, setCertifications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedCourseFilter, setSelectedCourseFilter] = useState("All");
    const [downloadingId, setDownloadingId] = useState(null);
    const { isDark, colors } = useTheme();
    const handleBackPress = () => {
        navigation.goBack();
    };

    const loadCertificates = useCallback(async () => {
        if (!currentUser?.id) {
            setLoading(false);
            return;
        }

        setLoading(true);

        try {
            const data = await getMyCertificates(currentUser.id);
            setCertifications(data);

            Analytics.logEvent("certificates_loaded", {
                certificate_count: data?.length || 0,
            });
        } catch (error) {
            Analytics.logEvent("certificates_load_failed");
        } finally {
            setLoading(false);
        }
    }, [currentUser?.id]);

    useEffect(() => {
        loadCertificates();
    }, [loadCertificates]);

    const courseOptions = useMemo(
        () => ["All", ...new Set(certifications.map((cert) => cert.courseName))],
        [certifications]
    );

    const filteredCertifications = useMemo(() => {
        return certifications.filter((cert) =>
            selectedCourseFilter === "All" || cert.courseName === selectedCourseFilter
        );
    }, [certifications, selectedCourseFilter]);

    const handleShare = async (cert) => {
        try {
            Analytics.logButton("share_certificate", {
                course_name: cert.courseName,
            });

            await Share.share({
                message: `I earned a certificate in ${cert.courseName} from Vayuratha! 🎓`,
                title: cert.courseName,
            });
        } catch (error) {
            Analytics.logEvent("certificate_share_failed");
        }
    };

    const handleViewCertificate = (cert) => {
        if (cert.certificateUrl) {
            Analytics.logEvent("certificate_view", {
                course_name: cert.courseName,
            });

            Linking.openURL(cert.certificateUrl).catch(() => {
                Alert.alert("Error", "Could not open certificate link.");
                Analytics.logEvent("certificate_view_failed");
            });
        }
    };

    const handleDownloadCertificate = async (cert) => {
        if (!cert.certificateUrl) return;

        Analytics.logButton("download_certificate", {
            course_name: cert.courseName,
        });

        setDownloadingId(cert.enrollmentId);

        try {
            const certsDir = new Directory(Paths.document, "certificates");

            if (!certsDir.exists) {
                certsDir.create({ intermediates: true });
            }

            // staff can add an RPC certificate as a photo
            const photo = /\.(png|jpe?g)(?:\?|$)/i.exec(cert.certificateUrl)?.[1].toLowerCase();
            const fileName = `${cert.enrollmentId}_${cert.courseName.replace(/[^\w]+/g, "_")}.${photo || "pdf"}`;

            const output = await File.downloadFileAsync(
                cert.certificateUrl,
                certsDir,
                { newFileName: fileName, idempotent: true }
            );

            if (output?.exists) {
                Analytics.logEvent("certificate_download_success", {
                    course_name: cert.courseName,
                });

                const isAvailable = await Sharing.isAvailableAsync();

                if (isAvailable) {
                    await Sharing.shareAsync(output.uri, {
                        mimeType: photo ? `image/${photo === "png" ? "png" : "jpeg"}` : "application/pdf",
                        dialogTitle: "Save or Share Certificate",
                        UTI: photo ? "public.image" : "com.adobe.pdf",
                    });
                } else {
                    Alert.alert("Downloaded", `Certificate saved to ${output.uri}`);
                }
            } else {
                Analytics.logEvent("certificate_download_failed");
                Alert.alert("Error", "Failed to download certificate.");
            }
        } catch (error) {
            Analytics.logEvent("certificate_download_failed");
            Alert.alert("Error", "Could not download the certificate. Please try again.");
        } finally {
            setDownloadingId(null);
        }
    };

    useEffect(() => {
        Analytics.logScreen("certification_screen");
    }, []);

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
            <View style={styles.gradientBackground}>
                <ScrollView
                    contentContainerStyle={styles.scrollContent}
                    showsVerticalScrollIndicator={false}
                >
                    <View style={styles.header}>
                        <TouchableOpacity
                            style={[styles.backButton, { backgroundColor: colors.card }]}
                            onPress={handleBackPress}
                            activeOpacity={0.7}
                        >
                            <Ionicons name="chevron-back" size={28} color={colors.text} />
                        </TouchableOpacity>
                        <View style={styles.headerTitleContainer}>
                            <Text style={[styles.headerTitle, { color: colors.text }]}>My Certifications</Text>
                            <View style={styles.headerBadge}>
                                <Text style={styles.headerBadgeText}>{certifications.length}</Text>
                            </View>
                        </View>
                        <View style={{ width: 44 }} />
                    </View>

                    <View style={styles.statsContainer}>
                        <View style={styles.statsCard}>
                            <LinearGradient
                                colors={['#eab308', '#eab308']}
                                style={styles.statsGradient}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 1 }}
                            >
                                <View style={styles.statsIconContainer}>
                                    <Ionicons name="ribbon-outline" size={22} color="#fff" />
                                </View>
                                <Text style={styles.statsNumber}>{certifications.length}</Text>
                                <Text style={styles.statsLabel}>Total Certificates</Text>
                            </LinearGradient>
                        </View>
                    </View>

                    {courseOptions.length > 2 && (
                        <View style={styles.filterRow}>
                            {courseOptions.map((option) => {
                                const selected = selectedCourseFilter === option;
                                return (
                                    <TouchableOpacity
                                        key={option}
                                        style={[styles.chip, { backgroundColor: colors.card, borderColor: colors.border }, selected && styles.activeChip]}
                                        onPress={() => setSelectedCourseFilter(option)}
                                    >
                                        <Text style={[styles.chipText, { color: colors.textSecondary }, selected && styles.activeChipText]} numberOfLines={1}>
                                            {option}
                                        </Text>
                                    </TouchableOpacity>
                                );
                            })}
                        </View>
                    )}
                    {loading ? (
                        <View style={{ paddingVertical: 60, alignItems: 'center' }}>
                            <ActivityIndicator size="large" color="#eab308" />
                        </View>
                    ) : filteredCertifications.length > 0 ? (
                        <View style={styles.certificationsList}>
                            {filteredCertifications.map((cert) => (
                                <TouchableOpacity
                                    key={cert.enrollmentId}
                                    style={styles.certCard}
                                    activeOpacity={0.8}
                                    onPress={() => handleViewCertificate(cert)}
                                >
                                    <View style={[styles.certGradient, { backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1 }]}>
                                        <View style={styles.certHeader}>
                                            <View style={[styles.iconWrapper, { backgroundColor: isDark ? 'rgba(234,179,8,0.15)' : '#FEF3C7' }]}>
                                                <Ionicons name="ribbon" size={30} color="#eab308" />
                                            </View>
                                            <View style={styles.certMeta}>
                                                <Text style={[styles.certTitle, { color: colors.text }]}>{cert.courseName}</Text>
                                                <Text style={[styles.certIssuer, { color: colors.textSecondary }]}>{cert.courseCode === "RPC" ? "Added by Vayuratha" : "Vayuratha Private Limited"}</Text>
                                            </View>
                                        </View>

                                        <View style={styles.certDetails}>
                                            <View style={styles.detailItem}>
                                                <Ionicons name="calendar-outline" size={16} color={colors.textSecondary} />
                                                <Text style={[styles.detailText, { color: colors.textSecondary }]}>
                                                    {cert.courseCode === "RPC" ? "Added" : "Completed"}: {cert.completedAt ? new Date(cert.completedAt).toLocaleDateString("en-IN") : "-"}
                                                </Text>
                                            </View>
                                            <View style={styles.detailItem}>
                                                <Ionicons name="id-card-outline" size={16} color={colors.textSecondary} />
                                                <Text style={[styles.detailText, { color: colors.textSecondary }]}>ID: {cert.enrollmentId}</Text>
                                            </View>
                                        </View>

                                        <View style={[styles.certFooter, { borderTopColor: colors.border }]}>
                                            <TouchableOpacity style={styles.verifyButton} onPress={() => handleDownloadCertificate(cert)} disabled={downloadingId === cert.enrollmentId}>
                                                {downloadingId === cert.enrollmentId ? (
                                                    <ActivityIndicator size="small" color="#4CAF50" />
                                                ) : (
                                                    <>
                                                        <Ionicons name="download-outline" size={16} color="#4CAF50" />
                                                        <Text style={styles.verifyText}>Download</Text>
                                                    </>
                                                )}
                                            </TouchableOpacity>
                                            <TouchableOpacity style={[styles.shareButton, { backgroundColor: colors.background }]} onPress={() => handleShare(cert)}>
                                                <Ionicons name="share-social-outline" size={18} color="#eab308" />
                                            </TouchableOpacity>
                                        </View>
                                    </View>
                                </TouchableOpacity>
                            ))}
                        </View>
                    ) : (
                        <View style={styles.emptyState}>
                            <Ionicons name="ribbon-outline" size={64} color={colors.textSecondary} />
                            <Text style={[styles.emptyTitle, { color: colors.text }]}>No Certificates Yet</Text>
                            <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>
                                Complete a course to earn your first certificate
                            </Text>
                        </View>
                    )}
                </ScrollView>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    gradientBackground: { flex: 1 },
    scrollContent: { paddingHorizontal: 20, paddingBottom: 40 },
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
    statsContainer: {
        marginBottom: 20,
    },
    statsCard: {
        borderRadius: 16,
        overflow: 'hidden',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 4,
    },
    statsGradient: {
        padding: 18,
        alignItems: 'center',
    },
    statsIconContainer: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'rgba(255,255,255,0.2)',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 6,
    },
    statsNumber: {
        fontSize: 26,
        fontWeight: '700',
        color: '#fff',
    },
    statsLabel: {
        fontSize: 13,
        color: 'rgba(255,255,255,0.9)',
        fontWeight: '500',
    },
    filterRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        marginBottom: 16,
    },
    chip: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: '#E5E7EB',
        backgroundColor: '#fff',
        marginRight: 8,
        marginBottom: 8,
        maxWidth: width * 0.6,
    },
    activeChip: {
        backgroundColor: '#eab308',
        borderColor: '#eab308',
    },
    chipText: {
        color: '#666',
        fontWeight: '500',
        fontSize: 13,
    },
    activeChipText: {
        color: '#fff',
        fontWeight: '600',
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
        backgroundColor: '#FEF3C7',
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
    certDetails: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 20,
        marginBottom: 12,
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
    emptyState: {
        alignItems: 'center',
        paddingVertical: 60,
    },
    emptyTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: '#1F2937',
        marginTop: 16,
    },
    emptySubtitle: {
        fontSize: 14,
        color: '#6B7280',
        marginTop: 4,
        textAlign: 'center',
        paddingHorizontal: 30,
    },
});
