import {
  getAnalytics,
  logEvent,
  logScreenView,
  logLogin,
  logSignUp,
  logSearch,
  logViewItem,
  logAddToCart,
  logBeginCheckout,
  logPurchase,
  setUserId,
  setUserProperty,
  setAnalyticsCollectionEnabled,
} from "@react-native-firebase/analytics";

let instance = null;
let currentScreen = "unknown";

const getInstance = () => {
  if (!instance) {
    instance = getAnalytics();
  }
  return instance;
};

const safe = async (fn) => {
  try {
    await fn(getInstance());
  } catch (error) {
    console.error("Analytics error:", error);
  }
};

export const Analytics = {
  setEnabled: (enabled) =>safe((a) => setAnalyticsCollectionEnabled(a, enabled)),
  getCurrentScreen: () => currentScreen,
  logScreen: (screenName) => {
    if (!screenName) return;
    if (currentScreen === screenName) return;
    currentScreen = screenName;
    return safe((a) =>
      logScreenView(a, {
        screen_name: screenName,
        screen_class: screenName,
      })
    );
  },

  logEvent: (name, params) => safe((a) => logEvent(a, name, params)),

  // Button / tap tracking. buttonName: snake_case, max 40 chars
  logButton: (buttonName, params) =>safe((a) =>
      logEvent(a, "button_click", {
        button_name: buttonName,
        screen_name: currentScreen,
        ...(params || {}),
      })
    ),

  setUser: (userId) => safe((a) => setUserId(a, userId)),
  setUserProperty: (name, value) =>safe((a) => setUserProperty(a, name, value)),
  logLogin: (method) => safe((a) => logLogin(a, { method })),
  logSignUp: (method) => safe((a) => logSignUp(a, { method })),
  logSearch: (searchTerm) =>safe((a) => logSearch(a, { search_term: searchTerm })),

  // item: { id, name, category, price }
  logViewItem: (item) =>safe((a) =>
      logViewItem(a, {
        currency: "INR",
        value: item.price,
        items: [
          {
            item_id: String(item.id),
            item_name: item.name,
            item_category: item.category,
            price: item.price,
          },
        ],
      })
    ),

  // item: { item_id, item_name, price, quantity }
  logAddToCart: (item) =>safe((a) =>
      logAddToCart(a, {
        currency: "INR",
        value: item.price * item.quantity,
        items: [item],
      })
    ),

  // items: [{ item_id, item_name, price, quantity }]
  logBeginCheckout: (value, items) =>safe((a) => logBeginCheckout(a, { currency: "INR", value, items })),

  logPurchase: (transactionId, value, items) =>
    safe((a) =>
      logPurchase(a, {
        transaction_id: String(transactionId),
        currency: "INR",
        value,
        items,
      })
    ),
};