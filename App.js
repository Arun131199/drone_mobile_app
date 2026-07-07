import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";

import TabNavigator from "./navigation/TabNavbar";
import SplashScreen from "./screens/SplashScreen";
import ServiceDetailScreens from "./screens/ServiceDetailScreens";
import ServiceBookingScreen from "./screens/serviceScreens/ServiceBookingScreen";
import MyBooknigsScreen from "./screens/profileScreens/MyBookingScreen";
import { Provider, useStore } from "react-redux";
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

import "./localization/i18n";
import PrivacyPolicyScreen from "./screens/settingScreen/PrivacyPolicyScreen";
import TermsAndConditionScreen from "./screens/settingScreen/TermsAndConditionScreen";
import RateMyApp from "./screens/settingScreen/RateMyApp";
import CourseScreen from "./screens/CourseScreen";
import CourseViewPage from "./screens/CourseViewPage";
import CourseCheckoutScreen from "./screens/CourseCheckoutPage";
import RpcBooking from "./screens/RpcBooking";
import BookAppointmentScreen from "./screens/homeScreens/BookAppointmenScreen";
import TrackOrdersScreen from "./screens/homeScreens/TrackOrderScreen";


const Stack = createNativeStackNavigator();

function AppContent() {
  const [showSplash, setShowSplash] = useState(true);
  const dispatch = useDispatch();

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowSplash(false);
    }, 5000);

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const loadAuth = async () => {
      const savedAuth = await restoreAuth();
      if (savedAuth?.isLoggedIn && savedAuth?.user) {
        dispatch(loginSuccess(savedAuth.user));
      } else {
        dispatch(logout());
      }
    };

    loadAuth();
  }, [dispatch]);

  useEffect(() => {
    const unsubscribe = store.subscribe(() => {
      const authState = store.getState().auth;
      persistAuth(authState);
    });

    return unsubscribe;
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      {showSplash ? (
        <SplashScreen />
      ) : (
        <NavigationContainer>
          <Stack.Navigator screenOptions={{ headerShown: false }}>
            <Stack.Screen
              name="MainTabs"
              component={TabNavigator}
            />

            <Stack.Screen
              name="ServiceDetail"
              component={ServiceDetailScreens}
            />
            <Stack.Screen
              name="ServiceBooking"
              component={ServiceBookingScreen}
            />
            <Stack.Screen
              name="MyBookings"
              component={MyBooknigsScreen}
            />
            <Stack.Screen
              name="StoreDetail"
              component={ProductDetailsScreen}
            />
            <Stack.Screen
              name="Login"
              component={LoginScreen}
            />
            <Stack.Screen
              name="Register"
              component={RegisterScreen}
            />
            <Stack.Screen
              name="BuyScreen"
              component={ProductBuyScreen}
            />
            <Stack.Screen
              name="MyCourses"
              component={MyCourseScreen}
            />
            <Stack.Screen
              name="MyWishList"
              component={MyWishList}
            />
            <Stack.Screen
              name="Address"
              component={AddressScreen}
            />
            <Stack.Screen
              name="Checkout"
              component={CheckoutScreen}
            />
            <Stack.Screen
            name="PaymentMethods"
            component={PaymentMethod}
            />
            <Stack.Screen
            name="MyCertification"
            component={CertificationScreen}
            />
            <Stack.Screen
            name="Support"
            component={SupportScreen}
            />
            <Stack.Screen
            name="About"
            component={AboutScreen}
            />
            <Stack.Screen
            name="Settings"
            component={SettingsScreen}
            />
            <Stack.Screen
            name="LanguageScreen"
            component={LanguageScreen}
            />
            <Stack.Screen
            name="PrivacyPolicy"
            component={PrivacyPolicyScreen}
            />
            <Stack.Screen
            name="TermsAndCondition"
            component={TermsAndConditionScreen}
            />
            <Stack.Screen
            name="RateMyApp"
            component={RateMyApp}
            />
            <Stack.Screen
            name="Courses"
            component={CourseScreen}
            />
            <Stack.Screen
            name="CourseView"
            component={CourseViewPage}
            />
            <Stack.Screen
            name="Coursecheckout"
            component={CourseCheckoutScreen}
            />
            <Stack.Screen
            name="RpcBooking"
            component={RpcBooking}
            />
            <Stack.Screen
            name="BookAppointment"
            component={BookAppointmentScreen}
            />
            <Stack.Screen
            name="TrackOrders"
            component={TrackOrdersScreen}
            />
          </Stack.Navigator>
        </NavigationContainer>
      )}
    </GestureHandlerRootView>
  );
}

export default function App() {
  return (
    <Provider store={store}>
      <AppContent />
    </Provider>
  );
}