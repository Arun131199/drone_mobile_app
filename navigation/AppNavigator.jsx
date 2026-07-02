import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack"
import TabNavigator from "./TabNavbar";
import ServiceDetailScreens from "../screens/ServiceDetailScreens";
import ServiceBookingScreen from "../screens/serviceScreens/ServiceBookingScreen";

const Stack = createNativeStackNavigator()

export default function AppNavigator() {
    return (
        <NavigationContainer>
            <Stack.Navigator screenOptions={{ headerShown: false }}>
                <Stack.Screen
                    name="MainTabs"
                    component={TabNavigator}
                />
                <Stack.Screen
                    name="ServiceDetails"
                    component={ServiceDetailScreens}
                />
                <Stack.Screen
                    name="ServiceBooking"
                    component={ServiceBookingScreen}
                />
            </Stack.Navigator>
        </NavigationContainer>
    );
}