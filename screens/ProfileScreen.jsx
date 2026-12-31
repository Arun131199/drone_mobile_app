import { errorText } from "../utils/errorText";
import {
    ActivityIndicator, StyleSheet, Text, View, ScrollView, Animated, Image, Alert, TextInput } from "react-native";
import { TrackedModal as Modal } from "../components/TrackedTouchable";
import {
    TrackedTouchableOpacity as TouchableOpacity,
    TrackedSwitch as Switch,
    trackAction,
} from "../components/TrackedTouchable";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from 'expo-linear-gradient';
import { useRef, useEffect, useState } from "react";
import { useNavigation } from "@react-navigation/native";
import { useDispatch, useSelector } from "react-redux";
import { Controller, useForm } from "react-hook-form";
import { logout, updateProfile } from "../redux/authSlice";
import * as ImagePicker from "expo-image-picker";
import { getUserCourseSummary } from "../service/courseApi";
import useBalanceDue from "../hooks/useBalanceDue";
import { rupees } from "../utils/rpto";
import Constants from "expo-constants";
import { useTheme } from "../contexts/ThemeContext";
import { showDialog } from "../components/AppDialog";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { registerForPushNotificationsAsync } from "../utils/registerForPushNotifications";
import { updatePushToken, removePushToken } from "../service/notificationApi";
import { sendOtp, verifyOtpCode, updateUserProfile, uploadProfilePhoto, logoutUser } from "../service/authApi";

