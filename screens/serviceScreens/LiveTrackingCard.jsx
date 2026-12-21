import { errorText } from "../../utils/errorText";
import { Ionicons } from "@expo/vector-icons";
import { useCallback, useEffect, useRef, useState } from "react";
import { ActivityIndicator, Image, Linking, StyleSheet, Text, View } from "react-native";
import { TrackedTouchableOpacity as TouchableOpacity } from "../../components/TrackedTouchable";
import MapView, { Marker } from "react-native-maps";

import api from "../../service/api"; 

const POLL_MS = 10000; 

const STATUS_TEXT = {
    ASSIGNED: "Pilot is on the way",
    ARRIVED: "Pilot has arrived",
    IN_PROGRESS: "Service in progress",
    COMPLETED: "Service completed",
    CANCELLED: "Cancelled",
};

function minutesAgo(iso) {
    if (!iso) return null;
    const diff = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
    return diff <= 0 ? "just now" : `${diff} min ago`;
}

export default function LiveTrackingCard({ bookingId }) {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const mapRef = useRef(null);

    const load = useCallback(async () => {
        try {
            const res = await api.get(`/v1/service-enrollments/${bookingId}/tracking`);
            setData(res.data?.data ?? null);
        } catch (e) {
            console.warn("tracking", errorText(e));
        } finally {
            setLoading(false);
        }
    }, [bookingId]);

    useEffect(() => {
        load();
        const t = setInterval(load, POLL_MS);
        return () => clearInterval(t);
    }, [load]);

    useEffect(() => {
        if (!mapRef.current || !data) return;
        const pts = [];
        if (data.pilotLat != null) pts.push({ latitude: data.pilotLat, longitude: data.pilotLng });
        if (data.siteLat != null) pts.push({ latitude: data.siteLat, longitude: data.siteLng });
        if (pts.length > 1) {
            mapRef.current.fitToCoordinates(pts, { edgePadding: { top: 60, right: 60, bottom: 60, left: 60 }, animated: true });
        } else if (pts.length === 1) {
            mapRef.current.animateToRegion({ ...pts[0], latitudeDelta: 0.03, longitudeDelta: 0.03 }, 500);
        }
    }, [data?.pilotLat, data?.pilotLng, data?.siteLat, data?.siteLng]);

    if (loading) {
        return (
            <View style={styles.card}>
                <ActivityIndicator color="#eab308" />
            </View>
        );
    }

    if (!data || !data.pilotName) {
        return (
            <View style={styles.card}>
                <View style={styles.row}>
                    <Ionicons name="time-outline" size={20} color="#eab308" />
                    <Text style={styles.title}>Finding a pilot near you…</Text>
                </View>
                <Text style={styles.muted}>We'll show the pilot's live location here once a pilot accepts your booking.</Text>
            </View>
        );
    }

    const onTheWay = data.jobStatus === "ASSIGNED";
    const hasPilotLoc = data.pilotLat != null;
    const headline = onTheWay
        ? data.etaMinutes != null
            ? `Arriving in ~${data.etaMinutes} min`
            : hasPilotLoc
                ? "Pilot is on the way"
                : "Pilot will start the trip soon"
        : STATUS_TEXT[data.jobStatus] || "Pilot assigned";

    return (
        <View style={styles.card}>
            <Text style={styles.headline}>{headline}</Text>
            {onTheWay && data.distanceKm != null && (
                <Text style={styles.muted}>
                    {data.distanceKm} km away · updated {minutesAgo(data.pilotLocationUpdatedAt)}
                </Text>
            )}

            {(hasPilotLoc || data.siteLat != null) && data.jobStatus !== "COMPLETED" && (
                <MapView
                    ref={mapRef}
                    style={styles.map}
                    initialRegion={{
                        latitude: data.pilotLat ?? data.siteLat,
                        longitude: data.pilotLng ?? data.siteLng,
                        latitudeDelta: 0.05,
                        longitudeDelta: 0.05,
                    }}
                >
                    {data.siteLat != null && (
                        <Marker coordinate={{ latitude: data.siteLat, longitude: data.siteLng }} title="Your location" pinColor="#1E3A8A" />
                    )}
                    {hasPilotLoc && (
                        <Marker coordinate={{ latitude: data.pilotLat, longitude: data.pilotLng }} title={data.pilotName}>
                            <View style={styles.pilotPin}>
                                <Ionicons name="navigate" size={16} color="#fff" />
                            </View>
                        </Marker>
                    )}
                </MapView>
            )}

            <View style={[styles.row, { marginTop: 12 }]}>
                {data.pilotPhoto ? (
                    <Image source={{ uri: data.pilotPhoto }} style={styles.avatar} />
                ) : (
                    <View style={[styles.avatar, styles.avatarFallback]}>
                        <Text style={{ fontWeight: "800", color: "#8a6a00" }}>{data.pilotName.charAt(0)}</Text>
                    </View>
                )}
                <View style={{ flex: 1 }}>
                    <Text style={styles.title}>{data.pilotName}</Text>
                    <Text style={styles.muted}>
                        Vayuratha verified pilot{data.pilotRating ? ` · ⭐ ${Number(data.pilotRating).toFixed(1)}` : ""}
                    </Text>
                </View>
                {data.pilotPhone && data.jobStatus !== "COMPLETED" && (
                    <TouchableOpacity onPress={() => Linking.openURL(`tel:${data.pilotPhone}`)} style={styles.callBtn}>
                        <Ionicons name="call" size={18} color="#fff" />
                    </TouchableOpacity>
                )}
            </View>

            {data.startOtp && (
                <View style={styles.otpBox}>
                    <Text style={styles.otpLabel}>Share this OTP with the pilot to start the service</Text>
                    <Text style={styles.otp}>{data.startOtp.split("").join("  ")}</Text>
                </View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    card: { backgroundColor: "#fff", borderRadius: 16, padding: 16, marginHorizontal: 20, marginTop: 16, borderWidth: 1, borderColor: "#eee" },
    row: { flexDirection: "row", alignItems: "center", gap: 10 },
    headline: { fontSize: 18, fontWeight: "800", color: "#111" },
    title: { fontSize: 15, fontWeight: "700", color: "#111" },
    muted: { fontSize: 12.5, color: "#666", marginTop: 2 },
    map: { height: 200, borderRadius: 12, marginTop: 12 },
    pilotPin: { width: 32, height: 32, borderRadius: 16, backgroundColor: "#eab308", alignItems: "center", justifyContent: "center", borderWidth: 2, borderColor: "#fff" },
    avatar: { width: 44, height: 44, borderRadius: 22 },
    avatarFallback: { backgroundColor: "#fff7d6", alignItems: "center", justifyContent: "center" },
    callBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: "#16a34a", alignItems: "center", justifyContent: "center" },
    otpBox: { marginTop: 14, backgroundColor: "#FEF3C7", borderRadius: 12, padding: 12, alignItems: "center" },
    otpLabel: { fontSize: 12, color: "#92400E" },
    otp: { fontSize: 26, fontWeight: "800", color: "#111", marginTop: 4, letterSpacing: 2 },
});