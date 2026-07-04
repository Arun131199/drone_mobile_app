import { Ionicons } from "@expo/vector-icons";
import { ScrollView, Text, TouchableOpacity, View, StyleSheet, Dimensions, Alert, Modal, TextInput } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useDispatch, useSelector } from "react-redux";
import { useNavigation } from "@react-navigation/native";
import { useState } from "react";
import { getCityStateFromPincode } from "../../utils/pincodeData";
import { addAddress } from "../../redux/addressSlice";

const { width } = Dimensions.get('window');

export default function AddressScreen() {
    const getAddress = useSelector((state) => state.address.addressItem);
    const navigation = useNavigation();
    const dispatch = useDispatch()

    const [addNewAddress, setAddAddress] = useState({
        houseNo: "",
        streetName: "",
        landmark: "",
        city: "",
        pincode: "",
        state: ""
    })

    const [openModal, setOpenModal] = useState(null)

    const handleOnchange = (name, value) => {
        if (name === "pincode") {
            const locationData = getCityStateFromPincode(value);

            if (locationData) {
                setAddAddress((prev) => ({
                    ...prev,
                    [name]: value,
                    city: locationData.city,
                    state: locationData.state
                }));
            } else {
                setAddAddress((prev) => ({
                    ...prev,
                    [name]: value
                }));
            }
        } else {
            setAddAddress((prev) => ({
                ...prev,
                [name]: value
            }))
        }
    }
    const handleAddAddress = () => {
        setOpenModal(true)
    };

    const handleEditAddress = (index) => {

    };

    const handleSaveAddress = () => {
        dispatch(addAddress({
            id: Date.now(),
            ...addNewAddress
        }))
        setOpenModal(false)
    }

    const handleDeleteAddress = (index) => {
        Alert.alert(
            'Delete Address',
            'Are you sure you want to delete this address?',
            [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Delete', style: 'destructive' }
            ]
        );
    };

    const handleSelectAddress = (item) => {
        const formattedAddress = formatAddress(item);
        Alert.alert('Address Selected', `Delivery to: ${formattedAddress}`);
    };

    const formatAddress = (address) => {
        if (typeof address === 'string') {
            return address;
        }
        const parts = [];
        if (address.houseNo) parts.push(address.houseNo);
        if (address.streetName) parts.push(address.streetName);
        if (address.landmark) parts.push(`(${address.landmark})`);
        if (address.city) parts.push(address.city);
        if (address.state) parts.push(address.state);
        if (address.pincode) parts.push(address.pincode);

        return parts.join(', ');
    };

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
                <View style={styles.header}>
                    <TouchableOpacity
                        style={styles.backButton}
                        onPress={() => navigation.goBack()}
                        activeOpacity={0.7}
                    >
                        <Ionicons name="chevron-back" size={28} color="#333" />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>My Addresses</Text>
                    <View style={{ width: 40 }} />
                </View>

                {/* Content */}
                <View style={styles.content}>
                    {getAddress?.length === 0 ? (
                        <EmptyAddressView onAddPress={handleAddAddress} />
                    ) : (
                        <AddressListView
                            addresses={getAddress}
                            onEditPress={handleEditAddress}
                            onDeletePress={handleDeleteAddress}
                            onSelectPress={handleSelectAddress}
                            onAddPress={handleAddAddress}
                            formatAddress={formatAddress}
                        />
                    )}
                </View>
            </ScrollView>
            <Modal
                visible={openModal}
                transparent
                animationType="slide"
                onRequestClose={() => setOpenModal(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContainer}>

                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Add New Address</Text>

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
                                placeholder="City"
                                editable={false}
                            />

                            <TextInput
                                style={[styles.input, styles.disabledInput]}
                                value={addNewAddress.state}
                                placeholder="State"
                                editable={false}
                            />

                        </ScrollView>

                        <View style={styles.buttonRow}>

                            <TouchableOpacity
                                style={styles.cancelBtn}
                                onPress={() => setOpenModal(false)}
                            >
                                <Text style={styles.cancelText}>Cancel</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={styles.saveBtn}
                                onPress={handleSaveAddress}
                            >
                                <Text style={styles.saveText}>Save Address</Text>
                            </TouchableOpacity>

                        </View>

                    </View>
                </View>
            </Modal>
        </SafeAreaView>
    );
}

const EmptyAddressView = ({ onAddPress }) => (
    <View style={styles.emptyContainer}>
        <View style={styles.emptyIconContainer}>
            <Ionicons name="location-outline" size={60} color="#eab308" />
        </View>
        <Text style={styles.emptyTitle}>No Address Found</Text>
        <Text style={styles.emptySubtitle}>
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
    onAddPress,
    formatAddress
}) => (
    <View style={styles.listContainer}>
        {addresses.map((item, index) => {
            const formattedAddress = formatAddress(item);

            return (
                <TouchableOpacity
                    key={item.id || index}
                    style={styles.addressCard}
                    onPress={() => onSelectPress(item)}
                    activeOpacity={0.7}
                >
                    <View style={styles.addressCardHeader}>
                        <View style={styles.addressTypeContainer}>
                            <Ionicons name="home-outline" size={20} color="#eab308" />
                            <Text style={styles.addressType}>
                                {index === 0 ? 'Primary Address' : `Address ${index + 1}`}
                            </Text>
                        </View>
                        {index === 0 && (
                            <View style={styles.defaultBadge}>
                                <Text style={styles.defaultText}>Default</Text>
                            </View>
                        )}
                    </View>

                    <Text style={styles.addressText}>{formattedAddress}</Text>

                    <View style={styles.addressCardFooter}>
                        <TouchableOpacity
                            style={styles.actionButton}
                            onPress={() => onEditPress(index)}
                        >
                            <Ionicons name="create-outline" size={18} color="#555" />
                            <Text style={styles.actionButtonText}>Edit</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={styles.actionButton}
                            onPress={() => onDeletePress(index)}
                        >
                            <Ionicons name="trash-outline" size={18} color="#ff4444" />
                            <Text style={[styles.actionButtonText, { color: '#ff4444' }]}>Delete</Text>
                        </TouchableOpacity>
                    </View>
                </TouchableOpacity>
            );
        })}

        <TouchableOpacity
            style={styles.addNewCard}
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
    addressText: {
        fontSize: 15,
        color: '#444',
        lineHeight: 22,
        marginBottom: 16,
    },
    addressCardFooter: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
        gap: 16,
        borderTopWidth: 1,
        borderTopColor: '#f0f0f0',
        paddingTop: 12,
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
});