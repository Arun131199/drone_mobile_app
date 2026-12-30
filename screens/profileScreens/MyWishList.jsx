import { useMemo, useRef, useState } from "react";
import { ActivityIndicator, Image, ScrollView, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useDispatch, useSelector } from "react-redux";
import { TrackedTouchableOpacity as TouchableOpacity } from "../../components/TrackedTouchable";
import Toast from "../../components/Toast";
import { useTheme } from "../../contexts/ThemeContext";
import { addToCart } from "../../redux/cartActions";
import { removeWishlist } from "../../redux/wishlistSlice";
import { getServiceById } from "../../service/serviceApi";
import { errorText } from "../../utils/errorText";
import { mapServiceToUI } from "../../utils/serviceMapper";

const GOLD = "#eab308";
const DARK_TEXT = "#1F2937";

const TYPES = {
    product: { tab: "Products", label: "Product", icon: "cube-outline", action: "Add to cart" },
    service: { tab: "Services", label: "Service", icon: "construct-outline", action: "Book now" },
    course: { tab: "Courses", label: "Course", icon: "school-outline", action: "View course" },
};

const rupees = (value) => `\u20B9${Number(value).toLocaleString("en-IN")}`;
const nameOf = (item) => item.name || item.itemName || "Item";
// The backend sends this name when the saved item was deleted
const isGone = (item) => /no longer available/i.test(nameOf(item));

