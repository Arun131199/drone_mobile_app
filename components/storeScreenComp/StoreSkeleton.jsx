import { StyleSheet, View } from "react-native";
import SkeletonBlock, { useShimmer } from "../Skeleton";

/** Loading shapes for the product grid: same layout as StoreCard. */
export function ProductGridSkeleton() {
  const shimmer = useShimmer();

  return (
    <View style={styles.grid} accessible accessibilityLabel="Loading products">
      {[0, 1, 2].map((row) => (
        <View key={row} style={styles.row}>
          {[0, 1].map((col) => (
            <View key={col} style={styles.card}>
              <SkeletonBlock shimmer={shimmer} style={styles.photo} />
              <SkeletonBlock shimmer={shimmer} style={[styles.line, styles.price]} />
              <SkeletonBlock shimmer={shimmer} style={styles.line} />
              <SkeletonBlock shimmer={shimmer} style={[styles.line, styles.short]} />
            </View>
          ))}
        </View>
      ))}
    </View>
  );
}

/** Loading shapes for the category sidebar. */
export function CategorySkeleton() {
  const shimmer = useShimmer();

  return (
    <View style={styles.categories} accessible accessibilityLabel="Loading categories">
      {[0, 1, 2, 3, 4].map((i) => (
        <View key={i} style={styles.category}>
          <SkeletonBlock shimmer={shimmer} style={styles.icon} />
          <SkeletonBlock shimmer={shimmer} style={styles.label} />
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flex: 1, overflow: "hidden", paddingTop: 12, paddingHorizontal: 10, gap: 18 },
  row: { flexDirection: "row", gap: 10 },
  card: { flex: 1 },
  photo: { width: "100%", aspectRatio: 0.95, borderRadius: 16, marginBottom: 12 },
  line: { height: 11, marginTop: 7 },
  price: { width: "55%", height: 15, marginTop: 0 },
  short: { width: "70%" },
  categories: { paddingHorizontal: 6 },
  category: { alignItems: "center", paddingVertical: 10, marginBottom: 4 },
  icon: { width: 36, height: 36, borderRadius: 11 },
  label: { width: 44, height: 10, marginTop: 10, marginBottom: 14 },
});
