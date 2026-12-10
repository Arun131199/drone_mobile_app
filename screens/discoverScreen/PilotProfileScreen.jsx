import React, { useEffect, useState } from "react";
import { ActivityIndicator, Image, ScrollView, Text, TouchableOpacity, View } from "react-native";
import api from "../../service/api";
import { Avatar } from "./DiscoverPilotsScreen";


export default function PilotProfileScreen({ route, navigation }) {
    const { pilotId, coords } = route.params;
    const [p, setP] = useState(null);

    useEffect(() => {
        api.get(
            `/api/v1/pilots/profile/${pilotId}`, { params: coords ?? {} }
        ).then((r) => setP(r.data?.data));
    }, [pilotId]);

    if (!p) return <ActivityIndicator style={{ marginTop: 40 }} />;
    return (
        <ScrollView
            style={{
                flex: 1,
                backgroundColor: "#fff"
            }}
            contentContainerStyle={{
                padding: 20,
                alignItems: "center"
            }}
        >
            <Avatar uri={p.profileImage} name={p.fullName} size={96} />
            <Text
                style={{
                    fontSize: 20,
                    fontWeight: "700",
                    marginTop: 10
                }}
            >
                {p.fullName}
            </Text>
            <Text
                style={{
                    color: p.online ? "#16a34a" : "#999"
                }}
            >
                {p.online ? "● Online now" : "Offline"}
            </Text>
            <Text
                style={{
                    color: "#666",
                    marginTop: 4
                }}
            >
                ⭐ {p.rating?.toFixed(1)} ({p.ratingCount}) · {p.completedJobs} jobs{p.distanceKm != null ? ` · ${p.distanceKm} km` : ""}
            </Text>
            {p.experienceYears != null &&
                <Text style={{ marginTop: 4 }}>
                    {p.experienceYears} years experience{p.droneModel ? ` · ${p.droneModel}` : ""}
                </Text>}
            {p.bio ?
                <Text style={{
                    marginTop: 12,
                    color: "#444",
                    textAlign: "center"
                }}
                >
                    {p.bio}
                </Text>
                : null}
            <Text
                style={{
                    alignSelf: "flex-start",
                    fontWeight: "600",
                    marginTop: 20,
                    marginBottom: 8
                }}
            >
                Specialist in
            </Text>
            <View
                style={{
                    flexDirection: "row",
                    flexWrap: "wrap",
                    gap: 8,
                    alignSelf: "flex-start"
                }}
            >
                {p.specialities.map((s) => (
                    <TouchableOpacity
                        key={s.id}
                        onPress={() => navigation.navigate("ServiceDetails", { serviceId: s.id })}
                        style={{
                            backgroundColor: "#fff7d6",
                            paddingHorizontal: 12,
                            paddingVertical: 6,
                            borderRadius: 16
                        }}
                    >
                        <Text
                            style={{ color: "#8a6a00" }}
                        >
                            {s.serviceName} →
                        </Text>
                    </TouchableOpacity>
                ))}
            </View>
        </ScrollView>
    );
}
