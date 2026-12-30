// Screens a notification can open. The admin dashboard (Push Notifications > Open Screen on Tap) sends one of these
// names as `target`: add a new one here first, then there. Only screens that work without extra params.
// Installed apps that don't know a name just open normally.
export const TAB_TARGETS = ["Home", "Store", "Service", "Courses", "Jobs"];

export const STACK_TARGETS = [
  "Cart",
  "MyWishList",
  "MyCoupons",
  "TrackOrders",
  "MyBookings",
  "MyCourses",
  "MyJobApplications",
  "TestIntro",
  "Events",
  "BookAppointment",
  "Repair",
  "BusinessHub",
  "ReferFriend",
  "Support",
  "RateMyApp",
  "Profile",
];

export function navigateToTarget(navigation, target) {
  if (target === "MainTabs") {
    navigation.navigate("MainTabs", { screen: "Home" });
  } else if (TAB_TARGETS.includes(target)) {
    navigation.navigate("MainTabs", { screen: target });
  } else if (STACK_TARGETS.includes(target)) {
    navigation.navigate(target);
  }
}
