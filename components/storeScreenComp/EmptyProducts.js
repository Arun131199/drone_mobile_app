import { View, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";

export default function EmptyProducts() {
  return (
    <View style={styles.container}>
      <Ionicons
        name="cube-outline"
        size={70}
        color="#D1D5DB"
      />

      <Text style={styles.title}>
        No Products Found
      </Text>

      <Text style={styles.subtitle}>
        Try another category or search.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex:1,
    justifyContent:"center",
    alignItems:"center",
    padding:30
  },

  title:{
    marginTop:15,
    fontSize:18,
    fontWeight:"700"
  },

  subtitle:{
    marginTop:6,
    color:"#6B7280",
    textAlign:"center"
  }
});