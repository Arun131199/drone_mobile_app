import React, { useState, useEffect } from "react";
import {
    View,
    Text,
    ScrollView,
    TouchableOpacity,
    StyleSheet,
    Switch,
    Alert,
    Dimensions,
    Image,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from 'expo-linear-gradient';
import { useDispatch, useSelector } from "react-redux";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { deleteAccount, logout } from "../../redux/authSlice";
import { checkBiometricSupport, authenticateWithBiometrics } from "../../utils/biometricAuth";
import { useTheme } from "../../contexts/ThemeContext";
import { removePushToken } from "../../service/notificationApi";

export default function SettingsScreen({ navigation }) {
    const [notifications, setNotifications] = React.useState(true);
    const [_darkMode, setDarkMode] = React.useState(false);
    const [biometrics, setBiometrics] = React.useState(true);
    const [_appLockEnabled, setAppLockEnabled] = useState(false);
    const [biometricSupported, setBiometricSupported] = useState(true);
    const user = useSelector(state => state.auth.user)
    const isLoggedIn = useSelector(state => state.auth.isLoggedIn)
    const dispatch = useDispatch();
    const { isDark, colors, toggleDarkMode } = useTheme();


    const appSettings = [
        {
            title: "Help & Support",
            icon: "headset-outline",
            screen: "Support",
            color: "#eab308",
            gradient: ['#eab308', '#764ba2']
        },
        {
            title: "About",
            icon: "information-circle-outline",
            screen: "About",
            color: "#00BCD4",
            gradient: ['#00BCD4', '#0097A7']
        },
        {
            title: "Privacy Policy",
            icon: "shield-checkmark-outline",
            screen: "PrivacyPolicy",
            color: "#4CAF50",
            gradient: ['#4CAF50', '#2E7D32']
        },
        {
            title: "Terms & Conditions",
            icon: "document-text-outline",
            screen: "TermsAndCondition",
            color: "#FF6B6B",
            gradient: ['#FF6B6B', '#ee5a24']
        },
        {
            title: "Rate App",
            icon: "star-outline",
            screen: "RateMyApp",
            color: "#FFD700",
            gradient: ['#FFD700', '#FFA000']
        },
    ];

    const handleLogout = () => {
        Alert.alert(
            'Logout',
            'Are you sure you want to logout?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Logout',
                    style: 'destructive',
                    onPress: async () => {
                        let pushTokenRemovalFailed = false;
                        if (user?.id) {
                            try {
                                await removePushToken(user.id);
                            } catch (error) {
                                console.error("Failed to remove push token during logout:", error);
                                pushTokenRemovalFailed = true;
                            }
                        }

                        dispatch(logout());
                        navigation.reset({
                            index: 0,
                            routes: [{ name: "Login" }],
                        });

                        if (pushTokenRemovalFailed) {
                            Alert.alert(
                                "Logged out",
                                "You have been logged out, but notifications could not be disconnected. Please check your connection."
                            );
                        }
                    }
                }
            ]
        );
    };

    const handleSwitchChange = async (setting, value) => {
        switch (setting) {
            case 'notifications':
                setNotifications(value);
                break;
            case 'darkMode':
                setDarkMode(value);
                break;
            case 'biometrics': {
                const supported = await checkBiometricSupport();
                if (!supported) {
                    Alert.alert(
                        "Not Available",
                        "Your device doesn't support biometric authentication or none is enrolled. Please set up Fingerprint/Face ID in your device settings first."
                    );
                    return;
                }

                if (value) {
                    const success = await authenticateWithBiometrics();
                    if (!success) {
                        Alert.alert("Verification Failed", "Could not verify your biometric. App Lock not enabled.");
                        return;
                    }
                }

                setBiometrics(value);
                await AsyncStorage.setItem("appLockEnabled", JSON.stringify(value));
                break;
            }
            default:
                break;
        }
    };

    const handleDeleteAccount = () => {
        Alert.alert(
            "Delete Accout",
            "Are you sure want to delete this account?",
            [
                {
                    text: "Cancle",
                    style: "cancel"
                },
                {
                    text: "Delete",
                    style: "destructive",
                    onPress: async () => {
                        await AsyncStorage.removeItem("authState")
                        dispatch(deleteAccount());
                        navigation.reset({
                            index: 0,
                            routes: [{ name: "Home" }]
                        })
                    }
                }
            ]
        )
    }

    const handleToggleAppLock = async (value) => {
        if (!biometricSupported) {
            Alert.alert(
                "Not Available",
                "Your device doesn't support biometric authentication or none is enrolled. Please set up Fingerprint/Face ID in your device settings first."
            );
            return;
        }

        if (value) {
            // Verify biometric works before enabling
            const success = await authenticateWithBiometrics();
            if (!success) {
                Alert.alert("Verification Failed", "Could not verify your biometric. App Lock not enabled.");
                return;
            }
        }

        setAppLockEnabled(value);
        await AsyncStorage.setItem("appLockEnabled", JSON.stringify(value));
    };

    useEffect(() => {
        const init = async () => {
            const supported = await checkBiometricSupport();
            setBiometricSupported(supported);

            const stored = await AsyncStorage.getItem("appLockEnabled");
            if (stored !== null) {
                setAppLockEnabled(JSON.parse(stored));
            }
        };
        init();
    }, []);

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
            <View style={styles.gradientBackground}>
                <ScrollView
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={styles.scrollContent}
                >
                    {/* Header */}
                    <View style={styles.header}>
                        <Text style={[styles.title, { color: colors.text }]}>Settings</Text>
                        <TouchableOpacity style={styles.profileButton}>
                            <LinearGradient
                                colors={['#eab308', '#eab308']}
                                style={styles.profileGradient}
                            >
                                {user?.profileImage ? (
                                    <Image
                                        source={{ uri: user.profileImage }}
                                        style={{ width: '100%', height: '100%', borderRadius: 100 }}
                                    />
                                ) : (
                                    <Text style={styles.profileInitial}>{user?.name?.slice(0, 1) || ""}</Text>
                                )}
                            </LinearGradient>
                        </TouchableOpacity>
                    </View>
                    <LinearGradient
                        colors={['#eab308', '#eab308']}
                        style={styles.profileCard}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                    >
                        <View style={styles.profileContent}>
                            <View style={styles.profileAvatar}>
                                {user?.profileImage ? (
                                    <Image
                                        source={{ uri: user.profileImage }}
                                        style={{ width: '100%', height: '100%', borderRadius: 100 }}
                                    />
                                ) : (
                                    <Text style={styles.avatarText}>{user?.name?.slice(0, 1) || ""}</Text>
                                )}
                            </View>
                            <View style={styles.profileInfo}>
                                <Text style={styles.profileName}>{user?.name || ""}</Text>
                                <Text style={styles.profileEmail}>{user?.email || ""}</Text>
                            </View>
                        </View>
                    </LinearGradient>
                    {/* Preferences */}
                    <View style={styles.sectionContainer}>
                        <View style={styles.sectionHeader}>
                            <Ionicons name="settings-outline" size={18} color="#eab308" />
                            <Text style={styles.sectionTitle}>PREFERENCES</Text>
                            <View style={styles.sectionLine} />
                        </View>
                    </View>

                    <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
                        <View style={styles.switchItem}>
                            <View style={styles.switchLeft}>
                                <View style={[styles.switchIcon, { backgroundColor: '#eab30815' }]}>
                                    <Ionicons name="notifications" size={20} color="#eab308" />
                                </View>
                                <View>
                                    <Text style={[styles.switchTitle, { color: colors.text }]}>Push Notifications</Text>
                                    <Text style={[styles.switchSubtitle, { color: colors.textSecondary }]}>Get latest updates and offers</Text>
                                </View>
                            </View>
                            <Switch
                                value={notifications}
                                onValueChange={(value) => handleSwitchChange('notifications', value)}
                                trackColor={{ false: '#d1d5db', true: '#eab308' }}
                                thumbColor={'#fff'}
                                ios_backgroundColor="#d1d5db"
                            />
                        </View>

                        <View style={[styles.switchDivider, { backgroundColor: colors.border }]} />

                        <View style={styles.switchItem}>
                            <View style={styles.switchLeft}>
                                <View style={[styles.switchIcon, { backgroundColor: '#FF6B6B15' }]}>
                                    <Ionicons name="moon" size={20} color="#FF6B6B" />
                                </View>
                                <View>
                                    <Text style={[styles.switchTitle, { color: colors.text }]}>Dark Mode</Text>
                                    <Text style={[styles.switchSubtitle, { color: colors.textSecondary }]}>Switch to dark theme</Text>
                                </View>
                            </View>
                            <Switch
                                value={isDark}
                                onValueChange={toggleDarkMode}
                                trackColor={{ false: '#d1d5db', true: '#FF6B6B' }}
                                thumbColor={'#fff'}
                                ios_backgroundColor="#d1d5db"
                            />
                        </View>

                        <View style={[styles.switchDivider, { backgroundColor: colors.border }]} />

                        <View style={styles.switchItem}>
                            <View style={styles.switchLeft}>
                                <View style={[styles.switchIcon, { backgroundColor: '#4CAF5015' }]}>
                                    <Ionicons name="finger-print" size={20} color="#4CAF50" />
                                </View>
                                <View>
                                    <Text style={[styles.switchTitle, { color: colors.text }]}>Biometrics</Text>
                                    <Text style={[styles.switchSubtitle, { color: colors.textSecondary }]}>Use fingerprint or face unlock</Text>
                                </View>
                            </View>
                            <Switch
                                value={biometrics}
                                onValueChange={(value) => handleSwitchChange('biometrics', value)}
                                trackColor={{ false: '#d1d5db', true: '#4CAF50' }}
                                thumbColor={'#fff'}
                                ios_backgroundColor="#d1d5db"
                            />
                        </View>
                    </View>

                    {/* App Settings */}
                    <View style={styles.sectionContainer}>
                        <View style={styles.sectionHeader}>
                            <Ionicons name="apps-outline" size={18} color="#eab308" />
                            <Text style={[styles.sectionTitle, { color: colors.text }]}>APP</Text>
                            <View style={[styles.sectionLine, { backgroundColor: colors.border }]} />
                        </View>
                    </View>

                    <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
                        {appSettings.map((item, index) => (
                            <SettingItem
                                key={index}
                                item={item}
                                navigation={navigation}
                                isLast={index === appSettings.length - 1}
                                colors={colors}
                            />
                        ))}
                    </View>

                    {/* Danger Zone */}
                    <View style={styles.dangerZone}>
                        {
                            isLoggedIn ? (
                                <TouchableOpacity style={styles.logoutCard} onPress={handleLogout}>
                                    <LinearGradient
                                        colors={['#FF6B6B', '#ee5a24']}
                                        style={styles.logoutGradient}
                                        start={{ x: 0, y: 0 }}
                                        end={{ x: 1, y: 1 }}
                                    >
                                        <Ionicons name="log-out-outline" size={22} color="#fff" />
                                        <Text style={styles.logoutText}>Logout</Text>
                                    </LinearGradient>
                                </TouchableOpacity>

                            ) : (
                                <TouchableOpacity style={styles.logoutCard} onPress={() => navigation.navigate("Login")}>
                                    <LinearGradient
                                        colors={['#eab308', '#eab308']}
                                        style={styles.logoutGradient}
                                        start={{ x: 0, y: 0 }}
                                        end={{ x: 1, y: 1 }}
                                    >
                                        <Ionicons name="log-out-outline" size={22} color="#fff" />
                                        <Text style={styles.logoutText}>Login</Text>
                                    </LinearGradient>
                                </TouchableOpacity>

                            )
                        }
                       
                    </View>

                    {/* Version */}
                    <View style={styles.versionContainer}>
                        <Text style={styles.version}>Version 1.0.0</Text>
                        <View style={styles.versionDot} />
                        <Text style={styles.version}>Build 2026.1</Text>
                    </View>

                    {/* Footer */}
                    <View style={styles.footer}>
                        <Text style={styles.footerText}>Made with ❤️ by Vayuratha Team</Text>
                    </View>

                </ScrollView>
            </View>
        </SafeAreaView>
    );
}

