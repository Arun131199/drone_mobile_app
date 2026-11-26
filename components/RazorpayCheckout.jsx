import {
  Modal,
  View,
  ActivityIndicator,
  StyleSheet,
  TouchableOpacity,
  Text,
} from "react-native";
import { WebView } from "react-native-webview";
import { Ionicons } from "@expo/vector-icons";

const buildCheckoutHtml = ({
  keyId,
  amount,
  orderId,
  currency,
  name,
  email,
  contact,
  description,
}) => {
  const jsKeyId = JSON.stringify(keyId || "");
  const jsAmount = JSON.stringify(String(amount || ""));
  const jsOrderId = JSON.stringify(orderId || "");
  const jsCurrency = JSON.stringify(currency || "INR");
  const jsName = JSON.stringify(name || "");
  const jsEmail = JSON.stringify(email || "");
  const jsContact = JSON.stringify(contact || "");
  const jsDescription = JSON.stringify(description || "Vayuratha Payment");

  return `
<!DOCTYPE html>
<html>

<head>
  <meta
    name="viewport"
    content="width=device-width, initial-scale=1.0"
  />

  <script src="https://checkout.razorpay.com/v1/checkout.js"></script>
</head>

<body style="margin:0;padding:0;background:#ffffff;">

<script>

  function send(payload) {
    window.ReactNativeWebView.postMessage(JSON.stringify(payload));
  }

  var options = {
    key: ${jsKeyId},

    amount: ${jsAmount},

    currency: ${jsCurrency},

    name: "Vayuratha Private Limited",

    description: ${jsDescription},

    order_id: ${jsOrderId},

    prefill: {
      name: ${jsName},
      email: ${jsEmail},
      contact: ${jsContact}
    },

    theme: {
      color: "#eab308"
    },

    // Show every payment method together (UPI, Cards, Netbanking, Wallet)
    // instead of Razorpay's single "recommended app + More Options" screen.
    config: {
      display: {
        blocks: {
          allMethods: {
            name: "Pay using",
            instruments: [
              { method: "upi" },
              { method: "card" },
              { method: "emi" },
              { method: "netbanking" },
              { method: "wallet" },
            ]
          }
        },
        sequence: ["block.allMethods"],
        preferences: {
          show_default_blocks: false
        }
      }
    },

    handler: function (response) {
      send({
        status: "success",
        razorpay_payment_id: response.razorpay_payment_id,
        razorpay_order_id: response.razorpay_order_id,
        razorpay_signature: response.razorpay_signature
      });
    },

    modal: {
      ondismiss: function () {
        send({ status: "cancelled" });
      }
    }
  };

  try {
    var rzp = new Razorpay(options);

    rzp.on("payment.failed", function (response) {
      var err = response && response.error ? response.error : {};
      send({
        status: "failed",
        error: {
          code: err.code || "",
          description: err.description || "",
          source: err.source || "",
          step: err.step || "",
          reason: err.reason || ""
        }
      });
    });

    rzp.open();
  } catch (error) {
    send({
      status: "failed",
      error: {
        code: "INITIALIZATION_ERROR",
        description: error && error.message ? error.message : "Unable to initialize Razorpay"
      }
    });
  }

</script>

</body>
</html>
`;
};


export default function RazorpayCheckout({
  visible,
  orderData,
  userInfo,
  onSuccess,
  onFailure,
  onCancel,
}) {

  if (!orderData) {
    return null;
  }

  const html = buildCheckoutHtml({
    keyId: orderData.keyId,
    amount: orderData.amount,
    orderId: orderData.orderId,
    currency: orderData.currency || "INR",
    name: userInfo?.name,
    email: userInfo?.email,
    contact: userInfo?.mobile,
    description: orderData.description,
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
      onFailure({
        status: "failed",
        error: {
          code: "PARSE_ERROR",
          description: "Failed to parse Razorpay response",
        },
      });
    }
  };


  return (
    <Modal
      visible={visible}
      animationType="slide"
      onRequestClose={onCancel}
    >

      <View style={styles.header}>

        <TouchableOpacity
          onPress={onCancel}
          style={styles.closeBtn}
        >
          <Ionicons
            name="close"
            size={26}
            color="#111827"
          />
        </TouchableOpacity>

        <Text style={styles.headerText}>
          Secure Payment
        </Text>

        <View style={{ width: 26 }} />

      </View>


      <WebView
        source={{ html }}
        onMessage={handleMessage}
        startInLoadingState
        javaScriptEnabled={true}
        domStorageEnabled={true}
        originWhitelist={["*"]}

        renderLoading={() => (
          <View style={styles.loading}>

            <ActivityIndicator
              size="large"
              color="#eab308"
            />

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