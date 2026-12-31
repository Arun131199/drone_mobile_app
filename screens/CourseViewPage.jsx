import React, { useState, useRef, useEffect } from "react";
import {
    ScrollView,
    View,
    Text,
    Image,
    StyleSheet,
    TouchableOpacity,
    Animated,
    Dimensions,
    Share,
    StatusBar,
    ActivityIndicator,
    Alert,
} from "react-native";
import { useDispatch, useSelector } from "react-redux";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { toggleWishlist } from "../redux/wishlistSlice";
import { getCourseById } from "../service/courseApi";
import { mapCourseToUI } from "../utils/courseMapper";
import { Analytics } from "../service/analytics";
import { showLoginDialog } from "../components/AppDialog";
import CompanyAddress from "../components/CompanyAddress";
import { RpcTiming } from "../components/RpcTimingAndOffice";

const { width, height } = Dimensions.get("window");

const WEBSITE_URL = "https://play.google.com/store/apps/details?id=com.arun1311.vayurathaecom&pcampaignid=web_share"

export default function CourseViewPage({ route, navigation }) {
    const userId = useSelector((state) => state.auth.user?.id);
    const { data } = route.params;
    const dispatch = useDispatch();
    const insets = useSafeAreaInsets();
    const wishlistItems = useSelector((state) => state.wishlist.items || []);
    const [isExpanded, setIsExpanded] = useState(false);
    const scrollY = useRef(new Animated.Value(0)).current;
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const [getData, setData] = useState(null)
    const [loading, setLoading] = useState(false)
    const currentUser = useSelector((state) => state.auth.user);
    const isWishlisted = wishlistItems.some((item) => item.id === data.id);
    const headerOpacity = scrollY.interpolate({
        inputRange: [0, 150, 200],
        outputRange: [0, 0.5, 1],
        extrapolate: 'clamp',
    });

    const headerTranslateY = scrollY.interpolate({
        inputRange: [0, 200],
        outputRange: [-100, 0],
        extrapolate: 'clamp',
    });

    useEffect(() => {
        Animated.timing(fadeAnim, {
            toValue: 1,
            duration: 800,
            useNativeDriver: true,
        }).start();
    }, []);

    const handleShare = async () => {
        try {

            Analytics.logButton("share_course", {
                course_id: String(getData?.id || data.id),
                course_name: getData?.courseName || "unknown",
            });
            const courseLink = `${WEBSITE_URL}`
            await Share.share({
                message: `Check out this course: ${getData.courseName} - ${getData.primaryTitle}\n\n${courseLink}`,
                title: getData.courseName,
            });
        } catch (error) {
            throw new Error(error)
        }
    };

    // Not named toggleWishlist: that is the redux action this calls (same name made it call itself forever)
    const handleToggleWishlist = () => {
        Analytics.logButton(
            isWishlisted ? "remove_course_from_wishlist" : "add_course_to_wishlist",
            {
                course_id: String(getData?.id || data.id),
                course_name: getData?.courseName || "unknown",
            }
        );
        if (!userId) return;

        dispatch(toggleWishlist({
            userId,
            itemId: data.id,
            itemType: "course",
        }));
    };

    const toggleReadMore = () => {
        Analytics.logButton(isExpanded ? "read_less_course_description" : "read_more_course_description");
        setIsExpanded(!isExpanded);
    };

    // Get truncated description
    const getDescription = () => {
        // A course saved without a description must not crash the page
        const text = getData?.description || "";
        if (isExpanded || text.length <= 150) {
            return text;
        }
        return text.substring(0, 150) + "...";
    };

    const handleEnrollNow = () => {
        const selectedCourse = getData || data;
        const courseName = selectedCourse?.courseName || selectedCourse?.name || "";
        const combo = selectedCourse?.combo;
        if (!currentUser?.id) {
            showLoginDialog("Log in to book this course.", { goBack: true });
            return;
        }
        const owned = combo?.courses?.find((c) => c.owned);
        if (owned) {
            Alert.alert("Already bought", `You already have ${owned.courseName}. You can book the other course on its own.`);
            return;
        }
        if (combo && !combo.available) {
            Alert.alert("Combo not available", "One of these courses is closed now. Please choose another course.");
            return;
        }
        // A combo with RPC goes through the RPC booking: documents and RPTO first
        const isRemotePilotCourse = combo ? combo.courses.some((c) => c.rpc) : selectedCourse?.rpc;

        Analytics.logButton("enroll_now", {
            course_id: String(selectedCourse?.id || data.id),
            course_name: courseName || "unknown",
            course_price: Number(selectedCourse?.price || 0),
            currency: "INR",
        });

        navigation.navigate(isRemotePilotCourse ? "RpcBooking" : "Coursecheckout", {
            course: selectedCourse,
        });
    };

    useEffect(() => {
        const loadCourse = async () => {
            setLoading(true);

            try {
                const response = await getCourseById(data.id, currentUser?.id);
                if (!response) {
                    Alert.alert("Error", "Course not found. Please go back and try again.");
                    navigation.goBack();
                    return;
                }
                const mapped = mapCourseToUI(response);
                Analytics.logEvent("view_course", {
                    course_id: String(data.id),
                    course_name: mapped.courseName || "unknown",
                    course_price: Number(mapped.price || 0),
                });
                setData(mapped);
            } catch (error) {
                Alert.alert("Error", "Failed to load course details. Please try again.");
                navigation.goBack();
            } finally {
                setLoading(false);
            }
        };

        if (data?.id) {
            loadCourse();
        } else {
            Alert.alert("Error", "Invalid course selected.");
            navigation.goBack();
        }
    }, [data?.id, currentUser?.id]);
    useEffect(() => {
        Analytics.logScreen("course_details");
    }, []);


    const comboSaving = getData?.combo ? Number(getData.combo.separately) - Number(getData.price) : 0;

    if (loading || !getData) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={{
                    flex: 1,
                    justifyContent: "center",
                    alignItems: "center"
                }}>
                    <ActivityIndicator size="large" color="#eab308" />
                </View>
            </SafeAreaView>
        );
    }


    return (
        <SafeAreaView style={styles.container}>

            <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />
            {/* Animated Header */}
            <Animated.View style={[
                styles.header,
                {
                    opacity: headerOpacity,
                    transform: [{ translateY: headerTranslateY }],
                }
            ]}>
                <View style={styles.headerContent}>
                    <TouchableOpacity
                        onPress={() => navigation.goBack()}
                        style={styles.headerBackButton}
                        activeOpacity={0.7}
                    >
                        <Ionicons name="chevron-back" size={24} color="#FFFFFF" />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle} numberOfLines={1}>
                        {data.courseName}
                    </Text>
                    <TouchableOpacity
                        onPress={handleShare}
                        style={styles.headerShareButton}
                        activeOpacity={0.7}
                    >
                        <Ionicons name="share-outline" size={22} color="#FFFFFF" />
                    </TouchableOpacity>
                </View>
            </Animated.View>

            <Animated.ScrollView
                showsVerticalScrollIndicator={false}
                onScroll={Animated.event(
                    [{ nativeEvent: { contentOffset: { y: scrollY } } }],
                    { useNativeDriver: true }
                )}
                scrollEventThrottle={16}
                style={{ opacity: fadeAnim }}
            >
                {/* Banner Image with Gradient Overlay */}
                <View style={styles.bannerContainer}>
                    <Image
                        source={{ uri: getData.primaryImage }}
                        style={styles.banner}
                        resizeMode="cover"
                    />
                    <LinearGradient
                        colors={['transparent', 'rgba(0,0,0,0.7)', 'rgba(0,0,0,0.9)']}
                        style={styles.bannerOverlay}
                    />

                    {/* Back Button on Image */}
                    <TouchableOpacity
                        onPress={() => navigation.goBack()}
                        style={styles.backButton}
                        activeOpacity={0.7}
                    >
                        <Ionicons name="chevron-back" size={28} color="#FFFFFF" />
                    </TouchableOpacity>

                    {/* Featured Badge */}
                    {getData.isFeatured && (
                        <View style={styles.featuredBadge}>
                            <Ionicons name="star" size={14} color="#FFFFFF" />
                            <Text style={styles.featuredBadgeText}>Featured</Text>
                        </View>
                    )}

                    {/* Course Info Overlay */}
                    <View style={styles.bannerInfo}>
                        <Text style={styles.bannerCourseName}>{getData.primaryTitle}</Text>
                        <Text style={styles.bannerTitle}>{getData.courseName}</Text>
                        <View style={styles.bannerStats}>
                            <View style={styles.bannerStat}>
                                <Ionicons name="star" size={16} color="#FBBF24" />
                                <Text style={styles.bannerStatText}>{getData.ratings || 4.5}</Text>
                            </View>
                            <View style={styles.bannerStatDivider} />
                            <View style={styles.bannerStat}>
                                <Ionicons name="time" size={16} color="#FFFFFF" />
                                <Text style={styles.bannerStatText}>{/^\d+$/.test(String(getData.duration ?? "").trim()) ? `${getData.duration} weeks` : (getData.duration || "4 weeks")}</Text>
                            </View>
                        </View>
                    </View>
                </View>

                <View style={styles.content}>
                    <CompanyAddress />

                    {/* Action Buttons */}
                    <View style={styles.actionButtons}>
                        <TouchableOpacity
                            style={[styles.actionButton, isWishlisted && styles.actionButtonActive]}
                            onPress={handleToggleWishlist}
                            activeOpacity={0.7}
                        >
                            <Ionicons
                                name={isWishlisted ? "heart" : "heart-outline"}
                                size={22}
                                color={isWishlisted ? "#EF4444" : "#eab308"}
                            />
                            <Text style={[styles.actionButtonText, isWishlisted && styles.actionButtonTextActive]}>
                                {isWishlisted ? "Wishlisted" : "Add to Wishlist"}
                            </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={styles.actionButton}
                            onPress={handleShare}
                            activeOpacity={0.7}
                        >
                            <Ionicons name="share-outline" size={22} color="#eab308" />
                            <Text style={styles.actionButtonText}>Share</Text>
                        </TouchableOpacity>
                    </View>

                    {/* Set per course in the dashboard */}
                    {!!(getData.tag || getData.candidatesText) && (
                        <View style={styles.tagRow}>
                            {!!getData.tag && (
                                <View style={styles.tag}>
                                    <Ionicons name="shield-checkmark" size={16} color="#15803D" />
                                    <Text style={styles.tagText}>{getData.tag}</Text>
                                </View>
                            )}
                            {!!getData.candidatesText && (
                                <View style={[styles.tag, styles.tagBlue]}>
                                    <Ionicons name="people" size={16} color="#1D4ED8" />
                                    <Text style={[styles.tagText, { color: "#1D4ED8" }]}>{getData.candidatesText}</Text>
                                </View>
                            )}
                        </View>
                    )}

                    {/* Price Section */}
                    <View style={styles.priceCard}>
                        <View>
                            <Text style={styles.priceLabel}>{getData.combo ? "Combo Price" : "Course Price"}</Text>
                            {comboSaving > 0 && <Text style={styles.comboWas}>₹ {getData.combo.separately}</Text>}
                            <Text style={styles.priceValue}>₹ {getData.price || 499}</Text>
                            {Number(getData.initialAmount) > 0 && (
                                <Text style={styles.initialNote}>or pay ₹ {getData.initialAmount} now, the rest later</Text>
                            )}
                        </View>
                        <View style={styles.priceBadge}>
                            <Text style={styles.priceBadgeText}>Inclusive of GST</Text>
                        </View>
                    </View>

                    {!!getData.combo && (
                        <View style={styles.section}>
                            <Text style={styles.sectionTitle}>🎓 2 Courses in This Combo</Text>
                            {getData.combo.courses.map((c) => (
                                <TouchableOpacity
                                    key={c.id}
                                    style={styles.comboCourse}
                                    onPress={() => navigation.push("CourseView", { data: c })}
                                    activeOpacity={0.7}
                                    accessibilityRole="button"
                                    accessibilityLabel={`View ${c.courseName}`}
                                >
                                    <Image source={{ uri: c.courseImage }} style={styles.comboPhoto} />
                                    <View style={{ flex: 1 }}>
                                        <Text style={styles.comboName}>{c.courseName}</Text>
                                        <Text style={styles.comboDetail}>{c.duration}</Text>
                                    </View>
                                    <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />
                                </TouchableOpacity>
                            ))}
                            {comboSaving > 0 && <Text style={styles.comboSave}>You save ₹ {comboSaving} with this combo</Text>}
                        </View>
                    )}

                    {/* Description */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>📖 About This Course</Text>
                        <Text style={styles.description}>
                            {getDescription()}
                        </Text>
                        {(getData?.description || data?.description || "").length > 150 && (
                            <TouchableOpacity onPress={toggleReadMore} activeOpacity={0.7}>
                                <Text style={styles.readMoreText}>
                                    {isExpanded ? "Read Less" : "Read More"}
                                </Text>
                            </TouchableOpacity>
                        )}
                    </View>

                    {/* Duration */}
                    <View style={styles.durationCard}>
                        <LinearGradient
                            colors={['#EEF2FF', '#E0E7FF']}
                            style={styles.durationGradient}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 1 }}
                        >
                            <View style={styles.durationContent}>
                                <View style={styles.durationIconContainer}>
                                    <Ionicons name="time-outline" size={28} color="#eab308" />
                                </View>
                                <View style={styles.durationInfo}>
                                    <Text style={styles.durationTitle}>Course Duration</Text>
                                    <Text style={styles.durationText}>
                                        {getData.duration || "30 Days"}
                                    </Text>

                                </View>
                            </View>
                        </LinearGradient>
                    </View>

                    {getData.rpc && <RpcTiming />}

                    {/* Schedule */}

                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>📅 Course Schedule</Text>

                        {getData.courseSchedule?.map((item, index) => (
                            <View key={item.id ?? index} style={styles.scheduleCard}>
                                <View style={styles.scheduleHeader}>
                                    <View style={styles.dayBadge}>
                                        <Text style={styles.dayText}>
                                            {item.day || `Day ${item.dayNumber}`}
                                        </Text>
                                    </View>
                                </View>

                                <Text style={styles.scheduleHeading}>
                                    {item.topic}
                                </Text>

                                {item.content?.map((content, i) => (
                                    <View key={i} style={styles.topicRow}>
                                        <View style={styles.topicCheck}>
                                            <Ionicons
                                                name="checkmark-circle"
                                                size={18}
                                                color="#10B981"
                                            />
                                        </View>

                                        <Text style={styles.topic}>
                                            {typeof content === "string"
                                                ? content
                                                : content?.content ||
                                                content?.topic ||
                                                content?.title ||
                                                JSON.stringify(content)}
                                        </Text>
                                    </View>
                                ))}
                            </View>
                        ))}
                    </View>


                    {/* Course Highlights */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>✨ Course Highlights</Text>
                        <View style={styles.highlightsGrid}>
                            {getData.highlights?.map((highlight, index) => (
                                <View key={index} style={styles.highlightCard}>
                                    <LinearGradient
                                        colors={['#EEF2FF', '#E0E7FF']}
                                        style={styles.highlightGradient}
                                    >
                                        <Ionicons
                                            name="checkmark-circle-outline"
                                            size={28}
                                            color="#eab308"
                                        />
                                    </LinearGradient>

                                    <Text style={styles.highlightText}>
                                        {highlight}
                                    </Text>
                                </View>
                            ))}
                        </View>
                    </View>

                    {/* What You'll Learn */}
                    {getData.whatYouLearn?.length > 0 && (
                        <View style={styles.section}>
                            <Text style={styles.sectionTitle}>🎯 What You'll Learn</Text>
                            {getData.whatYouLearn.map((item, index) => (
                                <View key={index} style={styles.learnItem}>
                                    <View style={styles.learnCheck}>
                                        <Ionicons
                                            name="checkmark-circle"
                                            size={20}
                                            color="#10B981"
                                        />
                                    </View>

                                    <Text style={styles.learnText}>
                                        {typeof item === "string" ? item : JSON.stringify(item)}
                                    </Text>
                                </View>
                            ))}
                        </View>
                    )}

                    {/* Need Help */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>🆘 Need Help?</Text>

                        <View style={styles.helpCard}>
                            <View style={styles.helpIcon}>
                                <Ionicons
                                    name="help-circle-outline"
                                    size={24}
                                    color="#eab308"
                                />
                            </View>

                            <View style={styles.helpInfo}>
                                <Text style={styles.helpTitle}>
                                    Course Support
                                </Text>

                                <Text style={styles.helpContact}>
                                    {getData.help}
                                </Text>
                            </View>
                        </View>
                    </View>

                    <View style={{ height: 120 }} />
                </View>
            </Animated.ScrollView>

            {/* Bottom Action Bar */}
            <Animated.View
                style={[
                    styles.bottomContainer,
                    {
                        paddingBottom: Math.max(insets.bottom, 12) + 8,
                    },
                ]}
            >
                <TouchableOpacity
                    style={styles.wishlistButton}
                    onPress={handleToggleWishlist}
                    activeOpacity={0.7}
                >
                    <Ionicons
                        name={isWishlisted ? "heart" : "heart-outline"}
                        size={24}
                        color={isWishlisted ? "#EF4444" : "#eab308"}
                    />
                </TouchableOpacity>

                <TouchableOpacity
                    style={styles.enrollButton}
                    onPress={handleEnrollNow}
                    activeOpacity={0.7}
                >
                    <LinearGradient
                        colors={['#eab308', '#eab308']}
                        style={styles.enrollGradient}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                    >
                        <Text style={styles.enrollText}>Enroll Now</Text>
                        <Ionicons name="arrow-forward" size={20} color="#FFFFFF" />
                    </LinearGradient>
                </TouchableOpacity>
            </Animated.View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#F8FAFC",
    },

    header: {
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        zIndex: 100,
        backgroundColor: "rgba(0,0,0,0.8)",
        paddingTop: 48,
        paddingBottom: 12,
        paddingHorizontal: 16,
    },

    headerContent: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
    },

    headerBackButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: "rgba(255,255,255,0.2)",
        justifyContent: "center",
        alignItems: "center",
    },

    headerTitle: {
        flex: 1,
        fontSize: 18,
        fontWeight: "700",
        color: "#FFFFFF",
        marginHorizontal: 12,
    },

    headerShareButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: "rgba(255,255,255,0.2)",
        justifyContent: "center",
        alignItems: "center",
    },

    bannerContainer: {
        position: "relative",
        height: 360,
    },

    banner: {
        width: "100%",
        height: "100%",
    },

    bannerOverlay: {
        position: "absolute",
        bottom: 0,
        left: 0,
        right: 0,
        height: "60%",
    },

    backButton: {
        position: "absolute",
        top: 12,
        left: 16,
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: "rgba(0,0,0,0.4)",
        justifyContent: "center",
        alignItems: "center",
        borderWidth: 1,
        borderColor: "rgba(255,255,255,0.2)",
    },

    featuredBadge: {
        position: "absolute",
        top: 12,
        right: 16,
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#eab308",
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 20,
        gap: 4,
    },

    featuredBadgeText: {
        color: "#FFFFFF",
        fontSize: 12,
        fontWeight: "700",
    },

    bannerInfo: {
        position: "absolute",
        bottom: 20,
        left: 20,
        right: 20,
    },

    bannerCourseName: {
        fontSize: 14,
        color: "#94A3B8",
        fontWeight: "600",
        textTransform: "uppercase",
        letterSpacing: 1,
    },

    bannerTitle: {
        fontSize: 28,
        fontWeight: "800",
        color: "#FFFFFF",
        marginTop: 4,
        lineHeight: 34,
    },

    bannerStats: {
        flexDirection: "row",
        alignItems: "center",
        marginTop: 12,
        gap: 12,
    },

    bannerStat: {
        flexDirection: "row",
        alignItems: "center",
        gap: 4,
    },

    bannerStatText: {
        color: "#FFFFFF",
        fontSize: 14,
        fontWeight: "500",
    },

    bannerStatDivider: {
        width: 1,
        height: 16,
        backgroundColor: "rgba(255,255,255,0.3)",
    },

    content: {
        paddingHorizontal: 18,
        paddingTop: 18,
    },

    actionButtons: {
        flexDirection: "row",
        gap: 12,
        marginBottom: 16,
    },

    actionButton: {
        flex: 1,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        paddingVertical: 12,
        borderRadius: 12,
        backgroundColor: "#FFFFFF",
        borderWidth: 1,
        borderColor: "#E5E7EB",
        gap: 8,
    },

    actionButtonActive: {
        backgroundColor: "#FEF2F2",
        borderColor: "#EF4444",
    },

    actionButtonText: {
        fontSize: 14,
        fontWeight: "600",
        color: "#eab308",
    },

    actionButtonTextActive: {
        color: "#EF4444",
    },

    initialNote: { fontSize: 13, fontWeight: "600", color: "#15803D", marginTop: 4 },
    comboWas: { fontSize: 14, color: "#6B7280", textDecorationLine: "line-through", marginTop: 2 },
    comboCourse: {
        flexDirection: "row", alignItems: "center", gap: 12, backgroundColor: "#FFFFFF", borderWidth: 1, borderColor: "#E5E7EB",
        borderRadius: 14, padding: 12, marginBottom: 10,
    },
    comboPhoto: { width: 56, height: 56, borderRadius: 10, backgroundColor: "#F1F5F9" },
    comboName: { fontSize: 15, fontWeight: "700", color: "#111827" },
    comboDetail: { fontSize: 13, color: "#6B7280", marginTop: 3 },
    comboSave: { fontSize: 14, fontWeight: "700", color: "#15803D" },
    tagRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 12 },
    tag: { flexDirection: "row", alignItems: "center", gap: 6, backgroundColor: "#DCFCE7", borderRadius: 20, paddingHorizontal: 12, paddingVertical: 7 },
    tagBlue: { backgroundColor: "#DBEAFE" },
    tagText: { fontSize: 13, fontWeight: "700", color: "#15803D" },

    priceCard: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        backgroundColor: "#FFFFFF",
        padding: 16,
        borderRadius: 16,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: "#E5E7EB",
    },

    priceLabel: {
        fontSize: 13,
        color: "#6B7280",
        fontWeight: "500",
    },

    priceValue: {
        fontSize: 28,
        fontWeight: "800",
        color: "#111827",
        marginTop: 2,
    },

    priceBadge: {
        backgroundColor: "#FEF3C7",
        paddingHorizontal: 12,
        paddingVertical: 4,
        borderRadius: 20,
    },

    priceBadgeText: {
        fontSize: 12,
        color: "#92400E",
        fontWeight: "600",
    },

    section: {
        marginTop: 8,
        marginBottom: 12,
    },

    sectionTitle: {
        fontSize: 20,
        fontWeight: "700",
        color: "#111827",
        marginBottom: 12,
    },

    description: {
        fontSize: 15,
        color: "#4B5563",
        lineHeight: 26,
    },

    readMoreText: {
        color: "#eab308",
        fontSize: 15,
        fontWeight: "600",
        marginTop: 8,
    },

    durationCard: {
        borderRadius: 16,
        overflow: "hidden",
        marginBottom: 20,
    },

    durationGradient: {
        padding: 16,
    },

    durationContent: {
        flexDirection: "row",
        alignItems: "center",
    },

    durationIconContainer: {
        width: 56,
        height: 56,
        borderRadius: 28,
        backgroundColor: "#FFFFFF",
        justifyContent: "center",
        alignItems: "center",
    },

    durationInfo: {
        marginLeft: 16,
        flex: 1,
    },

    durationTitle: {
        fontSize: 14,
        color: "#4B5563",
        fontWeight: "500",
    },

    durationText: {
        fontSize: 22,
        fontWeight: "700",
        color: "#eab308",
        marginTop: 2,
    },

    durationSubtext: {
        fontSize: 13,
        color: "#6B7280",
        marginTop: 2,
    },

    scheduleCard: {
        backgroundColor: "#FFFFFF",
        borderRadius: 16,
        padding: 16,
        marginBottom: 14,
        borderWidth: 1,
        borderColor: "#E5E7EB",
    },

    scheduleHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 8,
    },

    dayBadge: {
        backgroundColor: "#eab308",
        paddingHorizontal: 14,
        paddingVertical: 6,
        borderRadius: 20,
    },

    dayText: {
        color: "#FFFFFF",
        fontWeight: "700",
        fontSize: 13,
    },

    scheduleDuration: {
        fontSize: 13,
        color: "#6B7280",
        fontWeight: "500",
    },

    scheduleHeading: {
        fontSize: 17,
        fontWeight: "700",
        color: "#111827",
        marginBottom: 12,
    },

    topicRow: {
        flexDirection: "row",
        alignItems: "flex-start",
        marginBottom: 8,
    },

    topicCheck: {
        width: 24,
        height: 24,
        borderRadius: 12,
        backgroundColor: "#ECFDF5",
        justifyContent: "center",
        alignItems: "center",
        marginRight: 10,
    },

    topic: {
        flex: 1,
        fontSize: 15,
        color: "#4B5563",
        lineHeight: 23,
    },

    highlightsGrid: {
        flexDirection: "row",
        flexWrap: "wrap",
        justifyContent: "space-between",
    },

    highlightCard: {
        width: "48%",
        alignItems: "center",
        marginBottom: 14,
        backgroundColor: "#FFFFFF",
        borderRadius: 16,
        paddingVertical: 16,
        borderWidth: 1,
        borderColor: "#E5E7EB",
    },

    highlightGradient: {
        width: 56,
        height: 56,
        borderRadius: 28,
        justifyContent: "center",
        alignItems: "center",
        marginBottom: 10,
    },

    highlightText: {
        fontSize: 14,
        fontWeight: "600",
        color: "#374151",
        textAlign: "center",
    },

    learnItem: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 10,
        backgroundColor: "#FFFFFF",
        padding: 12,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: "#E5E7EB",
    },

    learnCheck: {
        marginRight: 12,
    },

    learnText: {
        flex: 1,
        fontSize: 15,
        color: "#374151",
    },

    helpCard: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#FFFFFF",
        borderRadius: 16,
        padding: 16,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: "#E5E7EB",
    },

    helpIcon: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: "#EEF2FF",
        justifyContent: "center",
        alignItems: "center",
        marginRight: 14,
    },

    helpInfo: {
        flex: 1,
    },

    helpTitle: {
        fontSize: 16,
        fontWeight: "700",
        color: "#111827",
    },

    helpContact: {
        marginTop: 2,
        color: "#6B7280",
        fontSize: 14,
    },

    bottomContainer: {
        position: "absolute",
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: "#FFFFFF",
        paddingHorizontal: 16,
        paddingTop: 16,
        flexDirection: "row",
        alignItems: "center",
        borderTopWidth: 1,
        borderTopColor: "#E5E7EB",
    },

    wishlistButton: {
        width: 56,
        height: 56,
        borderRadius: 28,
        borderWidth: 1,
        borderColor: "#E5E7EB",
        justifyContent: "center",
        alignItems: "center",
        marginRight: 12,
    },

    enrollButton: {
        flex: 1,
        height: 56,
        borderRadius: 14,
        overflow: "hidden",
    },

    enrollGradient: {
        flex: 1,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
    },

    enrollText: {
        color: "#FFFFFF",
        fontSize: 17,
        fontWeight: "700",
    },
});