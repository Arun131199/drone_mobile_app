import { Modal, View, ActivityIndicator, StyleSheet, TouchableOpacity, Text } from "react-native";
import { WebView } from "react-native-webview";
import { Ionicons } from "@expo/vector-icons";

const buildCheckoutHtml = ({ keyId, amount, orderId, name, email, contact }) => `
<!DOCTYPE html>
<html>
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <script src="https://checkout.razorpay.com/v1/checkout.js"></script>
</head>
<body style="margin:0;padding:0;">
<script>
  var options = {
    key: "${keyId}",
    amount: "${amount}",
    currency: "INR",
    name: "Vayuratha Private Limited",
    description: "Order Payment",
    order_id: "${orderId}",
    prefill: {
      name: "${name || ''}",
      email: "${email || ''}",
      contact: "${contact || ''}"
    },
    theme: { color: "#eab308" },
    handler: function (response) {
      window.ReactNativeWebView.postMessage(JSON.stringify({
        status: "success",
        razorpay_payment_id: response.razorpay_payment_id,
        razorpay_order_id: response.razorpay_order_id,
        razorpay_signature: response.razorpay_signature
      }));
    },
    modal: {
      ondismiss: function () {
        window.ReactNativeWebView.postMessage(JSON.stringify({ status: "cancelled" }));
      }
    }
  };
  var rzp = new Razorpay(options);
  rzp.on('payment.failed', function (response) {
    window.ReactNativeWebView.postMessage(JSON.stringify({ status: "failed", error: response.error }));
  });
  rzp.open();
</script>
</body>
</html>
`;

export default function RazorpayCheckout({ visible, orderData, userInfo, onSuccess, onFailure, onCancel }) {
    if (!orderData) return null;

    const html = buildCheckoutHtml({
        keyId: orderData.key_id,
        amount: orderData.amount,
        orderId: orderData.order_id,
        name: userInfo?.name,
        email: userInfo?.email,
        contact: userInfo?.mobile,
    });

    const handleMessage = (event) => {
        try {
            const data = JSON.parse(event.nativeEvent.data);
            if (data.status === "success") {
                onSuccess(data);
            } else if (data.status === "cancelled") {
                onCancel();
            } else {
                onFailure(data);
            }
        } catch (error) {
            onFailure({ error: "Failed to parse payment response" });
        }
    };

    return (
        <Modal visible={visible} animationType="slide" onRequestClose={onCancel}>
            <View style={styles.header}>
                <TouchableOpacity onPress={onCancel} style={styles.closeBtn}>
                    <Ionicons name="close" size={26} color="#111827" />
                </TouchableOpacity>
                <Text style={styles.headerText}>Secure Payment</Text>
                <View style={{ width: 26 }} />
            </View>
            <WebView
                source={{ html }}
                onMessage={handleMessage}
                startInLoadingState
                renderLoading={() => (
                    <View style={styles.loading}>
                        <ActivityIndicator size="large" color="#eab308" />
                    </View>
                )}
            />
        </Modal>
    );
}

const styles = StyleSheet.create({
    header: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: 16,
        paddingVertical: 14,
        paddingTop: 50,
        borderBottomWidth: 1,
        borderBottomColor: "#F0F0F5",
        backgroundColor: "#fff",
    },
    closeBtn: {
        padding: 4,
    },
    headerText: {
        fontSize: 16,
        fontWeight: "700",
        color: "#111827",
    },
    loading: {
        ...StyleSheet.absoluteFillObject,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "#fff",
    },
});