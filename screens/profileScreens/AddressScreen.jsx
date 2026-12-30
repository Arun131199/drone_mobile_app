import { showLoginDialog } from "../../components/AppDialog";
import { errorText } from "../../utils/errorText";
import { Ionicons } from "@expo/vector-icons";
import { ScrollView, Text, TouchableOpacity, View, StyleSheet, Dimensions, Alert, Modal, TextInput } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useDispatch, useSelector } from "react-redux";
import { useNavigation } from "@react-navigation/native";
import { useState, useEffect, useCallback } from "react";
import { useTheme } from "../../contexts/ThemeContext";
import { setAddresses, addAddress, updateAddress, removeAddress } from "../../redux/addressSlice";
import {
    getUserAddresses,
    addUserAddress,
    updateUserAddress,
    deleteUserAddress,
    setDefaultAddress,
} from "../../service/addressApi";
import { lookupPincode } from "../../service/pincodeApi";
import MapPickerModal from "../../components/MapPickerModal";
import { Analytics } from "../../service/analytics";

const { width } = Dimensions.get('window');

const addressTypeOptions = ["HOME", "WORK", "OTHERS"];

const emptyForm = {
    addressType: "HOME",
    fullName: "",
    mobile: "",
    houseNo: "",
    streetName: "",
    landmark: "",
    city: "",
    state: "",
    pincode: "",
    isDefault: false,
    latitude: null,
    longitude: null,
};

