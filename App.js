import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import TabNavigator from "./navigation/TabNavbar";
import ErrorBoundary from "./components/ErrorBoundary";
import SplashScreen from "./screens/SplashScreen";
import ServiceDetailScreens from "./screens/serviceScreens/ServiceDetailScreens";
import ServiceBookingScreen from "./screens/serviceScreens/ServiceBookingScreen";
import MyBooknigsScreen from "./screens/profileScreens/MyBookingScreen";
import { Provider } from "react-redux";
import { store } from "./redux/store";
import { loginSuccess, logout, restoreAuth, persistAuth } from "./redux/authSlice";
import ProductDetailsScreen from "./screens/storeScreens/ProductDetailsScreen";
import LoginScreen from "./screens/authScreens/LoginScreen";
import RegisterScreen from "./screens/authScreens/RegisterScreen";
import ProductBuyScreen from "./screens/storeScreens/ProductBuyScreen";
import MyCourseScreen from "./screens/profileScreens/MyCourseScreen";
import MyWishList from "./screens/profileScreens/MyWishList";
import AddressScreen from "./screens/profileScreens/AddressScreen";
import CheckoutScreen from "./screens/storeScreens/CheckoutScreen";
import PaymentMethod from "./screens/profileScreens/PaymentMethod";
import CertificationScreen from "./screens/profileScreens/CertificationScreen";
import SupportScreen from "./screens/profileScreens/SupportScreen";
import AboutScreen from "./screens/profileScreens/AboutScreen";
import SettingsScreen from "./screens/profileScreens/SettingsScreen";
import LanguageScreen from "./screens/settingScreen/LanguageScreen";
import UserGuideScreen from "./screens/settingScreen/UserGuideScreen";
import "./localization/i18n";
import PrivacyPolicyScreen from "./screens/settingScreen/PrivacyPolicyScreen";
import TermsAndConditionScreen from "./screens/settingScreen/TermsAndConditionScreen";
import RefundPolicyScreen from "./screens/settingScreen/RefundPolicyScreen";
import RateMyApp from "./screens/settingScreen/RateMyApp";
import CourseScreen from "./screens/CourseScreen";
import CourseViewPage from "./screens/CourseViewPage";
import CourseCheckoutScreen from "./screens/CourseCheckoutPage";
import RpcBooking from "./screens/RpcBooking";
import BookAppointmentScreen from "./screens/homeScreens/BookAppointmenScreen";
import TrackOrdersScreen from "./screens/homeScreens/TrackOrderScreen";
import { GoogleSignin } from "@react-native-google-signin/google-signin"
import PromoBanner from "./components/banner/PromoBanner";
import { fetchCart, resetCart } from "./redux/cartSlice";
import { fetchWishlist, resetWishlist } from "./redux/wishlistSlice";
import useEngagementSync from "./hooks/useEngagementSync";
import MyCourseDetailScreen from "./screens/MyCourseDetailScreen";
import ForgotPasswordScreen from "./screens/authScreens/ForgotPasswordScreen";
import { AppState, Platform, TouchableOpacity, View, Text, Image } from "react-native";
import { checkForOrderUpdates } from "./utils/orderStatusChecker";
import OrderStatusBanner from "./components/OrderStatusBanner";
import { registerForPushNotificationsAsync } from "./utils/registerForPushNotifications";
import { getNotifications } from "./utils/notificationsSafe";
import { updatePushToken } from "./service/notificationApi";
import { Analytics } from "./service/analytics";
import { ThemeProvider } from "./contexts/ThemeContext";
import { authenticateWithBiometrics } from "./utils/biometricAuth";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Ionicons } from "@expo/vector-icons";
import OrderConfirmationScreen from "./screens/storeScreens/OrderConfirmationScreen";
import RpcSlotSelectionScreen from "./screens/RpcSlotSelectionScreen";
import RptoSelectionScreen from "./screens/RptoSelectionScreen";
import ReferFriendScreen from "./screens/profileScreens/ReferFriendScreen";

