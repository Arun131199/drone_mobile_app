import React, { useState, useEffect } from "react";
import { ScrollView, View, Text, StyleSheet, StatusBar, Alert } from "react-native";
import { TrackedTouchableOpacity as TouchableOpacity } from "../../components/TrackedTouchable";
import AsyncStorage from "@react-native-async-storage/async-storage";
import i18n from "../../localization/i18n";
import { useTranslation } from "react-i18next";
import { SafeAreaView } from "react-native-safe-area-context";

const languages = [
    {
        code: "en",
        name: "English",
        flag: "🇬🇧",
        nativeName: "English",
    },
    {
        code: "ta",
        name: "Tamil",
        flag: "🇮🇳",
        nativeName: "தமிழ்",
    },
    {
        code: "hi",
        name: "Hindi",
        flag: "🇮🇳",
        nativeName: "हिन्दी",
    }
];

export default function LanguageScreen() {
    const { t } = useTranslation();
    const [selectedLanguage, setSelectedLanguage] = useState(i18n.language || "en");
    const [showSuccess, setShowSuccess] = useState(false);

    useEffect(() => {
        const loadLanguage = async () => {
            const savedLang = await AsyncStorage.getItem("language");
            if (savedLang) {
                setSelectedLanguage(savedLang);
            }
        };
        loadLanguage();
    }, []);

    const changeLanguage = async (code) => {
        try {
            await AsyncStorage.setItem("language", code);
            await i18n.changeLanguage(code);
            setSelectedLanguage(code);

            // Show success feedback
            setShowSuccess(true);
            setTimeout(() => setShowSuccess(false), 2000);
        } catch (error) {
            Alert.alert("Language change failed:", error);
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" backgroundColor="#F8F9FA" />

            <View style={styles.header}>
                <Text style={styles.headerTitle}>
                    🌐 {t("select_language")}
                </Text>
                <Text style={styles.headerSubtitle}>
                    {t("choose_your_preferred_language")}
                </Text>
            </View>

            {showSuccess && (
                <View style={styles.successToast}>
                    <Text style={styles.successText}>
                        ✓ {t("language_updated_successfully")}
                    </Text>
                </View>
            )}

            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.scrollContent}
            >
                {languages.map((item) => {
                    const isSelected = selectedLanguage === item.code;

                    return (
                        <TouchableOpacity
                            key={item.code}
                            style={[
                                styles.card,
                                isSelected && styles.cardSelected,
                            ]}
                            onPress={() => changeLanguage(item.code)}
                            activeOpacity={0.7}
                        >
                            <View style={styles.cardContent}>
                                <View style={styles.cardLeft}>
                                    <Text style={styles.flag}>{item.flag}</Text>
                                    <View>
                                        <Text style={[
                                            styles.languageName,
                                            isSelected && styles.languageNameSelected,
                                        ]}>
                                            {item.name}
                                        </Text>
                                        <Text style={styles.nativeName}>
                                            {item.nativeName}
                                        </Text>
                                    </View>
                                </View>

                                {isSelected && (
                                    <View style={styles.checkmarkContainer}>
                                        <Text style={styles.checkmark}>✓</Text>
                                    </View>
                                )}
                            </View>
                        </TouchableOpacity>
                    );
                })}
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#F8F9FA",
    },

    header: {
        paddingHorizontal: 20,
        paddingTop: 20,
        paddingBottom: 10,
        backgroundColor: "#F8F9FA",
    },

    headerTitle: {
        fontSize: 28,
        fontWeight: "700",
        color: "#1A1A2E",
        marginBottom: 8,
    },

    headerSubtitle: {
        fontSize: 16,
        color: "#6C757D",
        fontWeight: "400",
        marginBottom: 5,
    },

    scrollContent: {
        paddingHorizontal: 20,
        paddingTop: 10,
        paddingBottom: 30,
    },

    card: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingVertical: 18,
        paddingHorizontal: 20,
        marginBottom: 12,
        borderRadius: 16,
        backgroundColor: "#FFFFFF",
        borderWidth: 2,
        borderColor: "transparent",
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
    },

    cardSelected: {
        borderColor: "#4A6CF7",
        backgroundColor: "#F0F4FF",
        shadowOpacity: 0.1,
        shadowRadius: 12,
        elevation: 4,
    },

    cardContent: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        width: "100%",
    },

    cardLeft: {
        flexDirection: "row",
        alignItems: "center",
    },

    flag: {
        fontSize: 32,
        marginRight: 15,
    },

    languageName: {
        fontSize: 18,
        fontWeight: "600",
        color: "#1A1A2E",
    },

    languageNameSelected: {
        color: "#4A6CF7",
    },

    nativeName: {
        fontSize: 14,
        color: "#6C757D",
        marginTop: 2,
    },

    checkmarkContainer: {
        width: 28,
        height: 28,
        borderRadius: 14,
        backgroundColor: "#4A6CF7",
        justifyContent: "center",
        alignItems: "center",
    },

    checkmark: {
        fontSize: 18,
        color: "#FFFFFF",
        fontWeight: "700",
    },

    successToast: {
        marginHorizontal: 20,
        marginVertical: 10,
        paddingVertical: 12,
        paddingHorizontal: 16,
        backgroundColor: "#28A745",
        borderRadius: 12,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
    },

    successText: {
        color: "#FFFFFF",
        fontSize: 15,
        fontWeight: "500",
    },
});