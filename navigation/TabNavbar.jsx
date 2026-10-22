import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Ionicons } from "@expo/vector-icons";
import { Animated, View, Text, StyleSheet, Platform, TouchableOpacity } from "react-native";
import { useRef, useEffect } from "react";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import HomeScreen from "../screens/HomeScreen";
import CardScreen from "../screens/CardScreen";
import ProfileScreen from "../screens/ProfileScreen";
import MenuScreen from "../screens/MenuScreen";
import ServiceScreen from "../screens/ServiceScreen";
import { useSelector } from "react-redux";
import { useTheme } from "../contexts/ThemeContext";

const Tab = createBottomTabNavigator();

const TabBarButton = ({ children, onPress, accessibilityState, focused }) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const translateYAnim = useRef(new Animated.Value(0)).current;

  // Determine if tab is focused - with fallback
  const isFocused = focused || (accessibilityState && accessibilityState.selected);

  useEffect(() => {
    if (isFocused) {
      Animated.parallel([
        Animated.spring(scaleAnim, {
          toValue: 1.1,
          tension: 300,
          friction: 10,
          useNativeDriver: true,
        }),
        Animated.spring(translateYAnim, {
          toValue: -8,
          tension: 300,
          friction: 10,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.spring(scaleAnim, {
          toValue: 1,
          tension: 300,
          friction: 10,
          useNativeDriver: true,
        }),
        Animated.spring(translateYAnim, {
          toValue: 0,
          tension: 300,
          friction: 10,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [isFocused]);

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.7}
      style={styles.tabButtonWrapper}
    >
      <Animated.View
        style={[
          styles.tabButton,
          {
            transform: [{ scale: scaleAnim }, { translateY: translateYAnim }],
          },
        ]}
      >
        {children}
      </Animated.View>
    </TouchableOpacity>
  );
};

// Custom Tab Bar Icon with badge
const TabIcon = ({ focused, color, size, iconName, badgeCount }) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (focused) {
      Animated.spring(scaleAnim, {
        toValue: 1.2,
        tension: 200,
        friction: 7,
        useNativeDriver: true,
      }).start();
    } else {
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 200,
        friction: 7,
        useNativeDriver: true,
      }).start();
    }
  }, [focused]);

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <View>
        <Ionicons name={iconName} size={size} color={color} />
        {badgeCount > 0 && (
          <View style={styles.badgeContainer}>
            <Text style={styles.badgeText}>
              {badgeCount > 99 ? '99+' : badgeCount}
            </Text>
          </View>
        )}
      </View>
    </Animated.View>
  );
};

export default function TabNavigator() {
  const cartCount = useSelector((state) => state.cart.totalQuantity);
  const { isDark, colors } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: [
          styles.tabBarStyle,
          {
            backgroundColor: colors.surface,
            borderTopColor: colors.border,

            height:
              Platform.OS === "android"
                ? 60 + insets.bottom
                : 90,

            paddingBottom:
              Platform.OS === "android"
                ? insets.bottom
                : 25,

            paddingTop: 5,
          },
        ],
        tabBarActiveTintColor: "#eab308",
        tabBarInactiveTintColor: isDark ? "#94A3B8" : "#666666",
        tabBarLabelStyle: styles.tabBarLabelStyle,
        tabBarItemStyle: styles.tabBarItemStyle,

        tabBarIcon: ({ focused, color, size }) => {
          let iconName = "home";
          let badgeCount = 0;

          switch (route.name) {
            case "Home":
              iconName = focused ? "home" : "home-outline";
              break;
            case "Service":
              iconName = focused ? "grid" : "grid-outline";
              break;
            case "Cart":
              iconName = focused ? "cart" : "cart-outline";
              badgeCount = cartCount;
              break;
            case "Store":
              iconName = focused ? "bag" : "bag-outline";
              break;
            case "Profile":
              iconName = focused ? "person" : "person-outline";
              break;
            default:
              iconName = "home-outline";
          }

          return (
            <TabIcon
              focused={focused}
              color={color}
              size={size}
              iconName={iconName}
              badgeCount={badgeCount}
            />
          );
        },

        tabBarButton: (props) => {
          const focused = props.accessibilityState?.selected || props.focused || false;

          return (
            <TabBarButton
              {...props}
              focused={focused}
            />
          );
        },
      })}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          tabBarLabel: 'Home',
        }}
      />
      <Tab.Screen
        name="Service"
        component={ServiceScreen}
        options={{
          tabBarLabel: 'Services',
        }}
      />
      <Tab.Screen
        name="Cart"
        component={CardScreen}
        options={{
          tabBarLabel: 'Cart',
        }}
      />
      <Tab.Screen
        name="Store"
        component={MenuScreen}
        options={{
          tabBarLabel: 'Store',
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          tabBarLabel: 'Profile',
        }}
      />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  tabBarStyle: {
    borderTopWidth: 1,
    paddingTop: 5,
    elevation: 8,
    shadowColor: "#000",
    shadowOpacity: 0.3,
    shadowRadius: 15,
    shadowOffset: {
      width: 0,
      height: -5,
    },
  },

  tabBarLabelStyle: {
    fontSize: 11,
    fontWeight: "600",
    letterSpacing: 0.2,
    marginTop: 2,
  },

  tabBarItemStyle: {
    paddingVertical: 5,
  },

  tabButtonWrapper: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  tabButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 5,
  },

  badgeContainer: {
    position: 'absolute',
    top: -8,
    right: -10,
    backgroundColor: '#eab308',
    borderRadius: 10,
    minWidth: 18,
    height: 18,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
    borderWidth: 2,
    borderColor: '#eab308',
  },

  badgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
  },
});