import TestIntroScreen from "./screens/testScreens/TestIntroScreen";
import TestExamScreen from "./screens/testScreens/TestExamScreen";
import TestResultScreen from "./screens/testScreens/TestResultScreen";
import MyCouponsScreen from "./screens/testScreens/MyCouponsScreen";
import JobsScreen from "./screens/jobScreen/JobScreen";
import MyJobApplicationsScreen from "./screens/jobScreen/MyJobApplicationsScreen";
import CardScreen from "./screens/CardScreen";
import ProfileScreen from "./screens/ProfileScreen";
import RepairDrone from "./screens/repairDrone/RepairDrone";
import BusinessHub from "./screens/businessHub/BusinessHub";
import BookingOtpScreen from "./screens/serviceScreens/BookingOtpScreen";
import LiveTrackingScreen from "./screens/serviceScreens/LiveTrackingScreen";
import ServicePilotsScreen from "./screens/discoverScreen/ServicePilotsScreen";
import PilotProfileScreen from "./screens/discoverScreen/PilotProfileScreen";
import RatePilotScreen from "./screens/serviceScreens/RatePilotScreen";
import HomeScreen from "./screens/HomeScreen";
import MenuScreen from "./screens/MenuScreen";


const Stack = createNativeStackNavigator();

GoogleSignin.configure({
  webClientId: "86419047396-vedp3hfd5c8gbd7lstm36gadsguaiq5t.apps.googleusercontent.com",
  offlineAccess: false
})