function SettingItem({ item, navigation, isLast, colors }) {
    const [pressed, setPressed] = React.useState(false);

    return (
        <TouchableOpacity
            style={[
                styles.item,
                { borderBottomColor: colors.border },
                isLast && styles.itemLast,
                pressed && styles.itemPressed
            ]}
            onPress={() => navigation.navigate(item.screen)}
            onPressIn={() => setPressed(true)}
            onPressOut={() => setPressed(false)}
            activeOpacity={0.8}
        >
            <View style={styles.left}>
                <View style={[styles.iconContainer, { backgroundColor: `${item.color}15` }]}>
                    <Ionicons name={item.icon} size={20} color={item.color} />
                </View>
                <Text style={[styles.itemText, { color: colors.text }]}>{item.title}</Text>
            </View>
            <View style={styles.rightArrow}>
                <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
            </View>
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    gradientBackground: {
        flex: 1,
    },
    scrollContent: {
        paddingHorizontal: 20,
        paddingBottom: 30,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 12,
    },
    title: {
        fontSize: 28,
        fontWeight: '700',
        color: '#1a1a1a',
        letterSpacing: -0.5,
    },
    profileButton: {
        width: 44,
        height: 44,
        borderRadius: 22,
        overflow: 'hidden',
        shadowColor: '#eab308',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 4,
    },
    profileGradient: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    profileInitial: {
        fontSize: 18,
        fontWeight: '600',
        color: '#fff',
    },
    profileCard: {
        borderRadius: 20,
        padding: 20,
        marginBottom: 24,
        shadowColor: '#eab308',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.3,
        shadowRadius: 16,
        elevation: 8,
    },
    profileContent: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    profileAvatar: {
        width: 56,
        height: 56,
        borderRadius: 28,
        backgroundColor: 'rgba(255,255,255,0.2)',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 14,
    },
    avatarText: {
        fontSize: 24,
        fontWeight: '700',
        color: '#fff',
    },
    profileInfo: {
        flex: 1,
    },
    profileName: {
        fontSize: 18,
        fontWeight: '700',
        color: '#fff',
    },
    profileEmail: {
        fontSize: 13,
        color: 'rgba(255,255,255,0.8)',
        marginTop: 2,
    },
    editButton: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: 'rgba(255,255,255,0.2)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    sectionContainer: {
        marginBottom: 12,
    },
    sectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginHorizontal: 4,
    },
    sectionTitle: {
        color: '#6B7280',
        fontWeight: '700',
        fontSize: 12,
        letterSpacing: 1,
        marginHorizontal: 8,
    },
    sectionLine: {
        flex: 1,
        height: 1,
        backgroundColor: '#e5e7eb',
    },
    card: {
        backgroundColor: '#fff',
        borderRadius: 16,
        marginBottom: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.06,
        shadowRadius: 8,
        elevation: 3,
        overflow: 'hidden',
    },
    item: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#F3F4F6',
    },
    itemLast: {
        borderBottomWidth: 0,
    },
    itemPressed: {
        backgroundColor: '#f8f9fa',
    },
    left: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    iconContainer: {
        width: 42,
        height: 42,
        borderRadius: 21,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 14,
    },
    itemText: {
        fontSize: 15,
        fontWeight: '500',
        color: '#1a1a1a',
    },
    rightArrow: {
        width: 28,
        height: 28,
        borderRadius: 14,
        backgroundColor: '#f5f5f5',
        justifyContent: 'center',
        alignItems: 'center',
    },
    switchItem: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 16,
    },
    switchLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    switchIcon: {
        width: 42,
        height: 42,
        borderRadius: 21,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 14,
    },
    switchTitle: {
        fontSize: 15,
        fontWeight: '500',
        color: '#1a1a1a',
    },
    switchSubtitle: {
        fontSize: 12,
        color: '#6B7280',
        marginTop: 2,
    },
    switchDivider: {
        height: 1,
        backgroundColor: '#F3F4F6',
        marginHorizontal: 16,
    },
    dangerZone: {
        marginBottom: 20,
    },
    dangerTitle: {
        fontSize: 12,
        fontWeight: '700',
        color: '#EF4444',
        marginBottom: 10,
        marginLeft: 4,
        letterSpacing: 0.5,
    },
    logoutCard: {
        borderRadius: 16,
        overflow: 'hidden',
        marginBottom: 10,
        shadowColor: '#FF6B6B',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
        elevation: 4,
    },
    logoutGradient: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
        gap: 10,
    },
    logoutText: {
        fontSize: 16,
        color: '#fff',
        fontWeight: '700',
    },
    deleteCard: {
        backgroundColor: '#fff',
        borderRadius: 16,
        padding: 16,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 10,
        borderWidth: 1,
        borderColor: '#FF6B6B',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.04,
        shadowRadius: 4,
        elevation: 2,
    },
    deleteText: {
        fontSize: 15,
        color: '#FF6B6B',
        fontWeight: '600',
    },
    versionContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: 10,
        gap: 8,
    },
    version: {
        color: '#9CA3AF',
        fontSize: 13,
    },
    versionDot: {
        width: 4,
        height: 4,
        borderRadius: 2,
        backgroundColor: '#d1d5db',
    },
    footer: {
        alignItems: 'center',
        paddingVertical: 10,
    },
    footerText: {
        fontSize: 12,
        color: '#9CA3AF',
    },
});