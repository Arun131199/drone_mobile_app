import { ScrollView, Text, View, StyleSheet, TouchableOpacity, Image } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useDispatch, useSelector } from "react-redux";
import { Ionicons } from "@expo/vector-icons";
import { removeWishlistItem } from "../../redux/wishlistSlice";
import { useTheme } from "../../contexts/ThemeContext";

export default function MyWishList() {
    const dispatch = useDispatch();
    const wishlistItems = useSelector((state) => state.wishlist.items);
    const { colors } = useTheme();
    const handleRemove = (id) => {
        dispatch(removeWishlistItem(id));
    };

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

    const getDisplayName = (item) => item?.service_name || item?.productName || item?.name || item?.courseName || "Item";
    const getDescription = (item) => item?.description || item?.category || "Saved from your favorites";
    const getPrice = (item) => item?.price || " "

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
            <ScrollView contentContainerStyle={styles.content}>
                <View style={styles.header}>
                    <Text style={[styles.title, { color: colors.text }]}>My Wishlist</Text>
                    <Text style={[styles.count, { color: colors.textSecondary }]}>{wishlistItems.length} items</Text>
                </View>

                {wishlistItems.length === 0 ? (
                    <View style={[styles.emptyState, { backgroundColor: colors.surface }]}>
                        <Ionicons name="heart-outline" size={48} color={colors.textSecondary} />
                        <Text style={[styles.emptyText, { color: colors.text }]}>No favorites yet</Text>
                        <Text style={[styles.emptySubtext, { color: colors.textSecondary }]}>Tap the heart on a service to save it here.</Text>
                    </View>
                ) : (
                    wishlistItems.map((item) => (
                        <View key={`${item.type}-${item.id}`} style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
                            <Image source={getImageSource(item)} style={styles.image} resizeMode="cover" />
                            <View style={styles.info}>
                                <Text style={[styles.serviceName, { color: colors.text }]}>{getDisplayName(item)}</Text>
                                <Text style={[styles.description, { color: colors.textSecondary }]} numberOfLines={2}>{getDescription(item)}</Text>
                                <Text style={[styles.priceText, { color: colors.text }]}>₹.{getPrice(item)}</Text>
                            </View>
                            <TouchableOpacity style={styles.removeButton} onPress={() => dispatch(removeWishlistItem({ id: item.id, type: item.type }))}>
                                <Ionicons name="close-circle" size={22} color="#EF4444" />
                            </TouchableOpacity>
                        </View>
                    ))
                )}
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#F8FAFC",
    },
    content: {
        padding: 20,
        paddingBottom: 40,
    },
    header: {
        marginBottom: 16,
    },
    title: {
        fontSize: 24,
        fontWeight: "700",
        color: "#1F2937",
    },
    count: {
        marginTop: 4,
        color: "#6B7280",
    },
    emptyState: {
        backgroundColor: "#FFFFFF",
        borderRadius: 16,
        padding: 24,
        alignItems: "center",
        justifyContent: "center",
        marginTop: 20,
    },
    emptyText: {
        marginTop: 12,
        fontSize: 16,
        fontWeight: "600",
        color: "#374151",
    },
    emptySubtext: {
        marginTop: 6,
        color: "#6B7280",
        textAlign: "center",
    },
    card: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#FFFFFF",
        borderRadius: 14,
        padding: 12,
        marginBottom: 12,
        shadowColor: "#000",
        shadowOpacity: 0.05,
        shadowRadius: 8,
        shadowOffset: { width: 0, height: 2 },
        elevation: 2,
    },
    image: {
        width: 60,
        height: 60,
        borderRadius: 12,
    },
    info: {
        flex: 1,
        flexDirection: "column",
        marginLeft: 12,
        gap: 5
    },
    serviceName: {
        fontSize: 15,
        fontWeight: "700",
        color: "#111827",
    },
    description: {
        marginTop: 4,
        fontSize: 12,
        color: "#6B7280",
    },
    removeButton: {
        padding: 6,
    },
    priceText: {
        fontSize: 15,
        fontWeight: "700",
        color: "#111827",
    }
});