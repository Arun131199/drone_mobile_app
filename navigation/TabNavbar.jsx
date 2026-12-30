import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { AppState } from "react-native";
import { useEffect, useCallback, useRef, useState } from "react";
import HomeScreen from "../screens/HomeScreen";

import MenuScreen from "../screens/MenuScreen";
import ServiceScreen from "../screens/serviceScreens/ServiceScreen";
import FloatingTabBar from "./FloatingTabBar";
import CourseScreen from "../screens/CourseScreen";
import JobsScreen from "../screens/jobScreen/JobScreen";
import EventsScreen from "../screens/EventsScreen";
import { getEventsTabConfig } from "../service/eventsApi";
import { Analytics } from "../service/analytics";
import { useNewJobsCount } from "../utils/useNewJobsCount";

const Tab = createBottomTabNavigator();

// Ionicons names; the bar uses the "-outline" version for tabs that are not selected
const TAB_ICONS = {
  Home: "home",
  Store: "bag",
  Service: "grid",
  Courses: "book",
  Jobs: "briefcase",
  Events: "sparkles",
};

// After Home has loaded its own lists; one page at a time, so Home itself stays smooth
const PREPARE = ["Store", "Service", "Courses", "Jobs"];
const PREPARE_AFTER_MS = 3000;
const PREPARE_GAP_MS = 1000;

export default function TabNavigator() {
  const [showEventsTab, setShowEventsTab] = useState(false);
  const { newJobsCount, onJobsFocus, onJobsBlur } = useNewJobsCount();

  // The admin dashboard decides whether the Events tab shows. The tab also stays hidden while no
  // event is live. On a network error the last known state is kept, so the tab does not flicker.
  // Builds the other pages one by one while the customer looks at Home, so their first opening is quick too
  const prepared = useRef(false);
  const prepareTimers = useRef([]);
  const prepareTabs = useCallback((navigation) => {
    if (prepared.current) return;
    prepared.current = true;
    prepareTimers.current = PREPARE.map((name, i) =>
      setTimeout(() => navigation.preload(name), PREPARE_AFTER_MS + i * PREPARE_GAP_MS)
    );
  }, []);
  useEffect(() => () => prepareTimers.current.forEach(clearTimeout), []);

  const syncEventsVisibility = useCallback(async () => {
    try {
      const config = await getEventsTabConfig();
      setShowEventsTab(config.eventsTabEnabled && config.activeEventsCount > 0);
    } catch {
      // keep the current state
    }
  }, []);

  useEffect(() => {
    syncEventsVisibility();
    const timer = setInterval(syncEventsVisibility, 60000);
    const sub = AppState.addEventListener("change", (state) => {
      if (state === "active") syncEventsVisibility();
    });
    return () => {
      clearInterval(timer);
      sub.remove();
    };
  }, [syncEventsVisibility]);

  return (
    <Tab.Navigator
      screenListeners={({ route, navigation }) => ({
        focus: () => {
          Analytics.logScreen(route.name);
          if (route.name === "Home") prepareTabs(navigation);
        },
      })}
      screenOptions={{
        headerShown: false,
        // Fading blends two whole pages on every frame, which stutters on many Android phones
        animation: "none",
      }}
      tabBar={(props) => (
        <FloatingTabBar {...props} icons={TAB_ICONS} badges={{ Jobs: newJobsCount }} />
      )}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          tabBarLabel: 'Home',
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
        name="Service"
        component={ServiceScreen}
        options={{
          tabBarLabel: 'Services',
        }}
      />
      <Tab.Screen
        name="Courses"
        component={CourseScreen}
        options={{
          tabBarLabel: 'Courses',
        }}
      />

      <Tab.Screen
        name="Jobs"
        component={JobsScreen}
        listeners={{ focus: onJobsFocus, blur: onJobsBlur }}
        options={{
          tabBarLabel: 'Jobs',
        }}
      />
      {showEventsTab && (
        <Tab.Screen
          name="Events"
          component={EventsScreen}
          options={{
            tabBarLabel: 'Events',
          }}
        />
      )}

    </Tab.Navigator>
  );
}
