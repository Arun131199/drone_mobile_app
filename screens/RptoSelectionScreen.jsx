import { useCallback, useEffect, useMemo, useState } from "react";
import { ActivityIndicator, FlatList, Image, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import * as Location from "expo-location";
import { TrackedTouchableOpacity as TouchableOpacity } from "../components/TrackedTouchable";
import { useTheme } from "../contexts/ThemeContext";
import { getRptos } from "../service/rpcApi";
import { errorText } from "../utils/errorText";
import { distanceKm, formatDay, formatKm, openRptoMap, rptoAddress, rupees } from "../utils/rpto";

/** RPC booking, after the details form: pick a training centre, nearest first, then one of its batches. */
export default function RptoSelectionScreen({ route, navigation }) {
    const { enrollmentId, userInfo, course } = route.params;
    const { colors } = useTheme();
    const [rptos, setRptos] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const [here, setHere] = useState(null);
    const [locating, setLocating] = useState(false);

    const load = useCallback(async () => {
        setLoading(true);
        setError("");
        try {
            setRptos(await getRptos());
        } catch (err) {
            setError(errorText(err, "Unable to load the RPTOs"));
        } finally {
            setLoading(false);
        }
    }, []);

    const locate = useCallback(async () => {
        setLocating(true);
        try {
            const { status } = await Location.requestForegroundPermissionsAsync();
            if (status !== "granted") return;
            const pos = (await Location.getLastKnownPositionAsync({}))
                || (await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }));
            if (pos?.coords) setHere({ latitude: pos.coords.latitude, longitude: pos.coords.longitude });
        } catch {
            // The list still works without distances
        } finally {
            setLocating(false);
        }
    }, []);

    useEffect(() => {
        load();
        locate();
    }, [load, locate]);

    const shown = useMemo(() => {
        const q = search.trim().toLowerCase();
        const city = (userInfo?.city || "").trim().toLowerCase();
        // Without a distance, centres in the student's own city come first
        const rank = (r) => r.km ?? (city && r.city?.toLowerCase() === city ? 1e6 : 2e6);
        return rptos
            .filter((r) => !q || [r.name, r.city, r.address, r.state, r.postalCode].some((v) => v?.toLowerCase().includes(q)))
            .map((r) => ({ ...r, km: distanceKm(here, r) }))
            .sort((a, b) => rank(a) - rank(b) || a.name.localeCompare(b.name));
    }, [rptos, search, here, userInfo?.city]);

    const choose = (rpto) => navigation.navigate("RpcSlotSelection", { enrollmentId, userInfo, course, rpto });

    const renderRpto = ({ item, index }) => {
        const open = item.availableBatches > 0;
        const address = rptoAddress(item);
        return (
            <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <View style={styles.top}>
                    {item.imageUrl ? (
                        <Image source={{ uri: item.imageUrl }} style={styles.photo} />
                    ) : (
                        <View style={[styles.photo, styles.photoEmpty]}>
                            <Ionicons name="school" size={28} color="#B45309" />
                        </View>
                    )}
                    <View style={{ flex: 1 }}>
                        <Text style={[styles.name, { color: colors.text }]}>{item.name}</Text>
                        {item.km != null && (
                            <View style={styles.row}>
                                <Ionicons name="navigate" size={13} color="#16A34A" />
                                <Text style={styles.distance}>{formatKm(item.km)}</Text>
                                {index === 0 && !search && <Text style={styles.nearest}>NEAREST</Text>}
                            </View>
                        )}
                        {!!address && <Text style={[styles.small, { color: colors.textSecondary }]}>{address}</Text>}
                        {!!item.approvalNumber && (
                            <Text style={[styles.small, { color: colors.textSecondary }]}>DGCA: {item.approvalNumber}</Text>
                        )}
                        {!!address && (
                            <TouchableOpacity onPress={() => openRptoMap(item)} style={styles.row} accessibilityRole="link">
                                <Ionicons name="map-outline" size={14} color="#2563EB" />
                                <Text style={styles.mapLink}>View on map</Text>
                            </TouchableOpacity>
                        )}
                    </View>
                </View>

                <View style={[styles.facts, { borderTopColor: colors.border }]}>
                    <View style={{ flex: 1 }}>
                        <Text style={[styles.fee, { color: colors.text }]}>{course?.combo ? `Combo ${rupees(course.price)}` : rupees(item.fee)}</Text>
                        <Text style={[styles.small, { color: colors.textSecondary }]}>
                            {course?.combo ? "Both courses" : (course?.initialAmount ?? item.initialAmount) != null ? `or ${rupees(course?.initialAmount ?? item.initialAmount)} now, rest later` : "Full payment"}
                        </Text>
                    </View>
                    <Text style={[styles.small, styles.next, { color: open ? "#16A34A" : "#DC2626" }]}>
                        {open ? `Next batch\n${formatDay(item.nextBatchDate)}` : "No batches now"}
                    </Text>
                </View>

                <TouchableOpacity
                    style={[styles.button, !open && styles.buttonOff]}
                    disabled={!open}
                    onPress={() => choose(item)}
                >
                    <Text style={styles.buttonText}>{open ? "Select & view batches" : "Not available now"}</Text>
                </TouchableOpacity>
            </View>
        );
    };

    return (
        <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={["top", "bottom"]}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.back} accessibilityLabel="Go back">
                    <Ionicons name="chevron-back" size={26} color={colors.text} />
                </TouchableOpacity>
                <View style={{ flex: 1 }}>
                    <Text style={[styles.title, { color: colors.text }]}>Choose your RPTO</Text>
                    <Text style={[styles.small, { color: colors.textSecondary }]}>Pick the training centre near you</Text>
                </View>
            </View>

            <View style={[styles.search, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <Ionicons name="search" size={18} color={colors.textSecondary} />
                <TextInput
                    style={[styles.input, { color: colors.text }]}
                    placeholder="Search by city or RPTO name"
                    placeholderTextColor={colors.textSecondary}
                    value={search}
                    onChangeText={setSearch}
                />
            </View>

            {!here && !loading && !error && (
                <TouchableOpacity style={styles.locate} onPress={locate} disabled={locating}>
                    <Ionicons name="location" size={16} color="#B45309" />
                    <Text style={styles.locateText}>{locating ? "Finding your location..." : "Use my location to see the nearest first"}</Text>
                </TouchableOpacity>
            )}

            {loading ? (
                <ActivityIndicator size="large" color="#eab308" style={{ marginTop: 60 }} />
            ) : error ? (
                <View style={styles.empty}>
                    <Text style={[styles.emptyText, { color: colors.text }]}>{error}</Text>
                    <TouchableOpacity style={[styles.button, { paddingHorizontal: 32 }]} onPress={load}>
                        <Text style={styles.buttonText}>Retry</Text>
                    </TouchableOpacity>
                </View>
            ) : (
                <FlatList
                    data={shown}
                    keyExtractor={(item) => String(item.id)}
                    renderItem={renderRpto}
                    contentContainerStyle={styles.list}
                    keyboardShouldPersistTaps="handled"
                    ListEmptyComponent={
                        <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                            {search ? "No RPTO matches your search" : "No RPTOs available right now"}
                        </Text>
                    }
                />
            )}
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safe: { flex: 1 },
    header: { flexDirection: "row", alignItems: "center", paddingHorizontal: 12, paddingVertical: 10, gap: 6 },
    back: { padding: 6 },
    title: { fontSize: 20, fontWeight: "700" },
    search: { flexDirection: "row", alignItems: "center", gap: 8, marginHorizontal: 16, borderWidth: 1, borderRadius: 12, paddingHorizontal: 12 },
    input: { flex: 1, paddingVertical: 11, fontSize: 14 },
    locate: { flexDirection: "row", alignItems: "center", gap: 6, marginHorizontal: 16, marginTop: 10 },
    locateText: { color: "#B45309", fontWeight: "600", fontSize: 13 },
    list: { padding: 16, gap: 14, paddingBottom: 32 },
    card: { borderWidth: 1, borderRadius: 16, padding: 14 },
    top: { flexDirection: "row", gap: 12 },
    photo: { width: 76, height: 76, borderRadius: 12 },
    photoEmpty: { backgroundColor: "#FEF3C7", alignItems: "center", justifyContent: "center" },
    name: { fontSize: 16, fontWeight: "700" },
    row: { flexDirection: "row", alignItems: "center", gap: 4, marginTop: 4 },
    distance: { color: "#16A34A", fontWeight: "600", fontSize: 12 },
    nearest: { marginLeft: 6, backgroundColor: "#DCFCE7", color: "#15803D", fontSize: 10, fontWeight: "700", paddingHorizontal: 6, paddingVertical: 2, borderRadius: 8, overflow: "hidden" },
    small: { fontSize: 12, lineHeight: 17, marginTop: 2 },
    mapLink: { color: "#2563EB", fontSize: 12, fontWeight: "600" },
    facts: { flexDirection: "row", alignItems: "center", borderTopWidth: 1, marginTop: 12, paddingTop: 10 },
    fee: { fontSize: 18, fontWeight: "700" },
    next: { textAlign: "right", fontWeight: "600" },
    button: { marginTop: 12, backgroundColor: "#eab308", borderRadius: 10, paddingVertical: 12, alignItems: "center" },
    buttonOff: { backgroundColor: "#9CA3AF" },
    buttonText: { color: "#fff", fontWeight: "700", fontSize: 14 },
    empty: { alignItems: "center", padding: 32 },
    emptyText: { textAlign: "center", fontSize: 14, marginTop: 24 },
});
