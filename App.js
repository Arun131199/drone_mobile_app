import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { useEffect, useState } from "react";

import TabNavigator from "./navigation/TabNavbar";
import SplashScreen from "./screens/SplashScreen";
import ServiceDetailScreens from "./screens/ServiceDetailScreens";
import ServiceBookingScreen from "./screens/serviceScreens/ServiceBookingScreen";
import MyBooknigsScreen from "./screens/profileScreens/MyBookingScreen";
import { Provider } from "react-redux";
import { store } from "./redux/store";
import ProductDetailsScreen from "./screens/storeScreens/ProductDetailsScreen";

const Stack = createNativeStackNavigator();

export default function App() {
  const [showSplash, setShowSplash] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowSplash(false);
    }, 5000);

    return () => clearTimeout(timer);
  }, []);

  return (
    <Provider store={store}>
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
          </Stack.Navigator>
        </NavigationContainer>
      )}
    </GestureHandlerRootView>
    </Provider>
  );
}