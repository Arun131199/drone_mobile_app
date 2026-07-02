import { StyleSheet, Text, View } from "react-native";

export default function CategoryHeader({
  category,
  totalProducts,
}) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>
        {category?.name}
      </Text>

      <Text style={styles.subtitle}>
        {totalProducts} Products
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 15,
    paddingTop: 15,
    paddingBottom: 10,
  },

  title: {
    fontSize: 22,
    fontWeight: "700",
    color: "#111827",
  },

  subtitle: {
    marginTop: 5,
    color: "#6B7280",
    fontSize: 14,
  },
});