export default function ProfileScreen() {
    const [notifications, setNotifications] = useState(true);
    const { colors } = useTheme();
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const slideAnim = useRef(new Animated.Value(30)).current;
    const scaleAnim = useRef(new Animated.Value(0.95)).current;
    const navigation = useNavigation()
    const [openEdit, setOpenEdit] = useState(false)
    const [pendingProfile, setPendingProfile] = useState(null);
    const [openOtpModal, setOpenOtpModal] = useState(false);
    const [otp, setOtp] = useState("");
    const [otpTarget, setOtpTarget] = useState(null);
    const [otpSending, setOtpSending] = useState(false);
    const [otpVerifying, setOtpVerifying] = useState(false);
    const { control, handleSubmit, formState: { errors, isSubmitting }, reset, watch } = useForm();
    const [statsData, setStatsData] = useState({ enrolledCount: 0, completedCount: 0, certificatesCount: 0 });
    const [statsLoading, setStatsLoading] = useState(true);

    const user = useSelector(
        state => state.auth.user
    )
    const balanceDue = useBalanceDue(user?.id).balance;

    const isLoggedIn = useSelector(
        (state) => state.auth.isLoggedIn
    )

    const [profileImage, setProfileImage] = useState(user?.profileImage);
    const dispatch = useDispatch();

    useEffect(() => {
        const loadNotifPref = async () => {
            try {
                const stored = await AsyncStorage.getItem("notificationsEnabled");
                if (stored !== null) {
                    setNotifications(JSON.parse(stored));
                }
            } catch {
            }
        };
        loadNotifPref();
    }, []);

    const handleToggleNotifications = async (value) => {
        if (!user?.id) return;

        const previous = notifications;

        try {
            await AsyncStorage.setItem(
                "notificationsEnabled",
                JSON.stringify(value)
            );

            if (value) {
                const token = await registerForPushNotificationsAsync();

                if (!token) {
                    throw new Error(
                        "Allow notifications in your phone settings, then try again."
                    );
                }

                await updatePushToken(user.id, token);
            } else {
                await removePushToken(user.id);
            }

            setNotifications(value);
        } catch (error) {
            await AsyncStorage.setItem(
                "notificationsEnabled",
                JSON.stringify(previous)
            );

            Alert.alert(
                "Notifications",
                errorText(error, "Could not update notifications. Please try again.")
            );
        }
    };

    useEffect(() => {
        Animated.parallel([
            Animated.timing(fadeAnim, {
                toValue: 1,
                duration: 800,
                useNativeDriver: true,
            }),
            Animated.spring(slideAnim, {
                toValue: 0,
                tension: 50,
                friction: 8,
                useNativeDriver: true,
            }),
            Animated.spring(scaleAnim, {
                toValue: 1,
                tension: 50,
                friction: 8,
                useNativeDriver: true,
            }),
        ]).start();
    }, []);

    const handleLogout = () => {
        showDialog({
            title: "Log out?",
            message: "Your cart and wishlist stay saved in your account.",
            icon: "log-out-outline",
            tone: "danger",
            buttons: [
                { text: "Stay", style: "cancel", onPress: trackAction("profile_logout_cancel") },
                {
                    text: "Log out",
                    style: "destructive",
                    onPress: trackAction("profile_logout_confirm", async () => {
                        try {
                            if (user?.id) {
                                await removePushToken(user.id);
                            }
                        } catch {
                            showDialog({
                                title: "Could not log out",
                                message: "Please check your internet connection and try again.",
                                icon: "cloud-offline-outline",
                            });
                            return;
                        }

                        logoutUser(user?.refreshToken);
                        dispatch(logout());
                        navigation.navigate("Login");
                    }),
                },
            ],
        });
    };

    const menuItems = [
        { id: 1, icon: 'cube-outline', title: 'My Orders', subtitle: 'Track your orders', color: '#eab308', path: "MyBookings" },
        { id: 2, icon: 'book-outline', title: 'My Courses', subtitle: 'Continue learning', color: '#eab308', path: "MyCourses" },
        { id: 3, icon: 'heart-outline', title: 'My Wishlist', subtitle: 'Saved items', color: '#EC4899', path: "MyWishList" },
        { id: 4, icon: 'location-outline', title: 'Address', subtitle: 'Manage addresses', color: '#10B981', path: "Address" },
        { id: 5, icon: 'document-text-outline', title: 'My Certifications', subtitle: 'View achievements', color: '#8B5CF6', path: "MyCertification" },
        { id: 10, icon: 'folder-open-outline', title: 'My Documents', subtitle: 'RPC documents you uploaded', color: '#0EA5E9', path: "MyDocuments" },
        { id: 6, icon: 'help-circle-outline', title: 'Support', subtitle: 'Get help', color: '#eab308', path: "Support" },
        { id: 7, icon: 'information-circle-outline', title: 'About Us', subtitle: 'Learn more', color: '#6B7280', path: "About" },
        { id: 8, icon: "cash-outline", title: "Refer a Friend", subtitle: "Invite and get rewarded", color: "#CA8A04", path: "ReferFriend" },
        { id: 9, icon: 'ticket-outline', title: 'My Coupons', subtitle: 'Test rewards', color: '#F97316', path: "MyCoupons" },
    ];

    const loadStats = async () => {
        if (!user?.id) {
            setStatsLoading(false);
            return;
        }
        setStatsLoading(true);
        try {
            const summary = await getUserCourseSummary(user.id);
            if (summary) {
                setStatsData({
                    enrolledCount: summary.enrolledCount || 0,
                    completedCount: summary.completedCount || 0,
                    certificatesCount: summary.certificates?.length || 0,
                });
            }
        } catch {
        } finally {
            setStatsLoading(false);
        }
    };

    useEffect(() => {
        loadStats();
    }, [user?.id]);

    const stats = [
        { id: 1, value: String(statsData.enrolledCount), label: 'Courses', icon: 'book', color: '#eab308', path: "MyCourses" },
        { id: 2, value: String(statsData.certificatesCount), label: 'Certificates', icon: 'reader-outline', color: '#8B5CF6', path: "MyCertification" },
    ];

    const onUpdateProfile = async (data) => {
        let finalProfileImage = user?.profileImage
        if (profileImage && profileImage !== user?.profileImage) {
            try {
                finalProfileImage = await uploadProfilePhoto(profileImage);
            } catch (uploadError) {
                Alert.alert("Error", errorText(uploadError, "The photo could not be uploaded. Please try again"));
                return;
            }
        }

        const updateUser = {
            ...user,
            ...data,
            profileImage: finalProfileImage
        };

        // left as it was, or only typed with a space / capital letter: not a new email or mobile
        const email = (data.email ?? "").trim();
        const mobile = (data.mobile ?? "").trim();
        const emailChanged = email !== "" && email.toLowerCase() !== user.email?.toLowerCase();
        const mobileChanged = mobile !== "" && mobile !== user.mobile;
        updateUser.email = emailChanged ? email : user.email;
        updateUser.mobile = mobileChanged ? mobile : user.mobile;

        if (mobileChanged || emailChanged) {
            setPendingProfile(updateUser);

            const target = mobileChanged ? "mobile" : "email";
            const identifier = mobileChanged ? mobile : email;
            const otpType = mobileChanged ? "MOBILE" : "EMAIL";

            setOtpTarget(target);
            setOtpSending(true);
            try {
                const res = await sendOtp(identifier, otpType);
                setOtpSending(false);
                if (res?.success) {
                    setOpenOtpModal(true);
                } else {
                    Alert.alert("Error", res?.message || "Failed to send OTP");
                }
            } catch (error) {
                setOtpSending(false);
                Alert.alert("Error", errorText(error, "Failed to send OTP"));
            }
            return;
        }

        try {
            const res = await updateUserProfile({
                userId: user.id,
                name: updateUser.name,
                email: updateUser.email,
                mobile: updateUser.mobile,
                profileImage: updateUser.profileImage,
            });

            if (res?.success) {
                dispatch(updateProfile(res.data));
                Alert.alert("Success", "Profile Updated Successfully");
                setOpenEdit(false);
            } else {
                Alert.alert("Error", res?.message || "Failed to update profile");
            }
        } catch (error) {
            Alert.alert("Error", errorText(error, "Failed to update profile"));
        }
    }

    const pickProfileImage = async () => {
        const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!permission.granted) {
            Alert.alert("Permission Denied");
            return;
        }
        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ["images"],
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.7
        })

        if (!result.canceled) {
            setProfileImage(
                result.assets[0].uri
            )
        }

    }

    const verifyOtp = async () => {
        if (!otp || otp.length < 4) {
            Alert.alert("Invalid OTP", "Please enter the OTP.");
            return;
        }

        const identifier = otpTarget === "mobile" ? pendingProfile.mobile : pendingProfile.email;
        const otpType = otpTarget === "mobile" ? "MOBILE" : "EMAIL";

        setOtpVerifying(true);
        try {
            const verifyRes = await verifyOtpCode(identifier, otp, otpType);

            if (!verifyRes?.success) {
                setOtpVerifying(false);
                Alert.alert("Invalid OTP", verifyRes?.message || "Please enter a valid OTP.");
                setOtp("");
                return;
            }

            const updateRes = await updateUserProfile({
                userId: user.id,
                name: pendingProfile.name,
                email: pendingProfile.email,
                mobile: pendingProfile.mobile,
                profileImage: pendingProfile.profileImage,
            });

            setOtpVerifying(false);

            if (updateRes?.success) {
                dispatch(updateProfile(updateRes.data));
                Alert.alert("Success", "Profile Updated Successfully");
                setOtp("");
                setOpenOtpModal(false);
                setOpenEdit(false);
            } else {
                Alert.alert("Error", updateRes?.message || "Failed to update profile");
            }
        } catch (error) {
            setOtpVerifying(false);
            Alert.alert("Error", errorText(error, "Verification failed"));
        }
    };

    return (
        <SafeAreaView
            edges={["top", "left", "right"]}
            style={[styles.container, { backgroundColor: colors.background }]}
        >
            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.scrollContent}
            >
                {/* Header */}
                <Animated.View
                    style={[
                        styles.header,
                        {
                            opacity: fadeAnim,
                            transform: [{ translateY: slideAnim }]
                        }
                    ]}
                >
                    <Text style={[styles.headerTitle, { color: colors.text }]}>Profile</Text>
                    <TouchableOpacity style={styles.settingsButton} onPress={() => navigation.navigate("Settings")}>
                        <Ionicons name="settings-outline" size={24} color="#1F2937" />
                    </TouchableOpacity>
                </Animated.View>

                {/* Profile Card */}
                <Animated.View
                    style={[
                        styles.profileCard,
                        {
                            opacity: fadeAnim,
                            transform: [{ scale: scaleAnim }]
                        }
                    ]}
                >
                    <View
                        style={[styles.cardGradient, { backgroundColor: '#eab308' }]}
                    >
                        {/* Decorative Elements */}
                        <View style={styles.decorCircle1} />
                        <View style={styles.decorCircle2} />
                        <View style={styles.decorCircle3} />

                        <View style={styles.cardContent}>
                            {/* Avatar */}
                            <View style={styles.avatarContainer}>
                                <View style={styles.avatar}>
                                    {
                                        user?.profileImage ? (

                                            <Image
                                                source={{ uri: user.profileImage }}
                                                style={{
                                                    width: 80,
                                                    height: 80,
                                                    borderRadius: 40
                                                }}
                                            />

                                        ) : (

                                            <Text style={styles.avatarText}>
                                                {user?.name?.slice(0, 1)}
                                            </Text>

                                        )
                                    }
                                </View>

                            </View>
                            <View style={styles.userInfo}>
                                <View>
                                    <Text style={styles.userName}>{user?.name || ``}</Text>
                                    <Text style={styles.userEmail}>{user?.email || ``}</Text>
                                </View>
                                <View>
                                    {
                                        isLoggedIn ? (
                                            <TouchableOpacity style={styles.editProfileButton} onPress={() => {
                                                reset({
                                                    name: user.name,
                                                    email: user.email,
                                                    // Google logins have a placeholder until a mobile is added
                                                    mobile: user.mobile?.startsWith("GOOGLE_") ? "" : user.mobile
                                                })
                                                setProfileImage(user?.profileImage);
                                                setOpenEdit(true)
                                            }}>
                                                <Text style={styles.editProfileText}>Edit Profile</Text>
                                                <Ionicons name="pencil" size={16} color="#eab308" />
                                            </TouchableOpacity>
                                        ) : ("")
                                    }
                                </View>
                            </View>
                        </View>
                    </View>
                </Animated.View>

                {/* Stats Cards */}
                <Animated.View
                    style={[
                        styles.statsContainer,
                        { backgroundColor: colors.card, borderColor: colors.border },
                        {
                            opacity: fadeAnim,
                            transform: [{ translateY: slideAnim }]
                        }
                    ]}
                >
                    {statsLoading ? (
                        <View style={{ flex: 1, alignItems: 'center', paddingVertical: 8 }}>
                            <Text style={{ color: colors.textSecondary }}>Loading...</Text>
                        </View>
                    ) : (
                        stats.map((stat) => (
                            <View key={stat.id} >
                                <TouchableOpacity onPress={() => navigation.navigate(stat.path)} style={styles.statItem}>
                                    <View style={[styles.statIcon, { backgroundColor: stat.color + '15' }]}>
                                        <Ionicons name={stat.icon} size={22} color={stat.color} />
                                    </View>
                                    <Text style={[styles.statValue, { color: colors.text }]}>{stat.value}</Text>
                                    <Text style={[styles.statLabel, { color: colors.textSecondary }]}>{stat.label}</Text>
                                </TouchableOpacity>
                            </View>
                        ))
                    )}
                </Animated.View>

                {/* Menu */}
                <Animated.View
                    style={[
                        styles.menuContainer,
                        { backgroundColor: colors.card, borderColor: colors.border },
                        {
                            opacity: fadeAnim,
                            transform: [{ translateY: slideAnim }]
                        }
                    ]}
                >
                    <View style={[styles.menuHeader, { borderBottomColor: colors.border }]}>
                        <Text style={[styles.menuTitle, { color: colors.text }]}>Account Settings</Text>

                    </View>

                    {menuItems.map((item, index) => (
                        <TouchableOpacity
                            key={item.id}
                            style={[
                                styles.menuItem,
                                index === menuItems.length - 1 && styles.menuItemLast
                            ]}
                            onPress={() => {
                                const protectedPaths = ["MyBookings", "MyCourses", "MyWishList", "Address", "MyCoupons", "MyDocuments"];
                                if (!isLoggedIn && protectedPaths.includes(item.path)) {
                                    navigation.navigate("Login", { returnTo: item.path });
                                } else {
                                    navigation.navigate(`${item.path}`);
                                }
                            }}
                            activeOpacity={0.7}
                        >
                            <View style={[styles.menuIcon, { backgroundColor: item.color + '15' }]}>
                                <Ionicons name={item.icon} size={22} color={item.color} />
                            </View>
                            <View style={styles.menuContent}>
                                <Text style={[styles.menuItemTitle, { color: colors.text }]}>{item.title}</Text>
                                <Text style={[styles.menuItemSubtitle, { color: colors.textSecondary }]}>{item.subtitle}</Text>
                            </View>
                            {item.path === "MyCourses" && balanceDue > 0 && (
                                <Text style={styles.dueLabel}>{rupees(balanceDue)} due</Text>
                            )}
                            <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
                        </TouchableOpacity>
                    ))}
                </Animated.View>

                {/* Preferences */}
                <Animated.View
                    style={[
                        styles.settingsContainer,
                        { backgroundColor: colors.card, borderColor: colors.border },
                        {
                            opacity: fadeAnim,
                            transform: [{ translateY: slideAnim }]
                        }
                    ]}
                >
                    <Text style={[styles.settingsTitle, { color: colors.text }]}>Preferences</Text>

                    <View style={styles.settingItem}>
                        <View style={styles.settingLeft}>
                            <View style={[styles.settingIcon, { backgroundColor: '#EEF2FF' }]}>
                                <Ionicons name="notifications" size={20} color="#eab308" />
                            </View>
                            <View>
                                <Text style={[styles.settingLabel, { color: colors.text }]}>Push Notifications</Text>
                                <Text style={[styles.settingDescription, { color: colors.textSecondary }]}>Receive updates about your orders</Text>
                            </View>
                        </View>
                        <Switch
                            value={notifications}
                            onValueChange={handleToggleNotifications}
                            trackColor={{ false: '#D1D5DB', true: '#eab308' }}
                            thumbColor={'#FFFFFF'}
                        />
                    </View>

                </Animated.View>

                <Animated.View
                    style={[
                        styles.logoutContainer,
                        {
                            opacity: fadeAnim,
                            transform: [{ translateY: slideAnim }]
                        }
                    ]}
                >
                    {
                        isLoggedIn ? (
                            <TouchableOpacity
                                style={styles.logoutButton}
                                onPress={handleLogout}
                                activeOpacity={0.7}
                            >
                                <LinearGradient
                                    colors={['#EF4444', '#DC2626']}
                                    start={{ x: 0, y: 0 }}
                                    end={{ x: 1, y: 0 }}
                                    style={styles.logoutGradient}
                                >
                                    <Ionicons name="log-out-outline" size={22} color="#FFFFFF" />
                                    <Text style={styles.logoutText}>Logout</Text>
                                </LinearGradient>
                            </TouchableOpacity>
                        ) : (
                            <TouchableOpacity
                                style={styles.logoutButton}
                                onPress={() => navigation.navigate("Login")}
                                activeOpacity={0.7}
                            >
                                <LinearGradient
                                    colors={['#eab308', '#eab308']}
                                    start={{ x: 0, y: 0 }}
                                    end={{ x: 1, y: 0 }}
                                    style={styles.logoutGradient}
                                >
                                    <Ionicons name="log-in-outline" size={22} color="#FFFFFF" />
                                    <Text style={styles.logoutText}>Login</Text>
                                </LinearGradient>
                            </TouchableOpacity>
                        )
                    }

                    <Text style={styles.versionText}>
                        Version {Constants.expoConfig?.version ?? "1.0.0"}
                    </Text>
                </Animated.View>
            </ScrollView>
            <Modal
                visible={openEdit}
                animationType="slide"
                transparent
                onRequestClose={() => setOpenEdit(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={[styles.modalContainer, { backgroundColor: colors.card }]}>
                        <Text style={[styles.modalTitle, { color: colors.text }]}>
                            Edit Profile
                        </Text>

                        {/* Profile Image */}

                        <TouchableOpacity style={styles.imageContainer} onPress={pickProfileImage}>

                            {
                                profileImage ? (
                                    <Image
                                        source={{ uri: profileImage }}
                                        style={styles.profileImage}
                                    />
                                ) : (
                                    <View style={styles.placeholderImage}>
                                        <Ionicons
                                            name="camera-outline"
                                            size={35}
                                            color="#eab308"
                                        />
                                    </View>
                                )
                            }

                            <Text style={styles.changePhoto}>
                                Change Photo
                            </Text>

                        </TouchableOpacity>

                        {/* Name */}

                        <Text style={[styles.label, { color: colors.text }]}>
                            Name
                        </Text>

                        <Controller
                            control={control}
                            name="name"
                            render={({ field: { onChange, value } }) => (
                                <TextInput
                                    style={[styles.input, { color: colors.text, borderColor: colors.border }]}
                                    value={value}
                                    onChangeText={onChange}
                                    placeholder="Enter Name"
                                    placeholderTextColor={colors.textSecondary}
                                />
                            )}
                        />

                        {/* Email */}

                        <Text style={[styles.label, { color: colors.text }]}>
                            Email
                        </Text>

                        <Controller
                            control={control}
                            name="email"
                            render={({ field: { onChange, value } }) => (
                                <TextInput
                                    style={[styles.input, { color: colors.text, borderColor: colors.border }]}
                                    value={value}
                                    onChangeText={onChange}
                                    keyboardType="email-address"
                                    placeholder="Enter Email"
                                    placeholderTextColor={colors.textSecondary}
                                />
                            )}
                        />

                        {/* Mobile */}

                        <Text style={[styles.label, { color: colors.text }]}>
                            Mobile Number
                        </Text>

                        <Controller
                            control={control}
                            name="mobile"
                            render={({ field: { onChange, value } }) => (
                                <TextInput
                                    style={[styles.input, { color: colors.text, borderColor: colors.border }]}
                                    value={value}
                                    onChangeText={onChange}
                                    keyboardType="number-pad"
                                    maxLength={10}
                                    placeholder="Enter Mobile Number"
                                    placeholderTextColor={colors.textSecondary}
                                />
                            )}
                        />

                        {/* Buttons */}

                        <View style={styles.buttonRow}>

                            <TouchableOpacity
                                style={[styles.cancelButton, isSubmitting && { opacity: 0.5 }]}
                                disabled={isSubmitting}
                                onPress={() => setOpenEdit(false)}
                            >
                                <Text style={styles.cancelText}>
                                    Cancel
                                </Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={[styles.saveButton, isSubmitting && { opacity: 0.8 }]}
                                disabled={isSubmitting}
                                onPress={handleSubmit(onUpdateProfile)}
                            >
                                {isSubmitting ? (
                                    <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8 }}>
                                        <ActivityIndicator size="small" color="#FFFFFF" />
                                        <Text style={styles.saveText}>Saving...</Text>
                                    </View>
                                ) : (
                                    <Text style={styles.saveText}>
                                        Save Changes
                                    </Text>
                                )}
                            </TouchableOpacity>

                        </View>

                    </View>

                </View>
            </Modal>
            <Modal
                visible={openOtpModal}
                transparent
                animationType="slide"
                onRequestClose={() => setOpenOtpModal(false)}
            >
                <View style={styles.modalOverlay}>

                    <View style={[styles.otpModalContainer, { backgroundColor: colors.card }]}>

                        <Ionicons
                            name="shield-checkmark"
                            size={60}
                            color="#eab308"
                            style={{ alignSelf: "center" }}
                        />

                        <Text style={[styles.modalTitle, { color: colors.text }]}>
                            Verify OTP
                        </Text>

                        <Text style={[styles.otpDescription, { color: colors.textSecondary }]}>
                            Enter the OTP sent to your {otpTarget === "mobile" ? "Mobile Number" : "Email"}
                        </Text>
                        <TextInput
                            style={[styles.otpInput, { color: colors.text, borderColor: colors.border }]}
                            placeholder="Enter OTP"
                            placeholderTextColor={colors.textSecondary}
                            keyboardType="number-pad"
                            maxLength={6}
                            value={otp}
                            onChangeText={setOtp}
                        />

                        <TouchableOpacity
                            style={styles.verifyButton}
                            onPress={verifyOtp}
                            disabled={otpVerifying}
                        >
                            <Text style={styles.verifyText}>
                                {otpVerifying ? "Verifying..." : "Verify OTP"}
                            </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            onPress={() => setOpenOtpModal(false)}
                        >
                            <Text style={styles.cancelOtp}>
                                Cancel
                            </Text>
                        </TouchableOpacity>

                    </View>

                </View>
            </Modal>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    dueLabel: {
        backgroundColor: "#FEE2E2", color: "#B91C1C", fontSize: 12, fontWeight: "700",
        borderRadius: 12, overflow: "hidden", paddingHorizontal: 10, paddingVertical: 4, marginRight: 8,
    },
    container: {
        flex: 1,
        backgroundColor: '#F8FAFC',
    },

    scrollContent: {
        paddingBottom: 10,
    },

    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingTop: 10,
        paddingBottom: 16,
    },

    headerTitle: {
        fontSize: 28,
        fontWeight: '700',
        color: '#1F2937',
    },

    settingsButton: {
        width: 42,
        height: 42,
        borderRadius: 21,
        backgroundColor: '#FFFFFF',
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOpacity: 0.05,
        shadowRadius: 10,
        shadowOffset: {
            width: 0,
            height: 2,
        },
        elevation: 2,
    },

    profileCard: {
        marginHorizontal: 20,
        borderRadius: 24,
        overflow: 'hidden',
        shadowColor: '#eab308',
        shadowOpacity: 0.15,
        shadowRadius: 25,
        shadowOffset: {
            width: 0,
            height: 10,
        },
        elevation: 10,
    },

    cardGradient: {
        padding: 24,
        position: 'relative',
        overflow: 'hidden',
    },

    decorCircle1: {
        position: 'absolute',
        top: -60,
        right: -40,
        width: 140,
        height: 140,
        borderRadius: 70,
        backgroundColor: 'rgba(255,255,255,0.08)',
    },

    decorCircle2: {
        position: 'absolute',
        bottom: -40,
        left: -30,
        width: 100,
        height: 100,
        borderRadius: 50,
        backgroundColor: 'rgba(255,255,255,0.06)',
    },

    decorCircle3: {
        position: 'absolute',
        top: 40,
        right: 80,
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: 'rgba(255,255,255,0.04)',
    },

    cardContent: {
        flexDirection: 'row',
        alignItems: 'center',
        position: 'relative',
        zIndex: 1,
    },

    avatarContainer: {
        position: 'relative',
        marginRight: 16,
    },

    avatar: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: 'rgba(255,255,255,0.2)',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 3,
        borderColor: 'rgba(255,255,255,0.3)',
    },

    avatarText: {
        color: '#FFFFFF',
        fontSize: 28,
        fontWeight: '700',
    },

    editAvatarButton: {
        position: 'absolute',
        bottom: 0,
        right: 0,
        backgroundColor: '#eab308',
        width: 30,
        height: 30,
        borderRadius: 15,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: '#FFFFFF',
    },

    userInfo: {
        flex: 1,
        display: "flex",
        flexDirection: "row",
        alignItems: "flex-start",
        gap: 40
    },

    userName: {
        fontSize: 22,
        fontWeight: '700',
        color: '#FFFFFF',
    },

    userEmail: {
        fontSize: 14,
        color: 'rgba(255,255,255,0.8)',
        marginTop: 2,
    },

    editProfileButton: {
        position: 'absolute',
        bottom: 0,
        right: 0,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        backgroundColor: '#FFFFFF',
        paddingHorizontal: 10,
        paddingVertical: 8,
        borderRadius: 100,
        shadowColor: '#000',
        shadowOpacity: 0.1,
        shadowRadius: 8,
        shadowOffset: {
            width: 0,
            height: 2,
        },
        elevation: 3,
    },

    editProfileText: {
        color: '#eab308',
        fontSize: 13,
        fontWeight: '600',
    },

    statsContainer: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        marginHorizontal: 20,
        marginTop: 20,
        backgroundColor: '#FFFFFF',
        borderRadius: 20,
        padding: 16,
        shadowColor: '#000',
        shadowOpacity: 0.04,
        shadowRadius: 15,
        shadowOffset: {
            width: 0,
            height: 5,
        },
        elevation: 3,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.5)',
    },

    statItem: {
        alignItems: 'center',
        flex: 1,
    },

    statIcon: {
        width: 44,
        height: 44,
        borderRadius: 22,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 6,
    },

    statValue: {
        fontSize: 20,
        fontWeight: '700',
        color: '#1F2937',
    },

    statLabel: {
        fontSize: 12,
        color: '#6B7280',
        fontWeight: '500',
        marginTop: 1,
    },

    menuContainer: {
        marginTop: 24,
        marginHorizontal: 20,
        backgroundColor: '#FFFFFF',
        borderRadius: 20,
        padding: 8,
        shadowColor: '#000',
        shadowOpacity: 0.04,
        shadowRadius: 15,
        shadowOffset: {
            width: 0,
            height: 5,
        },
        elevation: 3,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.5)',
    },

    menuHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 12,
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#F3F4F6',
    },

    menuTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: '#1F2937',
    },

    menuAction: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },

    menuActionText: {
        color: '#eab308',
        fontSize: 13,
        fontWeight: '500',
    },

    menuItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
        paddingHorizontal: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#F3F4F6',
    },

    menuItemLast: {
        borderBottomWidth: 0,
    },

    menuIcon: {
        width: 42,
        height: 42,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 14,
    },

    menuContent: {
        flex: 1,
    },

    menuItemTitle: {
        fontSize: 15,
        fontWeight: '600',
        color: '#1F2937',
    },

    menuItemSubtitle: {
        fontSize: 12,
        color: '#6B7280',
        marginTop: 1,
    },

    settingsContainer: {
        marginTop: 20,
        marginHorizontal: 20,
        backgroundColor: '#FFFFFF',
        borderRadius: 20,
        padding: 16,
        shadowColor: '#000',
        shadowOpacity: 0.04,
        shadowRadius: 15,
        shadowOffset: {
            width: 0,
            height: 5,
        },
        elevation: 3,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.5)',
    },

    settingsTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: '#1F2937',
        marginBottom: 12,
    },

    settingItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 8,
    },

    settingLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
        gap: 12,
    },

    settingIcon: {
        width: 36,
        height: 36,
        borderRadius: 10,
        justifyContent: 'center',
        alignItems: 'center',
    },

    settingLabel: {
        fontSize: 14,
        fontWeight: '500',
        color: '#1F2937',
    },

    settingDescription: {
        fontSize: 12,
        color: '#6B7280',
        marginTop: 1,
    },

    logoutContainer: {
        marginTop: 20,
        marginHorizontal: 20,
        alignItems: 'center',
    },

    logoutButton: {
        width: '100%',
        borderRadius: 16,
        overflow: 'hidden',
        shadowColor: '#EF4444',
        shadowOpacity: 0.2,
        shadowRadius: 15,
        shadowOffset: {
            width: 0,
            height: 5,
        },
        elevation: 5,
    },

    logoutGradient: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 14,
        gap: 8,
    },

    logoutText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '700',
    },

    versionText: {
        marginTop: 12,
        fontSize: 12,
        color: '#9CA3AF',
        fontWeight: '500',
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: "rgba(0,0,0,0.5)",
        justifyContent: "center",
        alignItems: "center",
    },

    modalContainer: {
        width: "92%",
        backgroundColor: "#fff",
        borderRadius: 20,
        padding: 20,
    },

    modalTitle: {
        fontSize: 22,
        fontWeight: "700",
        textAlign: "center",
        marginBottom: 20,
    },

    imageContainer: {
        alignItems: "center",
        marginBottom: 20,
    },

    profileImage: {
        width: 90,
        height: 90,
        borderRadius: 45,
    },

    placeholderImage: {
        width: 90,
        height: 90,
        borderRadius: 45,
        backgroundColor: "#EEF2FF",
        justifyContent: "center",
        alignItems: "center",
    },

    changePhoto: {
        color: "#eab308",
        marginTop: 8,
        fontWeight: "600",
    },

    label: {
        fontSize: 14,
        fontWeight: "600",
        marginBottom: 6,
        color: "#374151",
    },

    input: {
        borderWidth: 1,
        borderColor: "#D1D5DB",
        borderRadius: 10,
        paddingHorizontal: 14,
        paddingVertical: 12,
        marginBottom: 15,
        fontSize: 16,
    },

    buttonRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginTop: 15,
    },

    cancelButton: {
        flex: 1,
        marginRight: 8,
        borderWidth: 1,
        borderColor: "#eab308",
        paddingVertical: 14,
        borderRadius: 10,
        alignItems: "center",
    },

    saveButton: {
        flex: 1,
        marginLeft: 8,
        backgroundColor: "#eab308",
        paddingVertical: 14,
        borderRadius: 10,
        alignItems: "center",
    },

    cancelText: {
        color: "#eab308",
        fontWeight: "700",
    },

    saveText: {
        color: "#fff",
        fontWeight: "700",
    },

    otpModalContainer: {
        width: "90%",
        backgroundColor: "#fff",
        borderRadius: 20,
        padding: 25,
    },

    otpDescription: {
        textAlign: "center",
        marginTop: 10,
        color: "#6B7280",
        marginBottom: 20,
    },

    otpInput: {
        borderWidth: 1,
        borderColor: "#D1D5DB",
        borderRadius: 12,
        padding: 15,
        textAlign: "center",
        fontSize: 22,
        letterSpacing: 10,
        marginBottom: 20,
    },

    verifyButton: {
        backgroundColor: "#eab308",
        padding: 15,
        borderRadius: 12,
        alignItems: "center",
    },

    verifyText: {
        color: "#fff",
        fontWeight: "700",
        fontSize: 16,
    },

    cancelOtp: {
        textAlign: "center",
        color: "#EF4444",
        marginTop: 15,
        fontWeight: "600",
    },
});