export default function AddressScreen() {
    const getAddress = useSelector((state) => state.address.addressItem);
    const currentUser = useSelector((state) => state.auth.user);
    const navigation = useNavigation();
    const dispatch = useDispatch();
    const { isDark, colors } = useTheme();
    const [addNewAddress, setAddAddress] = useState(emptyForm);
    const [openModal, setOpenModal] = useState(null);
    const [editingId, setEditingId] = useState(null);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [pincodeLoading, setPincodeLoading] = useState(false);
    const [mapPickerVisible, setMapPickerVisible] = useState(false);

    const loadAddresses = useCallback(async () => {
        if (!currentUser?.id) {
            setLoading(false);
            return;
        }
        setLoading(true);
        try {
            const data = await getUserAddresses(currentUser.id);
            dispatch(setAddresses(data));
        } catch (error) {
            Alert.alert("Failed to load addresses", error);
        } finally {
            setLoading(false);
        }
    }, [currentUser?.id, dispatch]);

    useEffect(() => {
        loadAddresses();
    }, [loadAddresses]);

    const handleMapConfirm = (addressData) => {
        handleOnchange("streetName", addressData.address);
        handleOnchange("pincode", addressData.postalCode);
        handleOnchange("city", addressData.city);
        handleOnchange("state", addressData.state);
        // last: a pincode change clears the pin
        setAddAddress((prev) => ({ ...prev, latitude: addressData.latitude, longitude: addressData.longitude }));
    };

    const handleOnchange = async (name, value) => {
        if (name === "pincode") {
            setAddAddress((prev) => ({ ...prev, pincode: value, city: "", state: "", latitude: null, longitude: null }));

            if (/^\d{6}$/.test(value)) {
                setPincodeLoading(true);
                const locationData = await lookupPincode(value);
                setPincodeLoading(false);

                if (locationData) {
                    setAddAddress((prev) => ({
                        ...prev,
                        city: locationData.city,
                        state: locationData.state
                    }));
                } else {
                    Alert.alert("Invalid Pincode", "Could not find city/state for this pincode. Please check and try again.");
                }
            }
        } else {
            setAddAddress((prev) => ({
                ...prev,
                [name]: value
            }))
        }
    }

    const handleAddAddress = () => {
        Analytics.logButton("add_new_address");
        setAddAddress(emptyForm);
        setEditingId(null);
        setOpenModal(true);
    };

    const handleEditAddress = (item) => {
        Analytics.logButton("edit_address", {
            address_type: item.addressType || "HOME",
        });

        setAddAddress({
            addressType: item.addressType || "HOME",
            fullName: item.fullName || "",
            mobile: item.mobile || "",
            houseNo: item.houseNo || "",
            streetName: item.address || "",
            landmark: item.landmark || "",
            city: item.city || "",
            state: item.state || "",
            pincode: item.postalCode || "",
            isDefault: item.isDefault || false,
            latitude: item.latitude ?? null,
            longitude: item.longitude ?? null,
        });

        setEditingId(item.id);
        setOpenModal(true);
    };

    const validateForm = () => {
        if (!addNewAddress.fullName.trim()) {
            Alert.alert("Error", "Full name is required");
            return false;
        }
        if (!/^[6-9]\d{9}$/.test(addNewAddress.mobile)) {
            Alert.alert("Error", "Enter a valid 10-digit mobile number");
            return false;
        }
        if (!addNewAddress.houseNo.trim() && !addNewAddress.streetName.trim()) {
            Alert.alert("Error", "Address is required");
            return false;
        }
        if (!/^[1-9][0-9]{5}$/.test(addNewAddress.pincode)) {
            Alert.alert("Error", "Enter a valid 6-digit pincode");
            return false;
        }
        if (!addNewAddress.city.trim() || !addNewAddress.state.trim()) {
            Alert.alert("Error", "City/State could not be resolved from this pincode");
            return false;
        }
        return true;
    };

    const handleSaveAddress = async () => {
        Analytics.logButton("address_updated");
        if (!currentUser?.id) {
            showLoginDialog("Log in to save your address.", { returnTo: "Address" });
            return;
        }
        if (!validateForm()) return;

        const payload = {
            addressType: addNewAddress.addressType,
            fullName: addNewAddress.fullName,
            mobile: addNewAddress.mobile,
            address: [addNewAddress.houseNo, addNewAddress.streetName].filter(Boolean).join(", "),
            city: addNewAddress.city,
            state: addNewAddress.state,
            postalCode: addNewAddress.pincode,
            country: "India",
            landmark: addNewAddress.landmark,
            isDefault: addNewAddress.isDefault,
            latitude: addNewAddress.latitude,
            longitude: addNewAddress.longitude,
        };

        setSubmitting(true);
        try {
            if (editingId) {
                const res = await updateUserAddress(currentUser.id, editingId, payload);
                if (res?.success) {
                    dispatch(updateAddress({ id: editingId, ...res.data }));
                    Analytics.logButton("address_added", {
                        address_type: payload.addressType,
                        is_default: payload.isDefault,
                    });
                } else {
                    Alert.alert("Error", res?.message || "Failed to update address");
                    return;
                }
            } else {
                const res = await addUserAddress(currentUser.id, payload);
                if (res?.success) {
                    dispatch(addAddress(res.data));
                    Analytics.logButton("address_added", {
                        address_type: payload.addressType,
                        is_default: payload.isDefault,
                    });
                    Analytics.logButton("address_added", {
                        address_type: payload.addressType,
                        is_default: payload.isDefault,
                    });
                } else {
                    Alert.alert("Error", res?.message || "Failed to add address");
                    return;
                }
            }
            setOpenModal(false);
            loadAddresses();
        } catch (error) {
            Alert.alert("Error", errorText(error, "Something went wrong. Please try again."));
        } finally {
            setSubmitting(false);
        }
    }

    const handleDeleteAddress = (item) => {
        Alert.alert(
            'Delete Address',
            'Are you sure you want to delete this address?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            const res = await deleteUserAddress(currentUser.id, item.id);
                            if (res?.success) {
                                dispatch(removeAddress({ id: item.id }));
                                Analytics.logButton("address_deleted", {
                                    address_type: item.addressType || "HOME",
                                });
                            } else {
                                Alert.alert("Error", res?.message || "Failed to delete address");
                            }
                        } catch (error) {
                            Alert.alert("Error", errorText(error, "Failed to delete address"));
                        }
                    }
                }
            ]
        );
    };

    const handleSetDefault = async (item) => {
        try {
            const res = await setDefaultAddress(currentUser.id, item.id);
            if (res?.success) {
                Analytics.logButton("set_default_address", {
                    address_type: item.addressType || "HOME",
                });

                loadAddresses();
            }
        } catch (error) {
            Alert.alert("Failed to set default address", error);
        }
    };

    const handleSelectAddress = (item) => {
        Analytics.logButton("select_delivery_address", {
            address_type: item.addressType || "HOME",
            is_default: item.isDefault || false,
        });
        const formattedAddress = formatAddress(item);
        Alert.alert('Address Selected', `Delivery to: ${formattedAddress}`);
    };

    const formatAddress = (address) => {
        if (typeof address === 'string') {
            return address;
        }
        const parts = [];
        if (address.address) parts.push(address.address);
        if (address.landmark) parts.push(`(${address.landmark})`);
        if (address.city) parts.push(address.city);
        if (address.state) parts.push(address.state);
        if (address.postalCode) parts.push(address.postalCode);

        return parts.join(', ');
    };

    useEffect(() => {
        Analytics.logScreen("address_screen");
    }, []);

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
            <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
                <View style={[styles.header, { backgroundColor: colors.background }]}>
                    <TouchableOpacity
                        style={[styles.backButton, { backgroundColor: colors.card }]}
                        onPress={() => navigation.goBack()}
                        activeOpacity={0.7}
                    >
                        <Ionicons name="chevron-back" size={28} color={colors.text} />
                    </TouchableOpacity>
                    <Text style={[styles.headerTitle, { color: colors.text }]}>My Addresses</Text>
                    <View style={{ width: 40 }} />
                </View>

                <View style={styles.content}>
                    {loading ? (
                        <Text style={{ textAlign: 'center', marginTop: 40, color: colors.textSecondary }}>Loading addresses...</Text>
                    ) : getAddress?.length === 0 ? (
                        <EmptyAddressView onAddPress={handleAddAddress} colors={colors} />
                    ) : (
                        <AddressListView
                            addresses={getAddress}
                            onEditPress={handleEditAddress}
                            onDeletePress={handleDeleteAddress}
                            onSelectPress={handleSelectAddress}
                            onSetDefaultPress={handleSetDefault}
                            onAddPress={handleAddAddress}
                            formatAddress={formatAddress}
                            colors={colors}
                            isDark={isDark}
                        />
                    )}
                </View>
            </ScrollView>
            <Modal
                visible={!!openModal}
                transparent
                animationType="slide"
                onRequestClose={() => setOpenModal(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContainer}>

                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>{editingId ? "Edit Address" : "Add New Address"}</Text>

                            <TouchableOpacity onPress={() => setOpenModal(false)}>
                                <Ionicons
                                    name="close"
                                    size={26}
                                    color="#111827"
                                />
                            </TouchableOpacity>
                        </View>

                        <ScrollView
                            showsVerticalScrollIndicator={false}
                            keyboardShouldPersistTaps="handled"
                        >
                            <View style={styles.typeRow}>
                                {addressTypeOptions.map((type) => (
                                    <TouchableOpacity
                                        key={type}
                                        style={[styles.typeChip, addNewAddress.addressType === type && styles.typeChipActive]}
                                        onPress={() => handleOnchange("addressType", type)}
                                    >
                                        <Text style={[styles.typeChipText, addNewAddress.addressType === type && styles.typeChipTextActive]}>
                                            {type.charAt(0) + type.slice(1).toLowerCase()}
                                        </Text>
                                    </TouchableOpacity>
                                ))}
                            </View>

                            <TextInput
                                style={styles.input}
                                value={addNewAddress.fullName}
                                placeholder="Full Name"
                                placeholderTextColor="#9CA3AF"
                                onChangeText={(text) => handleOnchange("fullName", text)}
                            />

                            <TextInput
                                style={styles.input}
                                value={addNewAddress.mobile}
                                placeholder="Mobile Number"
                                placeholderTextColor="#9CA3AF"
                                keyboardType="numeric"
                                maxLength={10}
                                onChangeText={(text) => handleOnchange("mobile", text.replace(/\D/g, ""))}
                            />

                            <TouchableOpacity style={styles.mapPickerButton} onPress={() => setMapPickerVisible(true)}>
                                <Ionicons name="location" size={18} color="#eab308" />
                                <Text style={styles.mapPickerButtonText}>Pick Location on Map</Text>
                            </TouchableOpacity>

                            <TextInput
                                style={styles.input}
                                value={addNewAddress.houseNo}
                                placeholder="Building / Flat / Door No"
                                placeholderTextColor="#9CA3AF"
                                onChangeText={(text) => handleOnchange("houseNo", text)}
                            />

                            <TextInput
                                style={styles.input}
                                value={addNewAddress.streetName}
                                placeholder="Street Name"
                                placeholderTextColor="#9CA3AF"
                                onChangeText={(text) => handleOnchange("streetName", text)}
                            />

                            <TextInput
                                style={styles.input}
                                value={addNewAddress.landmark}
                                placeholder="Nearest Landmark"
                                placeholderTextColor="#9CA3AF"
                                onChangeText={(text) => handleOnchange("landmark", text)}
                            />

                            <TextInput
                                style={styles.input}
                                value={addNewAddress.pincode}
                                placeholder="Pincode"
                                placeholderTextColor="#9CA3AF"
                                keyboardType="numeric"
                                maxLength={6}
                                onChangeText={(text) => handleOnchange("pincode", text)}
                            />

                            <TextInput
                                style={[styles.input, styles.disabledInput]}
                                value={addNewAddress.city}
                                placeholder={pincodeLoading ? "Fetching..." : "City"}
                                editable={false}
                            />

                            <TextInput
                                style={[styles.input, styles.disabledInput]}
                                value={addNewAddress.state}
                                placeholder={pincodeLoading ? "Fetching..." : "State"}
                                editable={false}
                            />

                            <TouchableOpacity
                                style={styles.defaultToggleRow}
                                onPress={() => handleOnchange("isDefault", !addNewAddress.isDefault)}
                            >
                                <Ionicons
                                    name={addNewAddress.isDefault ? "checkbox" : "square-outline"}
                                    size={22}
                                    color="#eab308"
                                />
                                <Text style={styles.defaultToggleText}>Set as default address</Text>
                            </TouchableOpacity>

                        </ScrollView>

                        <View style={styles.buttonRow}>

                            <TouchableOpacity
                                style={styles.cancelBtn}
                                onPress={() => setOpenModal(false)}
                            >
                                <Text style={styles.cancelText}>Cancel</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={[styles.saveBtn, submitting && { opacity: 0.6 }]}
                                onPress={handleSaveAddress}
                                disabled={submitting}
                            >
                                <Text style={styles.saveText}>{submitting ? "Saving..." : "Save Address"}</Text>
                            </TouchableOpacity>

                        </View>

                    </View>
                </View>
            </Modal>
            <MapPickerModal
                visible={mapPickerVisible}
                onClose={() => setMapPickerVisible(false)}
                onConfirm={handleMapConfirm}
            />
        </SafeAreaView>
    );
}