export default function MyWishList({ navigation }) {
    const dispatch = useDispatch();
    const { colors, isDark } = useTheme();
    const { width } = useWindowDimensions();
    const items = useSelector((state) => state.wishlist.items);
    const loading = useSelector((state) => state.wishlist.loading);
    const cartItems = useSelector((state) => state.cart?.items || []);
    const userId = useSelector((state) => state.auth.user?.id);
    const [tab, setTab] = useState("all");
    const [busyId, setBusyId] = useState(null);
    const [toast, setToast] = useState({ visible: false, message: "" });
    const opening = useRef(false);

    const counts = useMemo(() => {
        const all = { all: items.length, product: 0, service: 0, course: 0 };
        items.forEach((item) => { all[item.type] = (all[item.type] || 0) + 1; });
        return all;
    }, [items]);
    const shown = tab === "all" ? items : items.filter((item) => item.type === tab);
    const cardWidth = (width - 16 * 2 - 12) / 2;

    const inCart = (item) =>
        item.type === "product" && cartItems.some((c) => c.type === "PRODUCTS" && Number(c.id) === Number(item.id));

    // The product and course pages load the rest themselves; the service page needs the whole service
    const openItem = async (item) => {
        if (isGone(item)) return;
        if (item.type === "course") {
            navigation.navigate("CourseView", { data: item });
        } else if (item.type === "product") {
            navigation.navigate("StoreDetail", { product: item });
        } else if (!opening.current) {
            opening.current = true;
            setBusyId(`service-${item.id}`);
            try {
                const service = await getServiceById(item.id);
                if (service) navigation.navigate("ServiceDetail", { service: mapServiceToUI(service) });
                else Toast.alert("Not available", "This service is no longer available.");
            } catch (error) {
                Toast.alert("Error", errorText(error, "Could not open this item. Please try again."));
            } finally {
                opening.current = false;
                setBusyId(null);
            }
        }
    };

    const handleAction = async (item) => {
        if (item.type !== "product") return openItem(item);
        if (inCart(item)) return navigation.navigate("Cart");
        if (busyId) return;
        setBusyId(`product-${item.id}`);
        const result = await dispatch(addToCart({ id: item.id, type: "product", quantity: 1 }));
        setBusyId(null);
        if (result?.ok) setToast({ visible: true, message: "Added to cart" });
    };

    const remove = (item) => {
        if (userId) dispatch(removeWishlist({ userId, itemId: item.id, itemType: item.type }));
    };

    const renderCard = (item) => {
        const type = TYPES[item.type] ?? TYPES.product;
        const key = `${item.type}-${item.id}`;
        const gone = isGone(item);
        const price = Number(item.price) || 0;
        const fullPrice = Number(item.originalPrice) || 0;
        return (
            <View key={key} style={[styles.card, { width: cardWidth, backgroundColor: colors.card, borderColor: colors.border }]}>
                <TouchableOpacity activeOpacity={0.85} onPress={() => openItem(item)} disabled={gone} accessibilityLabel={nameOf(item)}>
                    <View style={[styles.imageBox, { backgroundColor: isDark ? "rgba(255,255,255,0.05)" : "#F4F5F7" }]}>
                        {item.primaryImageUrl ? (
                            <Image source={{ uri: item.primaryImageUrl }} style={styles.image} resizeMode="cover" />
                        ) : (
                            <Ionicons name={type.icon} size={40} color={GOLD} />
                        )}
                    </View>
                    <View style={styles.info}>
                        <Text style={styles.typeTag}>{type.label}</Text>
                        <Text style={[styles.name, { color: colors.text }]} numberOfLines={2}>{nameOf(item)}</Text>
                        <View style={styles.priceRow}>
                            {price > 0 && <Text style={[styles.price, { color: colors.text }]}>{rupees(price)}</Text>}
                            {price > 0 && fullPrice > price && (
                                <Text style={[styles.fullPrice, { color: colors.textSecondary }]}>{rupees(fullPrice)}</Text>
                            )}
                        </View>
                    </View>
                </TouchableOpacity>

                {!gone && (
                    <TouchableOpacity
                        style={[styles.action, inCart(item) && styles.actionInCart]}
                        activeOpacity={0.8}
                        onPress={() => handleAction(item)}
                        disabled={busyId === key}
                    >
                        {busyId === key ? (
                            <ActivityIndicator size="small" color={DARK_TEXT} />
                        ) : (
                            <Text style={[styles.actionText, inCart(item) && styles.actionTextInCart]}>
                                {inCart(item) ? "Go to cart" : type.action}
                            </Text>
                        )}
                    </TouchableOpacity>
                )}

                <TouchableOpacity
                    style={styles.heart}
                    onPress={() => remove(item)}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                    accessibilityLabel={`Remove ${nameOf(item)} from wishlist`}
                >
                    <Ionicons name="heart" size={18} color="#EF4444" />
                </TouchableOpacity>
            </View>
        );
    };

    const renderEmpty = () => (
        <View style={styles.empty}>
            <View style={styles.emptyIcon}>
                <Ionicons name="heart-outline" size={48} color={GOLD} />
            </View>
            <Text style={[styles.emptyTitle, { color: colors.text }]}>
                {tab === "all" ? "Your wishlist is empty" : `No saved ${TYPES[tab].tab.toLowerCase()}`}
            </Text>
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                Tap the heart on anything you like and it will be saved here.
            </Text>
            <TouchableOpacity style={styles.browse} onPress={() => navigation.navigate("MainTabs", { screen: "Home" })}>
                <Text style={styles.actionText}>Start browsing</Text>
            </TouchableOpacity>
        </View>
    );

    return (
        <SafeAreaView edges={["top"]} style={styles.safeArea}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.back} hitSlop={8} accessibilityLabel="Go back">
                    <Ionicons name="arrow-back" size={22} color={DARK_TEXT} />
                </TouchableOpacity>
                <Text style={styles.title}>My Wishlist</Text>
            </View>

            <View style={[styles.body, { backgroundColor: colors.background }]}>
                <View>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabs}>
                        {[["all", "All"], ...Object.entries(TYPES).map(([key, t]) => [key, t.tab])].map(([key, label]) => (
                            <TouchableOpacity
                                key={key}
                                onPress={() => setTab(key)}
                                accessibilityRole="tab"
                                accessibilityState={{ selected: tab === key }}
                                style={[styles.tab, { backgroundColor: colors.card, borderColor: colors.border }, tab === key && styles.tabActive]}
                            >
                                <Text style={[styles.tabText, { color: colors.textSecondary }, tab === key && styles.tabTextActive]}>
                                    {label} {counts[key]}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </ScrollView>
                </View>

                {loading && items.length === 0 ? (
                    <ActivityIndicator size="large" color={GOLD} style={styles.loader} />
                ) : (
                    <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
                        {shown.length === 0 ? renderEmpty() : <View style={styles.grid}>{shown.map(renderCard)}</View>}
                    </ScrollView>
                )}
            </View>
            <Toast visible={toast.visible} message={toast.message} type="success" onHide={() => setToast({ visible: false, message: "" })} />
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safeArea: { flex: 1, backgroundColor: GOLD },
    header: { flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 16, paddingTop: 10, paddingBottom: 16 },
    back: {
        width: 38,
        height: 38,
        borderRadius: 19,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "rgba(255,255,255,0.35)",
    },
    title: { fontSize: 19, fontWeight: "800", color: DARK_TEXT },
    body: { flex: 1, borderTopLeftRadius: 24, borderTopRightRadius: 24, overflow: "hidden" },

    tabs: { gap: 8, paddingHorizontal: 16, paddingTop: 16, paddingBottom: 6 },
    tab: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, borderWidth: 1 },
    tabActive: { backgroundColor: GOLD, borderColor: GOLD },
    tabText: { fontSize: 13, fontWeight: "600" },
    tabTextActive: { color: DARK_TEXT, fontWeight: "800" },

    content: { padding: 16, paddingBottom: 40, flexGrow: 1 },
    grid: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
    loader: { marginTop: 80 },

    card: { borderRadius: 18, borderWidth: 1, overflow: "hidden", justifyContent: "space-between" },
    imageBox: { height: 120, alignItems: "center", justifyContent: "center" },
    image: { width: "100%", height: "100%" },
    heart: {
        position: "absolute",
        top: 8,
        right: 8,
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: "#FFFFFF",
        alignItems: "center",
        justifyContent: "center",
        elevation: 2,
        shadowColor: "#000",
        shadowOpacity: 0.15,
        shadowRadius: 3,
        shadowOffset: { width: 0, height: 1 },
    },
    info: { paddingHorizontal: 10, paddingTop: 10 },
    typeTag: {
        alignSelf: "flex-start",
        fontSize: 10.5,
        fontWeight: "700",
        color: "#92400E",
        backgroundColor: "#FEF3C7",
        borderRadius: 6,
        overflow: "hidden",
        paddingHorizontal: 6,
        paddingVertical: 2,
        marginBottom: 6,
    },
    name: { fontSize: 13.5, fontWeight: "700", lineHeight: 18 },
    priceRow: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 6, marginTop: 4 },
    price: { fontSize: 15, fontWeight: "800" },
    fullPrice: { fontSize: 12, textDecorationLine: "line-through" },
    action: {
        margin: 10,
        height: 36,
        borderRadius: 10,
        borderWidth: 1.5,
        borderColor: GOLD,
        backgroundColor: GOLD,
        alignItems: "center",
        justifyContent: "center",
    },
    actionInCart: { backgroundColor: "transparent" },
    actionText: { fontSize: 13, fontWeight: "800", color: DARK_TEXT },
    actionTextInCart: { color: "#CA8A04" },

    empty: { flex: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: 24, paddingBottom: 60 },
    emptyIcon: {
        width: 96,
        height: 96,
        borderRadius: 48,
        backgroundColor: "rgba(234,179,8,0.14)",
        alignItems: "center",
        justifyContent: "center",
        marginBottom: 18,
    },
    emptyTitle: { fontSize: 18, fontWeight: "800", textAlign: "center" },
    emptyText: { fontSize: 14, lineHeight: 20, textAlign: "center", marginTop: 6, marginBottom: 20 },
    browse: { backgroundColor: GOLD, borderRadius: 12, paddingHorizontal: 24, paddingVertical: 12 },
});
