import analytics from "@react-native-firebase/analytics";

const safe = async (fn) => {
  try {
    await fn();
  } catch (error) {
    console.error("Analytics error:", error);
  }
};

export const Analytics = {
  setEnabled: (enabled) =>
    safe(() => analytics().setAnalyticsCollectionEnabled(enabled)),

  logScreen: (screenName) =>
    safe(() =>
      analytics().logScreenView({
        screen_name: screenName,
        screen_class: screenName,
      })
    ),

  logEvent: (name, params) => safe(() => analytics().logEvent(name, params)),

  setUser: (userId) => safe(() => analytics().setUserId(userId)),

  setUserProperty: (name, value) =>
    safe(() => analytics().setUserProperty(name, value)),

  logLogin: (method) => safe(() => analytics().logLogin({ method })),

  logSignUp: (method) => safe(() => analytics().logSignUp({ method })),

  logSearch: (searchTerm) =>
    safe(() => analytics().logSearch({ search_term: searchTerm })),

  // item: { id, name, category, price }
  logViewItem: (item) =>
    safe(() =>
      analytics().logViewItem({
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
  logAddToCart: (item) =>
    safe(() =>
      analytics().logAddToCart({
        currency: "INR",
        value: item.price * item.quantity,
        items: [item],
      })
    ),

  // items: [{ item_id, item_name, price, quantity }]
  logBeginCheckout: (value, items) =>
    safe(() => analytics().logBeginCheckout({ currency: "INR", value, items })),

  logPurchase: (transactionId, value, items) =>
    safe(() =>
      analytics().logPurchase({
        transaction_id: String(transactionId),
        currency: "INR",
        value,
        items,
      })
    ),
};