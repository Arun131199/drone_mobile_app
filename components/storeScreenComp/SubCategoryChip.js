import React from "react";
import {
  FlatList,
  TouchableOpacity,
  Text,
  StyleSheet,
} from "react-native";

export default function SubCategoryChip({
  data,
  selected,
  onSelect,
}) {
  return (
    <FlatList
      horizontal
      data={data}
      keyExtractor={(item) => item}
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.container}
      renderItem={({ item }) => (
        <TouchableOpacity 
          style={[
            styles.chip,
            selected === item && styles.active,
          ]}
          onPress={() => onSelect(item)}
        >
          <Text
            style={[
              styles.text,
              selected === item && styles.activeText,
            ]}
          >
            {item}
          </Text>
        </TouchableOpacity>
      )}
    />
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 15,
    paddingBottom: 10,
  },

  chip: {
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: "#F3F4F6",
    marginRight: 10,
  },

  active: {
    backgroundColor: "#4F46E5",
  },

  text: {
    color: "#374151",
    fontWeight: "500",
  },

  activeText: {
    color: "#fff",
  },
});