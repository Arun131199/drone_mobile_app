import React, { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, Alert, FlatList, Image, ScrollView, Text, View } from "react-native";
import {
    TrackedRefreshControl as RefreshControl,
    TrackedTouchableOpacity as TouchableOpacity,
} from "../../components/TrackedTouchable";
import * as Location from "expo-location";
import { errorText } from "../../utils/errorText";
import api from "../../service/api";

export default function DiscoverPilotsScreen({ navigation }) {
    const [sections, setSections] = useState([]);
    const [coords, setCoords] = useState(null);
    const [loading, setLoading] = useState(true);

    const load = useCallback(async () => {
        setLoading(true);
        try {
            let c = coords;
            if (!c) {
                const { status } = await Location.requestForegroundPermissionsAsync();
                if (status === "granted") {
                    const pos = await Location.getCurrentPositionAsync({});
                    c = { lat: pos.coords.latitude, lng: pos.coords.longitude };
                    setCoords(c);
                }
            }
            const res = await api.get("/v1/pilots/discover", { params: { ...(c ?? {}), radiusKm: 30 } });
            setSections(res.data?.data ?? []);
        } catch (error) {
            Alert.alert("Could not load pilots", errorText(error));
        } finally {
            setLoading(false);
        }
    }, [coords]);

    useEffect(() => { load(); }, []);

    if (loading && sections.length === 0) return <ActivityIndicator style={{ marginTop: 40 }} />;

    return (
        <ScrollView
            refreshControl={<RefreshControl refreshing={loading} onRefresh={load} />}
            style={{ backgroundColor: "#fff" }}>
            <Text
                style={{
                    fontSize: 22,
                    fontWeight: "700",
                    padding: 16
                }}
            >
                Pilots near you
            </Text>
            {sections.length === 0 &&
                <Text
                    style={{
                        paddingHorizontal: 16,
                        color: "#666"
                    }}>
                    No pilots available in your area yet.
                </Text>}
            {sections.map((s) => (
                <View
                    key={s.serviceId}
                    style={{ marginBottom: 20 }}
                >
                    <View
                        style={{
                            flexDirection: "row",
                            justifyContent: "space-between",
                            paddingHorizontal: 16,
                            marginBottom: 8
                        }}
                    >
                        <Text
                            style={{
                                fontSize: 17,
                                fontWeight: "600"
                            }}
                        >
                            {s.serviceName}
                        </Text>
                        <TouchableOpacity
                            onPress={() => navigation.navigate("ServicePilots", { serviceId: s.serviceId, serviceName: s.serviceName, coords })}
                        >
                            <Text
                                style={{ color: "#d4a000", fontWeight: "600" }}
                            >
                                See all ({s.totalPilots})
                            </Text>
                        </TouchableOpacity>
                    </View>
                    <FlatList
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        data={s.pilots}
                        keyExtractor={(p) => String(p.id)}
                        contentContainerStyle={{ paddingHorizontal: 12 }}
                        renderItem={({ item }) =>
                            <PilotCardView
                                pilot={item}
                                onPress={() => navigation.navigate("PilotProfile", { pilotId: item.id, coords })}
                            />
                        }
                    />
                </View>
            ))}
        </ScrollView>
    );
}

export function Avatar({ uri, name, size = 56 }) {
    if (uri) {
        return <Image source={{ uri }} style={{ width: size, height: size, borderRadius: size / 2 }} />;
    }
    const letter = (name || "?").trim().charAt(0).toUpperCase();
    return (
        <View
            style={{
                width: size,
                height: size,
                borderRadius: size / 2,
                backgroundColor: "#fff7d6",
                alignItems: "center",
                justifyContent: "center"
            }}
        >
            <Text style={{
                fontSize: size * 0.4,
                fontWeight: "700", color: "#8a6a00"
            }}
            >{letter}</Text>
        </View>
    );
}

export function PilotCardView({ pilot, onPress, wide }) {
    return (
        <TouchableOpacity onPress={onPress} style={{ width: wide ? "100%" : 160, marginHorizontal: wide ? 0 : 4, marginBottom: wide ? 10 : 0, padding: 12, borderRadius: 14, borderWidth: 1, borderColor: "#eee", backgroundColor: "#fff", flexDirection: wide ? "row" : "column", gap: 10 }}>
            <Avatar uri={pilot.profileImage} name={pilot.fullName} size={56} />
            <View style={{ flex: wide ? 1 : undefined }}>
                <Text numberOfLines={1} style={{ fontWeight: "600" }}>{pilot.fullName}</Text>
                <Text style={{ color: "#666", fontSize: 12 }}>⭐ {pilot.rating?.toFixed(1) ?? "0.0"} · {pilot.completedJobs} jobs</Text>
                {pilot.experienceYears != null && <Text style={{ color: "#666", fontSize: 12 }}>{pilot.experienceYears} yrs experience</Text>}
                <Text style={{ color: "#666", fontSize: 12 }} numberOfLines={1}>
                    📍 {pilot.distanceKm != null ? `${pilot.distanceKm} km away` : [pilot.area, pilot.city].filter(Boolean).join(", ")}
                </Text>
            </View>
        </TouchableOpacity>
    );
}
