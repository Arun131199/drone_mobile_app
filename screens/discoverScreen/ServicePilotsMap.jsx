import { useEffect, useRef, useState } from "react";
import { ActivityIndicator, FlatList, StyleSheet, Text, View } from "react-native";
import { TrackedTouchableOpacity as TouchableOpacity } from "../../components/TrackedTouchable";
import MapView, { Circle, Marker } from "react-native-maps";
import * as Location from "expo-location";
import { useNavigation } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import { PilotCardView } from "./DiscoverPilotsScreen";
import api from "../../service/api";
import Toast from "../../components/Toast";
import { Analytics } from "../../service/analytics";

const RADIUS_KM = 30;
const INDIA = { latitude: 11.1271, longitude: 78.6569, latitudeDelta: 6, longitudeDelta: 6 }; // Tamil Nadu default

export default function ServicePilotsMap({ serviceId, serviceName, colors = {}, isDark = false }) {
    const navigation = useNavigation();
    const mapRef = useRef(null);
    const listRef = useRef(null);
    const [coords, setCoords] = useState(null);
    const [pilots, setPilots] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [selectedId, setSelectedId] = useState(null);

    useEffect(() => {
        if (!serviceId) return;
        let mounted = true;
        (async () => {
            setLoading(true);
            setError(null);
            let c = null;
            try {
                const { status } = await Location.requestForegroundPermissionsAsync();
                if (status === "granted") {
                    const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
                    c = { lat: pos.coords.latitude, lng: pos.coords.longitude };
                }
            } catch {

            }
            try {
                const res = await api.get(`/v1/pilots/discover/services/${serviceId}`, {
                    params: { ...(c ?? {}), radiusKm: RADIUS_KM },
                });
                if (!mounted) return;
                setCoords(c);
                setPilots(res.data?.data ?? []);
            } catch {
                if (mounted) setError("Couldn't load pilots right now");
            } finally {
                if (mounted) setLoading(false);
            }
        })();
        return () => { mounted = false; };
    }, [serviceId]);

    const onMap = pilots.filter((p) => p.approxLat != null && p.approxLng != null);

    // Ella pilots um + customer um map la theriyura maadhiri zoom
    const fitAll = () => {
        const points = onMap.map((p) => ({ latitude: p.approxLat, longitude: p.approxLng }));
        if (coords) points.push({ latitude: coords.lat, longitude: coords.lng });
        if (points.length === 0 || !mapRef.current) return;
        if (points.length === 1) {
            mapRef.current.animateToRegion({ ...points[0], latitudeDelta: 0.2, longitudeDelta: 0.2 }, 400);
            return;
        }
        mapRef.current.fitToCoordinates(points, {
            edgePadding: { top: 40, right: 40, bottom: 40, left: 40 },
            animated: true,
        });
    };

    useEffect(() => {
        if (!loading) setTimeout(fitAll, 300);
    }, [loading, pilots.length]);

    const selectPilot = (pilot, index) => {
        setSelectedId(pilot.id);
        if (pilot.approxLat != null) {
            mapRef.current?.animateToRegion(
                { latitude: pilot.approxLat, longitude: pilot.approxLng, latitudeDelta: 0.08, longitudeDelta: 0.08 },
                400
            );
        }
        if (index != null && index >= 0) listRef.current?.scrollToIndex({ index, animated: true, viewPosition: 0.5 });
    };

    const openProfile = (pilot) => navigation.navigate("PilotProfile", { pilotId: pilot.id, coords });

    const text = colors.text ?? "#111";
    const sub = colors.textSecondary ?? "#666";
    const card = colors.card ?? "#fff";
    const border = colors.border ?? "#eee";
    const onlineCount = pilots.filter((p) => p.online).length;

    return (
        <View style={styles.section}>
            <View style={styles.titleRow}>
                <View style={{ flex: 1 }}>
                    <Text style={[styles.title, { color: text }]}>Pilots near you</Text>
                    <Text style={[styles.caption, { color: sub }]}>
                        {loading
                            ? "Finding pilots…"
                            : pilots.length === 0
                                ? `No ${serviceName ? serviceName + " " : ""}pilots within ${RADIUS_KM} km yet`
                                : `${pilots.length} specialist${pilots.length > 1 ? "s" : ""}${coords ? ` within ${RADIUS_KM} km` : ""} · ${onlineCount} online`}
                    </Text>
                </View>
                {pilots.length > 0 && (
                    <TouchableOpacity
                        onPress={() => navigation.navigate("ServicePilots", { serviceId, serviceName, coords })}
                    >
                        <Text style={styles.seeAll}>See all</Text>
                    </TouchableOpacity>
                )}
            </View>

            <View style={[styles.mapWrap, { borderColor: border }]}>
                <MapView
                    ref={mapRef}
                    style={StyleSheet.absoluteFill}
                    initialRegion={
                        coords
                            ? { latitude: coords.lat, longitude: coords.lng, latitudeDelta: 0.5, longitudeDelta: 0.5 }
                            : INDIA
                    }
                    showsUserLocation={!!coords}
                    showsMyLocationButton={false}
                    toolbarEnabled={false}
                    userInterfaceStyle={isDark ? "dark" : "light"}
                    onMapReady={fitAll}
                >
                    {coords && (
                        <Circle
                            center={{ latitude: coords.lat, longitude: coords.lng }}
                            radius={RADIUS_KM * 1000}
                            strokeColor="rgba(234,179,8,0.6)"
                            fillColor="rgba(234,179,8,0.08)"
                        />
                    )}
                    {onMap.map((p) => {
                        const active = p.id === selectedId;
                        return (
                            <Marker
                                key={`${p.id}-${active}`}
                                coordinate={{ latitude: p.approxLat, longitude: p.approxLng }}
                                onPress={() => {
                                    Analytics.logButton("pilot_map_marker_tap");
                                    selectPilot(p, pilots.findIndex((x) => x.id === p.id));
                                }}
                                tracksViewChanges={false}
                                anchor={{ x: 0.5, y: 0.5 }}
                            >
                                <View
                                    style={[
                                        styles.pin,
                                        {
                                            backgroundColor: active ? "#1E3A8A" : "#eab308",
                                            transform: [{ scale: active ? 1.2 : 1 }],
                                        },
                                    ]}
                                >
                                    <Text style={styles.pinText}>
                                        {(p.fullName || "?").trim().charAt(0).toUpperCase()}
                                    </Text>
                                    {p.online && <View style={styles.pinOnline} />}
                                </View>
                            </Marker>
                        );
                    })}
                </MapView>

                {loading && (
                    <View style={styles.overlay}>
                        <ActivityIndicator color="#1E3A8A" />
                    </View>
                )}
                {!loading && error && (
                    <View style={styles.overlay}>
                        <Text style={{ color: "#fff" }}>{error}</Text>
                    </View>
                )}
                {!loading && onMap.length > 0 && (
                    <TouchableOpacity style={[styles.fitBtn, { backgroundColor: card }]} onPress={fitAll}>
                        <Ionicons name="scan-outline" size={18} color={text} />
                    </TouchableOpacity>
                )}
            </View>

            {pilots.length > 0 && (
                <FlatList
                    ref={listRef}
                    horizontal
                    data={pilots}
                    keyExtractor={(p) => String(p.id)}
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={{ paddingTop: 12 }}
                    onScrollToIndexFailed={() => { }}
                    renderItem={({ item, index }) => (
                        <View
                            style={{
                                borderRadius: 16,
                                borderWidth: 2,
                                borderColor: item.id === selectedId ? "#1E3A8A" : "transparent",
                                marginRight: 4,
                            }}
                        >
                            <PilotCardView
                                pilot={item}
                                // first tap = map la kaatum, second tap = profile open
                                onPress={() => (item.id === selectedId ? openProfile(item) : selectPilot(item, index))}
                            />
                        </View>
                    )}
                />
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    section: { marginTop: 20, paddingHorizontal: 20 },
    titleRow: { flexDirection: "row", alignItems: "flex-end", marginBottom: 10 },
    title: { fontSize: 19, fontWeight: "700" },
    caption: { fontSize: 13, marginTop: 2 },
    seeAll: { color: "#eab308", fontWeight: "700", fontSize: 14 },
    mapWrap: { height: 220, borderRadius: 16, overflow: "hidden", borderWidth: 1 },
    overlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: "rgba(0,0,0,0.25)",
        alignItems: "center",
        justifyContent: "center",
    },
    fitBtn: {
        position: "absolute",
        right: 10,
        top: 10,
        width: 36,
        height: 36,
        borderRadius: 18,
        alignItems: "center",
        justifyContent: "center",
        elevation: 3,
        shadowColor: "#000",
        shadowOpacity: 0.15,
        shadowRadius: 4,
        shadowOffset: { width: 0, height: 2 },
    },
    pin: {
        width: 32,
        height: 32,
        borderRadius: 16,
        alignItems: "center",
        justifyContent: "center",
        borderWidth: 2,
        borderColor: "#fff",
    },
    pinText: { color: "#fff", fontWeight: "800", fontSize: 14 },
    pinOnline: {
        position: "absolute",
        right: -2,
        bottom: -2,
        width: 11,
        height: 11,
        borderRadius: 6,
        backgroundColor: "#22c55e",
        borderWidth: 2,
        borderColor: "#fff",
    },
});