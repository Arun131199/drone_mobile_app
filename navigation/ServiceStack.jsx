import { createStackNavigator } from "@react-navigation/stack";

import ServiceScreen from "../screens/ServiceScreen";
import ServiceDetailScreens from "../screens/ServiceDetailScreens";

const Stack = createStackNavigator();

export default function ServiceStack() {
    return (
        <Stack.Navigator screenOptions={{ headerShown: false }}>
            <Stack.Screen
                name="ServiceList"
                component={ServiceScreen}
            />

            <Stack.Screen
                name="ServiceDetails"
                component={ServiceDetailScreens}
            />
        </Stack.Navigator>
    );
}