const EmptyAddressView = ({ onAddPress, colors }) => (
    <View style={styles.emptyContainer}>
        <View style={[styles.emptyIconContainer, { backgroundColor: 'rgba(234,179,8,0.15)' }]}>
            <Ionicons name="location-outline" size={60} color="#eab308" />
        </View>
        <Text style={[styles.emptyTitle, { color: colors.text }]}>No Address Found</Text>
        <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>
            Please add your delivery address to continue shopping
        </Text>
        <TouchableOpacity
            style={styles.addButton}
            onPress={onAddPress}
            activeOpacity={0.8}
        >
            <Ionicons name="add-circle-outline" size={24} color="#fff" />
            <Text style={styles.addButtonText}>Add New Address</Text>
        </TouchableOpacity>
    </View>
);
const AddressListView = ({
    addresses,
    onEditPress,
    onDeletePress,
    onSelectPress,
    onSetDefaultPress,
    onAddPress,
    formatAddress,
    colors,
    isDark,
}) => (
    <View style={styles.listContainer}>
        {addresses.map((item, index) => {
            const formattedAddress = formatAddress(item);

            return (
                <TouchableOpacity
                    key={item.id || index}
                    style={[styles.addressCard, { backgroundColor: colors.card, borderColor: colors.border }]}
                    onPress={() => onSelectPress(item)}
                    activeOpacity={0.7}
                >
                    <View style={styles.addressCardHeader}>
                        <View style={styles.addressTypeContainer}>
                            <Ionicons name="home-outline" size={20} color="#eab308" />
                            <Text style={[styles.addressType, { color: colors.text }]}>
                                {item.addressType ? item.addressType.charAt(0) + item.addressType.slice(1).toLowerCase() : `Address ${index + 1}`}
                            </Text>
                        </View>
                        {item.isDefault ? (
                            <View style={[styles.defaultBadge, { backgroundColor: isDark ? 'rgba(16,185,129,0.15)' : '#e8f5e9' }]}>
                                <Text style={styles.defaultText}>Default</Text>
                            </View>
                        ) : (
                            <TouchableOpacity onPress={() => onSetDefaultPress(item)}>
                                <Text style={styles.setDefaultText}>Set Default</Text>
                            </TouchableOpacity>
                        )}
                    </View>

                    <Text style={[styles.addressText, { color: colors.textSecondary }]}>{item.fullName} · {item.mobile}</Text>
                    <Text style={[styles.addressText, { color: colors.textSecondary }]}>{formattedAddress}</Text>

                    <View style={[styles.addressCardFooter, { borderTopColor: colors.border }]}>
                        <TouchableOpacity
                            style={styles.actionButton}
                            onPress={() => onEditPress(item)}
                        >
                            <Ionicons name="create-outline" size={18} color={colors.textSecondary} />
                            <Text style={[styles.actionButtonText, { color: colors.textSecondary }]}>Edit</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={styles.actionButton}
                            onPress={() => onDeletePress(item)}
                        >
                            <Ionicons name="trash-outline" size={18} color="#ff4444" />
                            <Text style={[styles.actionButtonText, { color: '#ff4444' }]}>Delete</Text>
                        </TouchableOpacity>
                    </View>
                </TouchableOpacity>
            );
        })}

        <TouchableOpacity
            style={[styles.addNewCard, { backgroundColor: isDark ? 'rgba(234,179,8,0.08)' : '#f9f3e0', borderColor: '#eab308' }]}
            onPress={onAddPress}
            activeOpacity={0.8}
        >
            <Ionicons name="add-circle-outline" size={28} color="#eab308" />
            <Text style={styles.addNewText}>Add New Address</Text>
        </TouchableOpacity>
    </View>
);

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f8f9fa',
    },
    scrollContent: {
        flexGrow: 1,
        paddingHorizontal: 20,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 16,
        backgroundColor: '#f8f9fa',
    },
    backButton: {
        backgroundColor: '#fff',
        padding: 8,
        borderRadius: 100,
        width: 44,
        height: 44,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
    },
    headerTitle: {
        fontSize: 22,
        fontWeight: '700',
        color: '#1a1a1a',
        letterSpacing: -0.3,
    },
    content: {
        flex: 1,
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: 60,
        minHeight: 400,
    },
    emptyIconContainer: {
        width: 120,
        height: 120,
        borderRadius: 60,
        backgroundColor: '#e3f2fd',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 24,
    },
    emptyTitle: {
        fontSize: 24,
        fontWeight: '700',
        color: '#1a1a1a',
        marginBottom: 8,
    },
    emptySubtitle: {
        fontSize: 16,
        color: '#666',
        textAlign: 'center',
        marginBottom: 32,
        paddingHorizontal: 20,
        lineHeight: 22,
    },
    addButton: {
        flexDirection: 'row',
        backgroundColor: '#eab308',
        paddingHorizontal: 32,
        paddingVertical: 14,
        borderRadius: 12,
        alignItems: 'center',
        gap: 10,
        shadowColor: '#eab308',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 5,
    },
    addButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
    listContainer: {
        paddingTop: 12,
        paddingBottom: 20,
    },
    addressCard: {
        backgroundColor: '#fff',
        borderRadius: 16,
        padding: 20,
        marginBottom: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.06,
        shadowRadius: 8,
        elevation: 3,
        borderWidth: 1,
        borderColor: '#f0f0f0',
    },
    addressCardHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 12,
    },
    addressTypeContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    addressType: {
        fontSize: 14,
        fontWeight: '600',
        color: '#1a1a1a',
    },
    defaultBadge: {
        backgroundColor: '#e8f5e9',
        paddingHorizontal: 12,
        paddingVertical: 4,
        borderRadius: 20,
    },
    defaultText: {
        fontSize: 11,
        fontWeight: '600',
        color: '#2e7d32',
    },
    setDefaultText: {
        fontSize: 12,
        color: '#eab308',
        fontWeight: '600',
    },
    addressText: {
        fontSize: 15,
        color: '#444',
        lineHeight: 22,
        marginBottom: 4,
    },
    addressCardFooter: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
        gap: 16,
        borderTopWidth: 1,
        borderTopColor: '#f0f0f0',
        paddingTop: 12,
        marginTop: 12,
    },
    actionButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        paddingVertical: 6,
        paddingHorizontal: 12,
        borderRadius: 8,
    },
    actionButtonText: {
        fontSize: 14,
        color: '#555',
        fontWeight: '500',
    },
    addNewCard: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#f9f3e0',
        borderRadius: 16,
        paddingVertical: 16,
        gap: 10,
        borderWidth: 2,
        borderColor: '#eab308',
        borderStyle: 'dashed',
        marginTop: 4,
    },
    addNewText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#eab308',
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: "rgba(0,0,0,0.45)",
        justifyContent: "center",
        paddingHorizontal: 18,
    },

    modalContainer: {
        backgroundColor: "#fff",
        borderRadius: 18,
        padding: 20,
        maxHeight: "85%",
    },

    modalHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 20,
    },

    modalTitle: {
        fontSize: 20,
        fontWeight: "700",
        color: "#111827",
    },

    typeRow: {
        flexDirection: 'row',
        gap: 10,
        marginBottom: 16,
    },

    typeChip: {
        flex: 1,
        borderWidth: 1,
        borderColor: '#E5E7EB',
        borderRadius: 10,
        paddingVertical: 10,
        alignItems: 'center',
    },

    typeChipActive: {
        backgroundColor: '#eab308',
        borderColor: '#eab308',
    },

    typeChipText: {
        fontSize: 13,
        fontWeight: '600',
        color: '#6B7280',
    },

    typeChipTextActive: {
        color: '#fff',
    },

    input: {
        borderWidth: 1,
        borderColor: "#E5E7EB",
        borderRadius: 12,
        paddingHorizontal: 15,
        paddingVertical: 14,
        fontSize: 15,
        color: "#111827",
        marginBottom: 15,
        backgroundColor: "#fff",
    },

    disabledInput: {
        backgroundColor: "#F3F4F6",
        color: "#6B7280",
    },

    defaultToggleRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        marginBottom: 10,
    },

    defaultToggleText: {
        fontSize: 14,
        color: '#374151',
        fontWeight: '500',
    },

    buttonRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginTop: 20,
    },

    cancelBtn: {
        flex: 1,
        borderWidth: 1,
        borderColor: "#D1D5DB",
        paddingVertical: 14,
        borderRadius: 12,
        alignItems: "center",
        marginRight: 10,
    },

    cancelText: {
        color: "#374151",
        fontWeight: "600",
        fontSize: 15,
    },

    saveBtn: {
        flex: 1,
        backgroundColor: "#eab308",
        paddingVertical: 14,
        borderRadius: 12,
        alignItems: "center",
    },

    saveText: {
        color: "#fff",
        fontWeight: "700",
        fontSize: 15,
    },

    mapPickerButton: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        backgroundColor: "#FEF3C7",
        paddingVertical: 12,
        borderRadius: 10,
        marginBottom: 12,
    },
    mapPickerButtonText: {
        color: "#eab308",
        fontWeight: "700",
        fontSize: 14,
    },
});