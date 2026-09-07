import {
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
    ScrollView,
    Animated,
    Image,
    Switch,
    Alert,
    Modal,
    TextInput
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from 'expo-linear-gradient';
import { useRef, useEffect, useState } from "react";
import { useNavigation } from "@react-navigation/native";
import { useDispatch, useSelector } from "react-redux";
import { Controller, useForm } from "react-hook-form";
import { logout, updateProfile } from "../redux/authSlice";
import * as ImagePicker from "expo-image-picker";
import NetInfo from "@react-native-community/netinfo"

export default function ProfileScreen() {
    const [notifications, setNotifications] = useState(true);
    const [darkMode, setDarkMode] = useState(false);
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const slideAnim = useRef(new Animated.Value(30)).current;
    const scaleAnim = useRef(new Animated.Value(0.95)).current;
    const navigation = useNavigation()
    const [openEdit, setOpenEdit] = useState(false)
    const [pendingProfile, setPendingProfile] = useState(null);
    const [openOtpModal, setOpenOtpModal] = useState(false);
    const [otp, setOtp] = useState("");

    const { control, handleSubmit, formState: { errors }, reset, watch } = useForm();

    const user = useSelector(
        state => state.auth.user
    )

    const isLoggedIn = useSelector(
        (state) => state.auth.isLoggedIn
    )

    const checkConnection = async () => {
        const state = await NetInfo.fetch();
        console.log("Connected?", state?.isConnected)
        console.log("is internet is reachable", state?.isInternetReachable)
    }
    const [profileImage, setProfileImage] = useState(user?.image);
    const dispatch = useDispatch();

    useEffect(() => {
        checkConnection();
    }, [])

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
        Alert.alert(
            "Logout",
            "Are you sure you want to logout?",
            [
                { text: "Cancel", style: "cancel" },
                {
                    text: "Logout",
                    style: "destructive",
                    onPress: () => {
                        dispatch(logout());
                        navigation.navigate("Login")
                    }
                }
            ]
        );
    };

    const menuItems = [
        { id: 1, icon: 'cube-outline', title: 'My Orders', subtitle: 'Track your orders', color: '#eab308', path: "MyBookings" },
        { id: 2, icon: 'book-outline', title: 'My Courses', subtitle: 'Continue learning', color: '#eab308', path: "MyCourses" },
        { id: 3, icon: 'heart-outline', title: 'My Wishlist', subtitle: 'Saved items', color: '#EC4899', path: "MyWishList" },
        { id: 4, icon: 'location-outline', title: 'Address', subtitle: 'Manage addresses', color: '#10B981', path: "Address" },
        { id: 5, icon: 'card-outline', title: 'Payment Methods', subtitle: 'Manage payments', color: '#F59E0B', path: "PaymentMethods" },
        { id: 6, icon: 'document-text-outline', title: 'My Certifications', subtitle: 'View achievements', color: '#8B5CF6', path: "MyCertification" },
        { id: 7, icon: 'help-circle-outline', title: 'Support', subtitle: 'Get help', color: '#eab308', path: "Support" },
        { id: 8, icon: 'information-circle-outline', title: 'About Us', subtitle: 'Learn more', color: '#6B7280', path: "About" },
    ];

    const stats = [
        { id: 1, value: '12', label: 'Courses', icon: 'book', color: '#eab308' },
        { id: 2, value: '8', label: 'Certificates', icon: 'reader-outline', color: '#8B5CF6' },
        { id: 3, value: '24', label: 'Hours', icon: 'time', color: '#10B981' },
    ];

    const onUpdateProfile = (data) => {
        const updateUser = {
            ...user,
            ...data,
            image: profileImage ?? user.image
        };

        const emailChanged = data.email !== user.email;
        const mobileChanged = data.mobile !== user.mobile;

        if (mobileChanged || emailChanged) {
            setPendingProfile(updateProfile)
            setOpenOtpModal(true);
            Alert.alert(
                "Verification Required",
                "Please verify your new email/mobile number."
            );

            return;
        }

        dispatch(updateProfile(updateUser))
        Alert.alert(
            "Success",
            "Profile Updated Successfully"
        )
        setOpenEdit(false)
    }

    const pickProfileImage = async () => {
        const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!permission.granted) {
            Alert.alert("Permission Denied");
            return;
        }
        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [1, 1],
            quality: 1
        })

        if (!result.canceled) {
            setProfileImage(
                result.assets[0].uri
            )
        }

    }

    const DEMO_OTP = "123456";

    const verifyOtp = () => {

        if (otp !== DEMO_OTP) {

            Alert.alert(
                "Invalid OTP",
                "Please enter a valid OTP."
            );
            setOtp("")

            return;
        }

        dispatch(updateProfile(pendingProfile));

        Alert.alert(
            "Success",
            "Profile Updated Successfully"
        );

        setOtp("");

        setOpenOtpModal(false);

        setOpenEdit(false);
    };

    return (
        <SafeAreaView style={styles.container}>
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
                    <Text style={styles.headerTitle}>Profile</Text>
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
                    <LinearGradient
                        colors={['#eab308', '#eab308']}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                        style={styles.cardGradient}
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
                                        user?.image ? (

                                            <Image
                                                source={{ uri: user.image }}
                                                style={{
                                                    width: 80,
                                                    height: 80,
                                                    borderRadius: 40
                                                }}
                                            />

                                        ) : (

                                            <Text style={styles.avatarText}>
                                                {user?.name?.slice(0, 2)}
                                            </Text>

                                        )
                                    }
                                </View>
                                <TouchableOpacity style={styles.editAvatarButton}>
                                    <Ionicons name="camera" size={14} color="#FFFFFF" />
                                </TouchableOpacity>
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
                                                    mobile: user.mobile
                                                })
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
                    </LinearGradient>
                </Animated.View>

                <Animated.View
                    style={[
                        styles.statsContainer,
                        {
                            opacity: fadeAnim,
                            transform: [{ translateY: slideAnim }]
                        }
                    ]}
                >
                    {stats.map((stat) => (
                        <View key={stat.id} style={styles.statItem}>
                            <View style={[styles.statIcon, { backgroundColor: stat.color + '15' }]}>
                                <Ionicons name={stat.icon} size={22} color={stat.color} />
                            </View>
                            <Text style={styles.statValue}>{stat.value}</Text>
                            <Text style={styles.statLabel}>{stat.label}</Text>
                        </View>
                    ))}
                </Animated.View>

                <Animated.View
                    style={[
                        styles.menuContainer,
                        {
                            opacity: fadeAnim,
                            transform: [{ translateY: slideAnim }]
                        }
                    ]}
                >
                    <View style={styles.menuHeader}>
                        <Text style={styles.menuTitle}>Account Settings</Text>
                        <TouchableOpacity style={styles.menuAction}>
                            <Text style={styles.menuActionText}>Manage</Text>
                            <Ionicons name="chevron-forward" size={16} color="#eab308" />
                        </TouchableOpacity>
                    </View>

                    {menuItems.map((item, index) => (
                        <TouchableOpacity
                            key={item.id}
                            style={[
                                styles.menuItem,
                                index === menuItems.length - 1 && styles.menuItemLast
                            ]}
                            onPress={() => navigation.navigate(`${item.path}`)}
                            activeOpacity={0.7}
                        >
                            <View style={[styles.menuIcon, { backgroundColor: item.color + '15' }]}>
                                <Ionicons name={item.icon} size={22} color={item.color} />
                            </View>
                            <View style={styles.menuContent}>
                                <Text style={styles.menuItemTitle}>{item.title}</Text>
                                <Text style={styles.menuItemSubtitle}>{item.subtitle}</Text>
                            </View>
                            <Ionicons name="chevron-forward" size={20} color="#D1D5DB" />
                        </TouchableOpacity>
                    ))}
                </Animated.View>

                <Animated.View
                    style={[
                        styles.settingsContainer,
                        {
                            opacity: fadeAnim,
                            transform: [{ translateY: slideAnim }]
                        }
                    ]}
                >
                    <Text style={styles.settingsTitle}>Preferences</Text>

                    <View style={styles.settingItem}>
                        <View style={styles.settingLeft}>
                            <View style={[styles.settingIcon, { backgroundColor: '#EEF2FF' }]}>
                                <Ionicons name="notifications" size={20} color="#eab308" />
                            </View>
                            <View>
                                <Text style={styles.settingLabel}>Push Notifications</Text>
                                <Text style={styles.settingDescription}>Receive updates about your orders</Text>
                            </View>
                        </View>
                        <Switch
                            value={notifications}
                            onValueChange={setNotifications}
                            trackColor={{ false: '#D1D5DB', true: '#eab308' }}
                            thumbColor={notifications ? '#FFFFFF' : '#FFFFFF'}
                        />
                    </View>

                    <View style={styles.settingItem}>
                        <View style={styles.settingLeft}>
                            <View style={[styles.settingIcon, { backgroundColor: '#FEF3C7' }]}>
                                <Ionicons name="moon" size={20} color="#F59E0B" />
                            </View>
                            <View>
                                <Text style={styles.settingLabel}>Dark Mode</Text>
                                <Text style={styles.settingDescription}>Switch to dark theme</Text>
                            </View>
                        </View>
                        <Switch
                            value={darkMode}
                            onValueChange={setDarkMode}
                            trackColor={{ false: '#D1D5DB', true: '#eab308' }}
                            thumbColor={darkMode ? '#FFFFFF' : '#FFFFFF'}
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

                    <Text style={styles.versionText}>Version 2.0.1</Text>
                </Animated.View>
            </ScrollView>
            <Modal
                visible={openEdit}
                animationType="slide"
                transparent
                onRequestClose={() => setOpenEdit(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContainer}>

                        <Text style={styles.modalTitle}>
                            Edit Profile
                        </Text>

                        {/* Profile Image */}

                        <TouchableOpacity style={styles.imageContainer} onPress={pickProfileImage}>

                            {
                                user?.image ? (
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

                        <Text style={styles.label}>
                            Name
                        </Text>

                        <Controller
                            control={control}
                            name="name"
                            render={({ field: { onChange, value } }) => (
                                <TextInput
                                    style={styles.input}
                                    value={value}
                                    onChangeText={onChange}
                                    placeholder="Enter Name"
                                />
                            )}
                        />

                        {/* Email */}

                        <Text style={styles.label}>
                            Email
                        </Text>

                        <Controller
                            control={control}
                            name="email"
                            render={({ field: { onChange, value } }) => (
                                <TextInput
                                    style={styles.input}
                                    value={value}
                                    onChangeText={onChange}
                                    keyboardType="email-address"
                                    placeholder="Enter Email"
                                />
                            )}
                        />

                        {/* Mobile */}

                        <Text style={styles.label}>
                            Mobile Number
                        </Text>

                        <Controller
                            control={control}
                            name="mobile"
                            render={({ field: { onChange, value } }) => (
                                <TextInput
                                    style={styles.input}
                                    value={value}
                                    onChangeText={onChange}
                                    keyboardType="number-pad"
                                    maxLength={10}
                                    placeholder="Enter Mobile Number"
                                />
                            )}
                        />

                        {/* Buttons */}

                        <View style={styles.buttonRow}>

                            <TouchableOpacity
                                style={styles.cancelButton}
                                onPress={() => setOpenEdit(false)}
                            >
                                <Text style={styles.cancelText}>
                                    Cancel
                                </Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={styles.saveButton}
                                onPress={handleSubmit(onUpdateProfile)}
                            >
                                <Text style={styles.saveText}>
                                    Save Changes
                                </Text>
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

                    <View style={styles.otpModalContainer}>

                        <Ionicons
                            name="shield-checkmark"
                            size={60}
                            color="#eab308"
                            style={{ alignSelf: "center" }}
                        />

                        <Text style={styles.modalTitle}>
                            Verify OTP
                        </Text>

                        <Text style={styles.otpDescription}>
                            Enter the 6-digit OTP sent to your Email / Mobile Number
                        </Text>

                        <TextInput
                            style={styles.otpInput}
                            placeholder="Enter OTP"
                            keyboardType="number-pad"
                            maxLength={6}
                            value={otp}
                            onChangeText={setOtp}
                        />

                        <TouchableOpacity
                            style={styles.verifyButton}
                            onPress={verifyOtp}
                        >
                            <Text style={styles.verifyText}>
                                Verify OTP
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
    container: {
        flex: 1,
        backgroundColor: '#F8FAFC',
    },

    scrollContent: {
        paddingBottom: 30,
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

    userBadges: {
        flexDirection: 'row',
        gap: 8,
        marginTop: 8,
    },

    badge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        backgroundColor: 'rgba(255,255,255,0.15)',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.1)',
    },

    verifiedBadge: {
        backgroundColor: 'rgba(16, 185, 129, 0.2)',
        borderColor: 'rgba(16, 185, 129, 0.3)',
    },

    badgeText: {
        color: '#FFFFFF',
        fontSize: 11,
        fontWeight: '600',
    },

    verifiedText: {
        color: '#10B981',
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