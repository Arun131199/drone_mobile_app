import { ScrollView, Text, View, StyleSheet, Image, Dimensions } from "react-native";
import { TrackedTouchableOpacity as TouchableOpacity } from "../../components/TrackedTouchable";
import { SafeAreaView } from "react-native-safe-area-context";
import { useDispatch, useSelector } from "react-redux";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../../contexts/ThemeContext";
import { removeWishlist } from "../../redux/wishlistSlice";

const { width } = Dimensions.get("window");
const CARD_WIDTH = (width - 48) / 2; // 2 columns with padding

export default function MyWishList({ navigation }) {
    const dispatch = useDispatch();
    const wishlistItems = useSelector((state) => state.wishlist.items);
    const { colors } = useTheme();

    const getImageSource = (item) => {
        if (item?.primaryImageUrl) {
            return typeof item.primaryImageUrl === "string" ? { uri: item.primaryImageUrl } : item.primaryImageUrl;
        }
        if (item?.primaryImage) {
            return typeof item.primaryImage === "string" ? { uri: item.primaryImage } : item.primaryImage;
        }
        if (item?.images?.[0]) {
            return typeof item.images[0] === "string" ? { uri: item.images[0] } : item.images[0];
        }
        return null;
    };

    const userId = useSelector((state) => state.auth.user?.id);

    const getDisplayName = (item) => item?.service_name || item?.productName || item?.name || item?.courseName || "Item";
    const getDescription = (item) => item?.description || item?.category || "Saved from your favorites";
    const getPrice = (item) => item?.price || item?.amount || null;
    const getOriginalPrice = (item) => item?.originalPrice || item?.mrp || null;
    const getRating = (item) => item?.rating || "4.2";
    const isCourse = (item) => item?.type === "course" || item?.courseId != null || Boolean(item?.courseName);

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background || "#F1F3F6" }]}>
            {/* Header Bar - Flipkart style */}
            <View style={[styles.topBar, { backgroundColor: colors.card || "#FFFFFF", borderBottomColor: colors.border || "#E5E7EB" }]}>
                <TouchableOpacity onPress={() => navigation?.goBack?.()} style={styles.backBtn}>
                    <Ionicons name="arrow-back" size={22} color={colors.text || "#1F2937"} />
                </TouchableOpacity>
                <Text style={[styles.topTitle, { color: colors.text || "#1F2937" }]}>My Wishlist</Text>
                <View style={styles.countBadge}>
                    <Text style={styles.countBadgeText}>{wishlistItems.length}</Text>
                </View>
            </View>

            <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
                {wishlistItems.length === 0 ? (
                    <View style={[styles.emptyState, { backgroundColor: colors.card || "#FFFFFF" }]}>
                        <View style={styles.emptyIconCircle}>
                            <Ionicons name="heart-outline" size={60} color="#EF4444" />
                        </View>
                        <Text style={[styles.emptyText, { color: colors.text || "#1F2937" }]}>
                            Your Wishlist is Empty
                        </Text>
                        <Text style={[styles.emptySubtext, { color: colors.textSecondary || "#6B7280" }]}>
                            Explore our services and tap the ❤️ to save your favourites here
                        </Text>
                        <TouchableOpacity
                            style={styles.shopBtn}
                            onPress={() =>
                                navigation.navigate("MainTabs", {
                                    screen: "Home",
                                })
                            }
                        >
                            <Text style={styles.shopBtnText}>Start Browsing</Text>
                        </TouchableOpacity>
                    </View>
                ) : (
                    <>
                        {/* Section Header */}
                        <View style={styles.sectionHeader}>
                            <Text style={[styles.sectionTitle, { color: colors.text || "#1F2937" }]}>
                                Saved Items ({wishlistItems.length})
                            </Text>
                        </View>

                        {/* Grid View - Flipkart style */}
                        <View style={styles.grid}>
                            {wishlistItems.map((item) => {
                                const price = getPrice(item);
                                const originalPrice = getOriginalPrice(item);
                                const discount = originalPrice && price
                                    ? Math.round(((originalPrice - price) / originalPrice) * 100)
                                    : null;

                                return (
                                    <TouchableOpacity
                                        key={`${item.type}-${item.id}`}
                                        style={[styles.card, { backgroundColor: colors.card || "#FFFFFF", borderColor: colors.border || "#F0F0F0" }]}
                                        activeOpacity={0.9}
                                        onPress={() => {
                                            if (isCourse(item)) {
                                                navigation.navigate("CourseView", { data: item });
                                            }
                                        }}
                                    >
                                        {/* Image Container with Remove Button */}
                                        <View style={styles.imageWrap}>
                                            <Image
                                                source={getImageSource(item)}
                                                style={styles.image}
                                                resizeMode="cover"
                                            />
                                            {/* Remove / Heart icon top-right */}
                                            <TouchableOpacity
                                                style={styles.heartBtn}
                                                onPress={() => {
                                                    if (!userId) return;
                                                   dispatch(removeWishlist({ userId, itemId: item.id, itemType: item.type }));
                                                }}
                                                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                                            >
                                                <Ionicons name="heart" size={18} color="#EF4444" />
                                            </TouchableOpacity>

                                            {/* Discount badge */}
                                            {discount ? (
                                                <View style={styles.discountBadge}>
                                                    <Text style={styles.discountText}>{discount}% OFF</Text>
                                                </View>
                                            ) : null}
                                        </View>

                                        {/* Info */}
                                        <View style={styles.info}>
                                            <Text
                                                style={[styles.serviceName, { color: colors.text || "#1F2937" }]}
                                                numberOfLines={2}
                                            >
                                                {getDisplayName(item)}
                                            </Text>

                                            <Text
                                                style={[styles.description, { color: colors.textSecondary || "#878787" }]}
                                                numberOfLines={1}
                                            >
                                                {getDescription(item)}
                                            </Text>

                                            {/* Rating row - Flipkart style */}
                                            <View style={styles.ratingRow}>
                                                <View style={styles.ratingBadge}>
                                                    <Text style={styles.ratingText}>{getRating(item)} ★</Text>
                                                </View>
                                                <Text style={[styles.ratingCount, { color: colors.textSecondary || "#878787" }]}>
                                                    (1.2k)
                                                </Text>
                                            </View>

                                            {/* Price row */}
                                            <View style={styles.priceRow}>
                                                <Text style={[styles.price, { color: colors.text || "#1F2937" }]}>
                                                    {price ? `₹${price}` : "—"}
                                                </Text>
                                                {originalPrice ? (
                                                    <Text style={styles.originalPrice}>₹{originalPrice}</Text>
                                                ) : null}
                                            </View>
                                        </View>
                                    </TouchableOpacity>
                                );
                            })}
                        </View>
                    </>
                )}
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#F1F3F6",
    },

    /* Top bar */
    topBar: {
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 12,
        paddingVertical: 12,
        borderBottomWidth: 1,
    },
    backBtn: {
        padding: 4,
        marginRight: 8,
    },
    topTitle: {
        fontSize: 17,
        fontWeight: "700",
        flex: 1,
    },
    countBadge: {
        backgroundColor: "#2874F0",
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 10,
        minWidth: 22,
        alignItems: "center",
    },
    countBadgeText: {
        color: "#FFFFFF",
        fontSize: 12,
        fontWeight: "700",
    },

    content: {
        padding: 12,
        paddingBottom: 40,
    },

    /* Empty State */
    emptyState: {
        borderRadius: 8,
        padding: 32,
        alignItems: "center",
        justifyContent: "center",
        marginTop: 40,
    },
    emptyIconCircle: {
        width: 110,
        height: 110,
        borderRadius: 55,
        backgroundColor: "#FEF2F2",
        alignItems: "center",
        justifyContent: "center",
        marginBottom: 16,
    },
    emptyText: {
        fontSize: 18,
        fontWeight: "700",
        color: "#1F2937",
        textAlign: "center",
    },
    emptySubtext: {
        marginTop: 8,
        fontSize: 13,
        color: "#6B7280",
        textAlign: "center",
        lineHeight: 19,
    },
    shopBtn: {
        marginTop: 22,
        backgroundColor: "#2874F0",
        paddingHorizontal: 28,
        paddingVertical: 12,
        borderRadius: 4,
    },
    shopBtnText: {
        color: "#FFFFFF",
        fontSize: 14,
        fontWeight: "700",
        letterSpacing: 0.3,
    },

    /* Section header */
    sectionHeader: {
        marginBottom: 10,
        marginTop: 4,
    },
    sectionTitle: {
        fontSize: 15,
        fontWeight: "700",
    },

    /* Grid */
    grid: {
        flexDirection: "row",
        flexWrap: "wrap",
        justifyContent: "space-between",
    },

    /* Card */
    card: {
        width: CARD_WIDTH,
        borderRadius: 8,
        borderWidth: 1,
        marginBottom: 12,
        overflow: "hidden",
        shadowColor: "#000",
        shadowOpacity: 0.04,
        shadowRadius: 4,
        shadowOffset: { width: 0, height: 1 },
        elevation: 1,
    },
    imageWrap: {
        width: "100%",
        height: CARD_WIDTH * 0.95,
        backgroundColor: "#F7F7F7",
        position: "relative",
    },
    image: {
        width: "100%",
        height: "100%",
    },
    heartBtn: {
        position: "absolute",
        top: 8,
        right: 8,
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: "#FFFFFF",
        alignItems: "center",
        justifyContent: "center",
        shadowColor: "#000",
        shadowOpacity: 0.08,
        shadowRadius: 3,
        shadowOffset: { width: 0, height: 1 },
        elevation: 2,
    },
    discountBadge: {
        position: "absolute",
        top: 8,
        left: 8,
        backgroundColor: "#388E3C",
        paddingHorizontal: 6,
        paddingVertical: 3,
        borderRadius: 3,
    },
    discountText: {
        color: "#FFFFFF",
        fontSize: 10,
        fontWeight: "700",
    },

    info: {
        padding: 10,
    },
    serviceName: {
        fontSize: 13,
        fontWeight: "600",
        lineHeight: 17,
    },
    description: {
        marginTop: 3,
        fontSize: 11,
        lineHeight: 15,
    },
    ratingRow: {
        flexDirection: "row",
        alignItems: "center",
        marginTop: 6,
    },
    ratingBadge: {
        backgroundColor: "#388E3C",
        borderRadius: 3,
        paddingHorizontal: 5,
        paddingVertical: 1.5,
        flexDirection: "row",
        alignItems: "center",
    },
    ratingText: {
        color: "#FFFFFF",
        fontSize: 10,
        fontWeight: "700",
    },
    ratingCount: {
        fontSize: 10,
        marginLeft: 5,
    },
    priceRow: {
        flexDirection: "row",
        alignItems: "center",
        marginTop: 6,
        flexWrap: "wrap",
    },
    price: {
        fontSize: 15,
        fontWeight: "700",
        marginRight: 6,
    },
    originalPrice: {
        fontSize: 11,
        color: "#878787",
        textDecorationLine: "line-through",
    },
});