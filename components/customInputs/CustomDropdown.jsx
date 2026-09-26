import React, { useState } from "react";
import {
    View,
    Text,
    TouchableOpacity,
    FlatList,
    Modal,
    StyleSheet,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../../contexts/ThemeContext";

export default function CustomDropdown({
    data,
    placeholder = "Select Item",
    value,
    onSelect,
}) {
    const [visible, setVisible] = useState(false);
    const { colors } = useTheme();
    const selectedItem = data.find((item) => item.value === value);

    return (
        <View>
            {/* Dropdown Button */}
            <TouchableOpacity
                style={[styles.dropdown, { backgroundColor: colors.background, borderColor: colors.border }]}
                onPress={() => setVisible(true)}
            >
                <Text
                    style={[
                        styles.text,
                        { color: colors.text },
                        !selectedItem && { color: colors.textSecondary },
                    ]}
                >
                    {selectedItem ? selectedItem.label : placeholder}
                </Text>

                <Ionicons
                    name={visible ? "chevron-up" : "chevron-down"}
                    size={20}
                    color={colors.textSecondary}
                />
            </TouchableOpacity>

            {/* Modal */}
            <Modal
                visible={visible}
                transparent
                animationType="fade"
            >
                <TouchableOpacity
                    style={styles.overlay}
                    activeOpacity={1}
                    onPress={() => setVisible(false)}
                >
                    <View style={[styles.modal, { backgroundColor: colors.card }]}>
                        <FlatList
                            data={data}
                            keyExtractor={(item) => item.value.toString()}
                            renderItem={({ item }) => (
                                <TouchableOpacity
                                    style={[styles.item, { borderBottomColor: colors.border }]}
                                    onPress={() => {
                                        onSelect(item.value);
                                        setVisible(false);
                                    }}
                                >
                                    <Text style={[styles.itemText, { color: colors.text }]}>
                                        {item.label}
                                    </Text>
                                </TouchableOpacity>
                            )}
                        />
                    </View>
                </TouchableOpacity>
            </Modal>
        </View>
    );
}

const styles = StyleSheet.create({
    dropdown: {
        borderWidth: 1,
        borderColor: "#ddd",
        borderRadius: 10,
        height: 50,
        paddingHorizontal: 15,
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        backgroundColor: "#fff",
    },

    text: {
        fontSize: 16,
        color: "#222",
    },

    overlay: {
        flex: 1,
        backgroundColor: "rgba(0,0,0,0.25)",
        justifyContent: "center",
        paddingHorizontal: 20,
    },

    modal: {
        backgroundColor: "#fff",
        borderRadius: 12,
        maxHeight: 300,
    },

    item: {
        padding: 16,
        borderBottomWidth: 0.5,
        borderBottomColor: "#ddd",
    },

    itemText: {
        fontSize: 16,
    },
});