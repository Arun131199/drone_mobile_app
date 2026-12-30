import { useState, useRef } from "react";
import { Modal, View, Text, StyleSheet, ActivityIndicator, Alert } from "react-native";
import {
    TrackedTouchableOpacity as TouchableOpacity,
    trackAction,
} from "./TrackedTouchable";
import MapView, { Marker, PROVIDER_GOOGLE } from "react-native-maps";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../contexts/ThemeContext";
import { requestLocationPermission, getCurrentLocation, reverseGeocode } from "../utils/reverseGeocode";

/** pinOnly: only the point is needed, so the address is not looked up. */
export default function MapPickerModal({ visible, onClose, onConfirm, pinOnly = false }) {
    const { colors } = useTheme();
    const mapRef = useRef(null);
    const [marker, setMarker] = useState({ latitude: 13.0827, longitude: 80.2707 }); // Chennai default
    const [picked, setPicked] = useState(false); // false = still the default point, not the user's place
    const [loadingLocation, setLoadingLocation] = useState(false);
    const [confirming, setConfirming] = useState(false);

    const handleUseCurrentLocation = async () => {
        setLoadingLocation(true);
        try {
            const granted = await requestLocationPermission();
            if (!granted) {
                Alert.alert("Permission Denied", "Please allow location access to use this feature.");
                setLoadingLocation(false);
                return;
            }
            const coords = await getCurrentLocation();
            setMarker(coords);
            setPicked(true);
            mapRef.current?.animateToRegion({
                ...coords,
                latitudeDelta: 0.01,
                longitudeDelta: 0.01,
            });
        } catch (error) {
            Alert.alert("Error", "Could not fetch your current location.");
        } finally {
            setLoadingLocation(false);
        }
    };

    const handleMapPress = (e) => {
        setMarker(e.nativeEvent.coordinate);
        setPicked(true);
    };

    const handleConfirm = async () => {
        if (!picked) {
            Alert.alert("Pick your location", "Tap your place on the map, drag the pin, or use the current location button.");
            return;
        }
        if (pinOnly) {
            onConfirm({ latitude: marker.latitude, longitude: marker.longitude });
            onClose();
            return;
        }
        setConfirming(true);
        try {
            const addressData = await reverseGeocode(marker.latitude, marker.longitude);
            if (addressData) {
                onConfirm({ ...addressData, latitude: marker.latitude, longitude: marker.longitude });
                onClose();
            } else {
                Alert.alert("Error", "Could not determine address for this location. Please try a different spot.");
            }
        } catch (error) {
            Alert.alert("Error", "Failed to fetch address details.");
        } finally {
            setConfirming(false);
        }
    };

    return (
        <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
            <View style={{ flex: 1, backgroundColor: colors.background }}>
                <View style={[styles.header, { borderBottomColor: colors.border }]}>
                    <TouchableOpacity onPress={onClose}>
                        <Ionicons name="close" size={26} color={colors.text} />
                    </TouchableOpacity>
                    <Text style={[styles.headerTitle, { color: colors.text }]}>Pick Location</Text>
                    <View style={{ width: 26 }} />
                </View>

                <MapView
                    ref={mapRef}
                    style={{ flex: 1 }}
                    provider={PROVIDER_GOOGLE}
                    initialRegion={{
                        ...marker,
                        latitudeDelta: 0.05,
                        longitudeDelta: 0.05,
                    }}
                    onPress={trackAction("location_map_tap", handleMapPress)}
                >
                    <Marker
                        coordinate={marker}
                        draggable
                        onDragEnd={trackAction("location_marker_drag", handleMapPress)}
                    />
                </MapView>

                <TouchableOpacity style={styles.currentLocationBtn} onPress={handleUseCurrentLocation} disabled={loadingLocation}>
                    {loadingLocation ? <ActivityIndicator color="#eab308" size="small" /> : <Ionicons name="locate" size={22} color="#eab308" />}
                </TouchableOpacity>

                <View style={[styles.footer, { backgroundColor: colors.card, borderTopColor: colors.border }]}>
                    <Text style={[styles.hintText, { color: colors.textSecondary }]}>
                        Tap on the map or drag the pin to your exact location
                    </Text>
                    <TouchableOpacity style={styles.confirmBtn} onPress={handleConfirm} disabled={confirming}>
                        {confirming ? <ActivityIndicator color="#fff" /> : <Text style={styles.confirmBtnText}>Confirm Location</Text>}
                    </TouchableOpacity>
                </View>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    header: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        padding: 16,
        borderBottomWidth: 1,
    },
    headerTitle: { fontSize: 17, fontWeight: "700" },
    currentLocationBtn: {
        position: "absolute",
        right: 16,
        bottom: 130,
        backgroundColor: "#fff",
        width: 46,
        height: 46,
        borderRadius: 23,
        justifyContent: "center",
        alignItems: "center",
        shadowColor: "#000",
        shadowOpacity: 0.15,
        shadowRadius: 6,
        elevation: 4,
    },
    footer: { padding: 16, borderTopWidth: 1 },
    hintText: { fontSize: 12, textAlign: "center", marginBottom: 12 },
    confirmBtn: {
        backgroundColor: "#eab308",
        paddingVertical: 14,
        borderRadius: 12,
        alignItems: "center",
    },
    confirmBtnText: { color: "#fff", fontSize: 15, fontWeight: "700" },
});