import React, { useEffect, useState } from "react";
import { ActivityIndicator, Alert, Image, ScrollView, Text, View } from "react-native";
import { TrackedTouchableOpacity as TouchableOpacity } from "../../components/TrackedTouchable";
import { errorText } from "../../utils/errorText";
import api from "../../service/api";
import { getServiceById } from "../../service/serviceApi";
import { mapServiceToUI } from "../../utils/serviceMapper";
import { Avatar } from "./DiscoverPilotsScreen";


export default function PilotProfileScreen({ route, navigation }) {
    const { pilotId, coords } = route.params;
    const [p, setP] = useState(null);

    useEffect(() => {
        api.get(
            `/v1/pilots/profile/${pilotId}`, { params: coords ?? {} }
        ).then((r) => setP(r.data?.data)).catch((error) => {
            Alert.alert("Could not load this pilot", errorText(error));
            navigation.goBack();
        });
    }, [pilotId]);

    const handleOpenService = async (serviceId) => {
        try {
            const service = await getServiceById(serviceId);
            if (!service) {
                Alert.alert("Could not load service", "This service is no longer available.");
                return;
            }
            navigation.navigate("ServiceDetail", { service: mapServiceToUI(service) });
        } catch (error) {
            Alert.alert("Could not load service", errorText(error));
        }
    };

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
                        onPress={() => handleOpenService(s.id)}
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