function AppContent() {
  const [promoBanner, setPromoBanner] = useState(null);
  const [appLockEnabled, setAppLockEnabled] = useState(false);
  const [isLocked, setIsLocked] = useState(false);
  const [authenticating, setAuthenticating] = useState(false);
  const [showSplash, setShowSplash] = useState(true);
  const dispatch = useDispatch();
  const [orderUpdateQueue, setOrderUpdateQueue] = useState([]);
  const currentUser = useSelector((state) => state.auth.user);
  const isLoggedIn = useSelector((state) => state.auth.isLoggedIn);
  useEngagementSync();
  const [wasLoggedIn, setWasLoggedIn] = useState(false);
  const navigationRef = useRef(null);
  const routeNameRef = useRef(null);
  const authHydratedRef = useRef(false);
  const pendingPushRef = useRef(null);
  const handledPushIdRef = useRef(null);

  const openBookingFromPush = (data) => {
    if (data?.type !== "BOOKING_UPDATE" || !data?.bookingId) return false;
    const navigation = navigationRef.current;
    if (!navigation?.isReady?.()) {
      pendingPushRef.current = data;
      return true;
    }
    pendingPushRef.current = null;
    const bookingId = Number(data.bookingId);
    if (data.jobStatus === "COMPLETED") {
      navigation.navigate("RatePilot", { bookingId });
    } else {
      navigation.navigate("BookingOtp", { enrollmentId: bookingId });
    }
    return true;
  };

  const handlePushResponse = (response) => {
    const id = response?.notification?.request?.identifier;
    if (id && handledPushIdRef.current === id) return true; // oray notification rendu thadava open aaga koodaadhu
    if (id) handledPushIdRef.current = id;
    return openBookingFromPush(response?.notification?.request?.content?.data);
  };

  const openTarget = (target) => {
    const navigation = navigationRef.current;
    if (!target || !navigation?.isReady?.()) return;

    if (target === "Cart") {
      navigation.navigate("MainTabs", { screen: "Cart" });
    } else if (["MyWishList", "MyCourses", "TrackOrders", "MyBookings", "Courses"].includes(target)) {
      navigation.navigate(target);
    }
  };

  const runOrderCheck = async () => {
    if (!currentUser?.id) return;
    try {
      const updates = await checkForOrderUpdates(currentUser.id);
      if (updates?.length > 0) {
        setOrderUpdateQueue((prev) => [...prev, ...updates]);
      }
    } catch (err) {
      console.error("ORDER CHECK ERROR:", err);
    }
  };

  useEffect(() => {
    runOrderCheck();
    const interval = setInterval(runOrderCheck, 60000);
    const subscription = AppState.addEventListener("change", (nextState) => {
      if (nextState === "active") {
        runOrderCheck();
      }
    });
    return () => {
      clearInterval(interval);
      subscription.remove();
    };
  }, [currentUser?.id]);

  useEffect(() => {
    if (!currentUser?.id || Platform.OS === "web") {
      return;
    }

    const Notifications = getNotifications();
    if (!Notifications) {
      return;
    }

    let disposed = false;
    let inFlight = false;
    let registeredToken = null;

    Notifications.setNotificationHandler({
      handleNotification: async (notification) => {
        const imageUrl = notification?.request?.content?.data?.imageUrl;
        const hasImage = typeof imageUrl === "string" && imageUrl.startsWith("https://");
        return {
          shouldShowBanner: !hasImage,
          shouldShowList: true,
          shouldPlaySound: true,
          shouldSetBadge: false,
        };
      },
    });

    const setupNotifications = async () => {
      if (disposed || inFlight) return;

      inFlight = true;

      try {
        const enabled = await AsyncStorage.getItem("notificationsEnabled");

        if (enabled === "false") return;

        const token = await registerForPushNotificationsAsync();

        if (
          !disposed &&
          token &&
          token !== registeredToken &&
          (await AsyncStorage.getItem("notificationsEnabled")) !== "false"
        ) {
          await updatePushToken(currentUser.id, token);
          registeredToken = token;
        }
      } catch (error) {
        console.error("NOTIFICATION SETUP ERROR:", error);
      } finally {
        inFlight = false;
      }
    };

    setupNotifications();

    const appStateSubscription = AppState.addEventListener(
      "change",
      (state) => {
        if (state === "active") {
          setupNotifications();
        }
      }
    );

    const tokenSubscription = Notifications.addPushTokenListener(() => {
      registeredToken = null;
      setupNotifications();
    });

    return () => {
      disposed = true;
      appStateSubscription.remove();
      tokenSubscription?.remove();
    };
  }, [currentUser?.id]);

  useEffect(() => {
    const Notifications = getNotifications();
    if (!Notifications) return;

    const receivedSubscription = Notifications.addNotificationReceivedListener((notification) => {
      const content = notification?.request?.content;
      const imageUrl = content?.data?.imageUrl;
      if (typeof imageUrl === "string" && imageUrl.startsWith("https://")) {
        setPromoBanner({
          title: content?.title ?? "",
          body: content?.body ?? "",
          imageUrl,
          target: content?.data?.target,
        });
      }
    });

    const responseSubscription = Notifications.addNotificationResponseReceivedListener((response) => {
      if (handlePushResponse(response)) return;

      const data = response?.notification?.request?.content?.data ?? {};
      const target = data?.target;
      const imageUrl = data?.imageUrl;
      const title = response?.notification?.request?.content?.title ?? "";
      const body = response?.notification?.request?.content?.body ?? "";

      if (imageUrl && typeof imageUrl === "string" && imageUrl.startsWith("https://")) {
        setPromoBanner({
          title,
          body,
          imageUrl,
          target,
        });
      }

      const navigation = navigationRef.current;
      if (!target || !navigation?.isReady?.()) return;

      if (target === "Cart") {
        navigation.navigate("MainTabs", { screen: "Cart" });
      } else if (["MyWishList", "MyCourses", "TrackOrders", "MyBookings", "Courses"].includes(target)) {
        navigation.navigate(target);
      }
    });


    Notifications.getLastNotificationResponseAsync?.()
      .then((response) => {
        if (response) handlePushResponse(response);
      })
      .catch(() => { });

    return () => {
      receivedSubscription?.remove();
      responseSubscription?.remove();
    };
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowSplash(false);
    }, 5000);

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const loadAuth = async () => {
      try {
        const savedAuth = await restoreAuth();
        if (savedAuth?.isLoggedIn && savedAuth?.user) {
          dispatch(loginSuccess(savedAuth.user));
        }
      } catch (error) {
        console.error("AUTH RESTORATION ERROR:", error);
      } finally {
        // From here on every login, profile change and logout is saved on the phone
        authHydratedRef.current = true;
      }
    };

    loadAuth();
  }, [dispatch]);

  useEffect(() => {
    if (!authHydratedRef.current) return;
    persistAuth({ user: currentUser, isLoggedIn }).catch((err) =>
      console.error("PERSIST AUTH ERROR:", err)
    );
  }, [currentUser, isLoggedIn]);

  useEffect(() => {
    if (currentUser?.id) {
      dispatch(fetchCart(currentUser.id));
      dispatch(fetchWishlist(currentUser.id));
    } else {
      dispatch(resetCart());
      dispatch(resetWishlist());
    }
  }, [currentUser?.id, dispatch]);

  useEffect(() => {
    const loadLockPref = async () => {
      const stored = await AsyncStorage.getItem("appLockEnabled");
      const enabled = stored !== null ? JSON.parse(stored) : false;
      setAppLockEnabled(enabled);
      if (enabled) {
        setIsLocked(true);
      }
    };
    loadLockPref();
  }, []);

  useEffect(() => {
    const subscription = AppState.addEventListener("change", (nextState) => {
      if (nextState === "active" && appLockEnabled) {
        setIsLocked(true);
      }
    });

    return () => subscription.remove();
  }, [appLockEnabled]);

  useEffect(() => {
    const tryUnlock = async () => {
      if (isLocked && !authenticating) {
        setAuthenticating(true);
        const success = await authenticateWithBiometrics();
        setAuthenticating(false);
        if (success) {
          setIsLocked(false);
        }
      }
    };
    tryUnlock();
  }, [isLocked]);

  useEffect(() => {
    if (isLoggedIn) {
      setWasLoggedIn(true);
    } else if (wasLoggedIn && !isLoggedIn) {
      // Session was active, now logged out (likely due to expired/invalid session)
      setWasLoggedIn(false);
      if (navigationRef.current) {
        navigationRef.current.reset({
          index: 0,
          routes: [{ name: "Login" }],
        });
      }
    }
  }, [isLoggedIn]);

  // Analytics: link events to the internal user id (no email/phone/name)
  useEffect(() => {
    try {
      Analytics.setEnabled(true);
      const p =
        isLoggedIn && currentUser?.id
          ? Analytics.setUser(String(currentUser.id))
          : Analytics.setUser(null);
      Promise.resolve(p).catch((err) =>
        console.error("ANALYTICS SETUSER ERROR:", err)
      );
    } catch (err) {
      console.error("ANALYTICS SETUSER SYNC ERROR:", err);
    }
  }, [isLoggedIn, currentUser?.id]);

  {
    promoBanner && (
      <View
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: "rgba(0,0,0,0.65)",
          justifyContent: "center",
          alignItems: "center",
          padding: 20,
          zIndex: 999,
        }}
      >
        <View
          style={{
            width: "100%",
            maxWidth: 380,
            backgroundColor: "#fff",
            borderRadius: 16,
            overflow: "hidden",
          }}
        >
          <Image
            source={{ uri: promoBanner.imageUrl }}
            style={{ width: "100%", height: 190 }}
            resizeMode="cover"
          />
          <View style={{ padding: 16 }}>
            {!!promoBanner.title && (
              <Text style={{ fontSize: 18, fontWeight: "700", color: "#111827" }}>
                {promoBanner.title}
              </Text>
            )}
            {!!promoBanner.body && (
              <Text style={{ fontSize: 14, color: "#4B5563", marginTop: 6 }}>
                {promoBanner.body}
              </Text>
            )}
            <TouchableOpacity
              onPress={() => setPromoBanner(null)}
              style={{
                marginTop: 14,
                backgroundColor: "#d97706",
                paddingVertical: 10,
                borderRadius: 10,
                alignItems: "center",
              }}
            >
              <Text style={{ color: "#fff", fontWeight: "700" }}>Got it</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    )
  }

  if (isLocked) {
    return (
      <GestureHandlerRootView style={{ flex: 1 }}>
        <View
          style={{
            flex: 1,
            backgroundColor: "#0F172A",
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <Ionicons name="lock-closed" size={64} color="#eab308" />
          <Text
            style={{
              color: "#fff",
              fontSize: 18,
              fontWeight: "700",
              marginTop: 20,
            }}
          >
            Vayuratha is Locked
          </Text>
          <Text style={{ color: "#94A3B8", fontSize: 14, marginTop: 8 }}>
            {authenticating
              ? "Authenticating..."
              : "Verify your identity to continue"}
          </Text>
          <TouchableOpacity
            style={{
              marginTop: 24,
              backgroundColor: "#eab308",
              paddingHorizontal: 24,
              paddingVertical: 12,
              borderRadius: 12,
            }}
            onPress={async () => {
              setAuthenticating(true);
              const success = await authenticateWithBiometrics();
              setAuthenticating(false);
              if (success) setIsLocked(false);
            }}
          >
            <Text style={{ color: "#fff", fontWeight: "700" }}>Try Again</Text>
          </TouchableOpacity>
        </View>
      </GestureHandlerRootView>
    );
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      {showSplash ? (
        <SplashScreen onFinish={() => setShowSplash(false)} />
      ) : (
        <NavigationContainer
          ref={navigationRef}
          onReady={() => {
            const current = navigationRef.current?.getCurrentRoute()?.name;
            routeNameRef.current = current;
            if (current) {
              Analytics.logScreen(current);
            }
            if (pendingPushRef.current) {
              openBookingFromPush(pendingPushRef.current);
            }
          }}

          onStateChange={() => {
            const previous = routeNameRef.current;
            const current = navigationRef.current?.getCurrentRoute()?.name;
            if (current && previous !== current) {
              Analytics.logScreen(current);
            }
            routeNameRef.current = current;
          }}
        >
          <Stack.Navigator screenOptions={{ headerShown: false }}>
            <Stack.Screen name="MainTabs" component={TabNavigator} />
            <Stack.Screen name="ServiceDetail" component={ServiceDetailScreens} />
            <Stack.Screen name="ServiceBooking" component={ServiceBookingScreen} />
            <Stack.Screen name="MyBookings" component={MyBooknigsScreen} />
            <Stack.Screen name="StoreDetail" component={ProductDetailsScreen} />
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Register" component={RegisterScreen} />
            <Stack.Screen name="BuyScreen" component={ProductBuyScreen} />
            <Stack.Screen name="MyCourses" component={MyCourseScreen} />
            <Stack.Screen name="MyWishList" component={MyWishList} />
            <Stack.Screen name="Address" component={AddressScreen} />
            <Stack.Screen name="Checkout" component={CheckoutScreen} />
            <Stack.Screen name="OrderConfirmation" component={OrderConfirmationScreen} />
            <Stack.Screen name="PaymentMethods" component={PaymentMethod} />
            <Stack.Screen name="MyCertification" component={CertificationScreen} />
            <Stack.Screen name="Support" component={SupportScreen} />
            <Stack.Screen name="About" component={AboutScreen} />
            <Stack.Screen name="Settings" component={SettingsScreen} />
            <Stack.Screen name="LanguageScreen" component={LanguageScreen} />
            <Stack.Screen name="PrivacyPolicy" component={PrivacyPolicyScreen} />
            <Stack.Screen name="TermsAndCondition" component={TermsAndConditionScreen} />
            <Stack.Screen name="RefundPolicy" component={RefundPolicyScreen} />
            <Stack.Screen name="RateMyApp" component={RateMyApp} />
            <Stack.Screen name="Courses" component={CourseScreen} />
            <Stack.Screen name="CourseView" component={CourseViewPage} />
            <Stack.Screen name="Coursecheckout" component={CourseCheckoutScreen} />
            <Stack.Screen name="RpcBooking" component={RpcBooking} />
            <Stack.Screen name="BookAppointment" component={BookAppointmentScreen} />
            <Stack.Screen name="TrackOrders" component={TrackOrdersScreen} />
            <Stack.Screen name="MyCourseDetail" component={MyCourseDetailScreen} />
            <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
            <Stack.Screen name="UserGuide" component={UserGuideScreen} />
            <Stack.Screen name="RptoSelection" component={RptoSelectionScreen} />
            <Stack.Screen
              name="RpcSlotSelection"
              component={RpcSlotSelectionScreen}
              options={{ title: "Select RPC Batch" }}
            />
            <Stack.Screen name="ReferFriend" component={ReferFriendScreen} />
            <Stack.Screen name="TestIntro" component={TestIntroScreen} />
            <Stack.Screen name="TestExam" component={TestExamScreen} options={{ gestureEnabled: false }} />
            <Stack.Screen name="MyJobApplications" component={MyJobApplicationsScreen} />
            <Stack.Screen name="TestResult" component={TestResultScreen} options={{ gestureEnabled: false }} />
            <Stack.Screen name="MyCoupons" component={MyCouponsScreen} />
            <Stack.Screen name="Jobs" component={JobsScreen} />
            <Stack.Screen name="Cart" component={CardScreen} />
            <Stack.Screen name="Profile" component={ProfileScreen} />
            <Stack.Screen name="Repair" component={RepairDrone} />
            <Stack.Screen name="BusinessHub" component={BusinessHub} />
            <Stack.Screen name="BookingOtp" component={BookingOtpScreen} />
            <Stack.Screen name="LiveTracking" component={LiveTrackingScreen} />
            <Stack.Screen name="ServicePilots" component={ServicePilotsScreen} />
            <Stack.Screen name="PilotProfile" component={PilotProfileScreen} />
            <Stack.Screen name="RatePilot" component={RatePilotScreen} />
            <Stack.Screen name="Home" component={HomeScreen} />
            <Stack.Screen name="Store" component={MenuScreen} />
          </Stack.Navigator>
        </NavigationContainer>
      )}

      <PromoBanner
        banner={promoBanner}
        onClose={() => setPromoBanner(null)}
        onOpen={(target) => {
          setPromoBanner(null);
          openTarget(target);
        }}
      />

      <OrderStatusBanner
        update={orderUpdateQueue[0]}
        onDismiss={() => setOrderUpdateQueue((prev) => prev.slice(1))}
        onPress={() => {
          setOrderUpdateQueue((prev) => prev.slice(1));
          // navigation.navigate("TrackOrders")
        }}
      />
    </GestureHandlerRootView>
  );
}

export default function App() {
  return (
    <Provider store={store}>
      <ThemeProvider>
        <ErrorBoundary>
          <AppContent />
        </ErrorBoundary>
      </ThemeProvider>
    </Provider>
  );
}