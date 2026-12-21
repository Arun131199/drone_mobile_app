import React, { useEffect, useState } from "react";
import { ActivityIndicator, Alert, FlatList, Text, View } from "react-native";
import { TrackedSwitch as Switch } from "../../components/TrackedTouchable";
import { errorText } from "../../utils/errorText";
import api from "../../service/api"; 
import { PilotCardView } from "./../discoverScreen/DiscoverPilotsScreen";

export default function ServicePilotsScreen({ route, navigation }) {
    const { serviceId, serviceName, coords } = route.params;
    const [pilots, setPilots] = useState([]);
    const [onlineOnly, setOnlineOnly] = useState(false);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        navigation.setOptions({ title: serviceName });
        setLoading(true);
        api.get(`/v1/pilots/discover/services/${serviceId}`,
            {
                params: {
                    ...(coords ?? {}), radiusKm: 30, onlineOnly
                }
            })
            .then((res) => setPilots(res.data?.data ?? []))
            .catch((error) => Alert.alert("Could not load pilots", errorText(error)))
            .finally(() => setLoading(false));
    }, [serviceId, onlineOnly]);

    return (
        <View
            style={{
                flex: 1,
                backgroundColor: "#fff",
                padding: 16
            }}
        >
            <View
                style={{
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "space-between",
                    marginBottom: 12
                }}
            >
                <Text
                    style={{ color: "#666" }}
                >
                    {pilots.length} specialists near you
                </Text>
                <View
                    style={{
                        flexDirection: "row",
                        alignItems: "center",
                        gap: 6
                    }}
                >
                    <Text>Online only</Text>
                    <Switch value={onlineOnly} onValueChange={setOnlineOnly} />
                </View>
            </View>
            {loading ? <ActivityIndicator /> : (
                <FlatList
                    data={pilots}
                    keyExtractor={(p) => String(p.id)}
                    ListEmptyComponent={
                        <Text style={{
                            color: "#666"
                        }}
                        >
                            No pilots for this service nearby.
                        </Text>
                    }
                    renderItem={({ item }) =>
                        <PilotCardView
                            wide
                            pilot={item}
                            onPress={() => navigation.navigate("PilotProfile", { pilotId: item.id, coords })}
                        />
                    }
                />
            )}
        </View>
    );
}
