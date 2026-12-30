import { Modal, View, Text, TouchableOpacity, FlatList, StyleSheet, ActivityIndicator, Image } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../contexts/ThemeContext";
import { navigateToTarget } from "../utils/pushTargets";

const typeColor = {
    ORDER: "#eab308",
    COURSE: "#8B5CF6",
    APPOINTMENT: "#10B981",
};

export default function NotificationModal({ visible, onClose, notifications, loading, onClear }) {
    const { colors } = useTheme();
    const navigation = useNavigation();

    const openItem = (item) => {
        onClose();
        navigateToTarget(navigation, item.target);
    };

    const formatTime = (timestamp) => {
        const date = new Date(timestamp);
        const now = new Date();
        const diffMs = now - date;
        const diffMins = Math.floor(diffMs / 60000);
        if (diffMins < 1) return "Just now";
        if (diffMins < 60) return `${diffMins}m ago`;
        const diffHours = Math.floor(diffMins / 60);
        if (diffHours < 24) return `${diffHours}h ago`;
        return date.toLocaleDateString("en-IN");
    };

    return (
        <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
            <View style={styles.overlay}>
                <TouchableOpacity style={styles.backdrop} activeOpacity={1} onPress={onClose} />
                <View style={[styles.container, { backgroundColor: colors.background }]}>
                    <View style={[styles.header, { borderBottomColor: colors.border }]}>
                        <Text style={[styles.headerTitle, { color: colors.text }]}>Notifications</Text>
                        <View style={{ flexDirection: "row", alignItems: "center", gap: 16 }}>
                            {notifications.length > 0 && (
                                <TouchableOpacity onPress={onClear}>
                                    <Text style={{ color: "#eab308", fontSize: 13, fontWeight: "600" }}>Clear All</Text>
                                </TouchableOpacity>
                            )}
                            <TouchableOpacity onPress={onClose}>
                                <Ionicons name="close" size={24} color={colors.text} />
                            </TouchableOpacity>
                        </View>
                    </View>

                    {loading ? (
                        <ActivityIndicator size="large" color="#eab308" style={{ marginTop: 40 }} />
                    ) : notifications.length === 0 ? (
                        <View style={styles.emptyState}>
                            <Ionicons name="notifications-off-outline" size={56} color={colors.textSecondary} />
                            <Text style={[styles.emptyTitle, { color: colors.text }]}>No notifications yet</Text>
                            <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>
                                We'll let you know when there's an offer or an update on your orders, courses, or appointments.
                            </Text>
                        </View>
                    ) : (
                        <FlatList
                            data={notifications}
                            keyExtractor={(item) => item.id}
                            contentContainerStyle={{ padding: 16 }}
                            renderItem={({ item }) => (
                                <TouchableOpacity
                                    activeOpacity={0.7}
                                    disabled={!item.target}
                                    onPress={() => openItem(item)}
                                    style={[styles.item, { backgroundColor: colors.card, borderColor: colors.border }, !item.read && styles.itemUnread]}
                                >
                                    <View style={[styles.iconWrap, { backgroundColor: (typeColor[item.type] || "#eab308") + "20" }]}>
                                        <Ionicons name={item.icon} size={20} color={typeColor[item.type] || "#eab308"} />
                                    </View>
                                    <View style={{ flex: 1 }}>
                                        <Text style={[styles.itemTitle, { color: colors.text }]} numberOfLines={1}>{item.title}</Text>
                                        <Text style={[styles.itemMessage, { color: colors.textSecondary }]}>{item.message}</Text>
                                        {item.imageUrl?.startsWith("https://") && (
                                            <Image source={{ uri: item.imageUrl }} style={styles.itemImage} resizeMode="cover" />
                                        )}
                                        <Text style={[styles.itemTime, { color: colors.textSecondary }]}>{formatTime(item.timestamp)}</Text>
                                    </View>
                                    {!item.read && <View style={styles.unreadDot} />}
                                </TouchableOpacity>
                            )}
                        />
                    )}
                </View>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    overlay: { flex: 1, justifyContent: "flex-end" },
    backdrop: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: "rgba(0,0,0,0.4)" },
    container: { height: "75%", borderTopLeftRadius: 24, borderTopRightRadius: 24, overflow: "hidden" },
    header: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        padding: 18,
        borderBottomWidth: 1,
    },
    headerTitle: { fontSize: 18, fontWeight: "700" },
    emptyState: { flex: 1, justifyContent: "center", alignItems: "center", paddingHorizontal: 40 },
    emptyTitle: { fontSize: 17, fontWeight: "700", marginTop: 16 },
    emptySubtitle: { fontSize: 13, textAlign: "center", marginTop: 6, lineHeight: 19 },
    item: {
        flexDirection: "row",
        alignItems: "flex-start",
        padding: 14,
        borderRadius: 14,
        borderWidth: 1,
        marginBottom: 10,
        gap: 12,
    },
    itemUnread: { borderColor: "#eab308" },
    iconWrap: { width: 40, height: 40, borderRadius: 20, justifyContent: "center", alignItems: "center" },
    itemTitle: { fontSize: 14, fontWeight: "700" },
    itemMessage: { fontSize: 13, marginTop: 2 },
    itemImage: { width: "100%", height: 120, borderRadius: 10, marginTop: 8 },
    itemTime: { fontSize: 11, marginTop: 6 },
    unreadDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: "#eab308", marginTop: 4 },
});