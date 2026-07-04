import { ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function PaymentMethod() {
    return (
        <SafeAreaView>
            <ScrollView>
                <View>
                    <Text>Payment methods page</Text>
                </View>
            </ScrollView>
        </SafeAreaView>
    )
}