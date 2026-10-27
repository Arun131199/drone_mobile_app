import React from "react";
import { 
  FlatList, 
  TouchableOpacity, 
  Text, 
  StyleSheet, 
  View 
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

import { categories } from "../../utils/data/categories.js";

import { useTheme } from "../../contexts/ThemeContext";

export default function CategorySidebar({
  selectedCategory,
  onSelectCategory,
  
}) {
      const { isDark, colors } = useTheme();
  return (
     <View style={[styles.container, { backgroundColor: colors.card, borderRightColor: colors.border }]}>
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <Text style={[styles.headerTitle, { color: colors.textSecondary,backgroundColor:colors.background }]}>CATEGORIES</Text>
      </View>
      
      <FlatList
        data={categories}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => {
          const isActive = selectedCategory === item.id;
          const iconName = item.icon;
          
          return (
            <TouchableOpacity
              style={[
                styles.item,
                isActive && styles.active,
              ]}
              onPress={() => onSelectCategory(item.id)}
              activeOpacity={0.7}
            >
              <View style={styles.itemContent}>
                <View style={[
                  styles.iconContainer,
                  { backgroundColor: isDark ? 'rgba(255,255,255,0.06)' : '#F3F4F6' },
                  isActive && styles.activeIconContainer
                ]}>
                  <Ionicons 
                    name={iconName} 
                    size={18} 
                    color={isActive ? '#eab308' : colors.textSecondary} 
                  />
                </View>
                <Text
                  style={[
                    styles.text,
                    { color: colors.textSecondary },
                    isActive && styles.activeText,
                  ]}
                  numberOfLines={2}
                >
                  {item.name}
                </Text>
              </View>
              {isActive && <View style={styles.activeIndicator} />}
            </TouchableOpacity>
          );
        }}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '30%',
    backgroundColor: '#FFFFFF',
    borderRightWidth: 1,
    borderRightColor: '#F0F0F5',
  },
  header: {
    paddingVertical: 12,
    paddingHorizontal: 10,
    backgroundColor: '#F8F9FE',
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F5',
  },
  headerTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: '#6B7280',
    letterSpacing: 0.5,
  },
  listContent: {
    paddingVertical: 4,
  },
  item: {
    paddingVertical: 12,
    paddingHorizontal: 10,
    marginVertical: 1,
    borderRadius: 6,
    marginHorizontal: 4,
    position: 'relative',
  },
  itemContent: {
    flexDirection: 'column',
    alignItems: 'center',
    gap: 8,
  },
  iconContainer: {
    width: 28,
    height: 28,
    borderRadius: 6,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  activeIconContainer: {
    backgroundColor: '#EEF2FF',
  },
  active: {
    backgroundColor: '#EEF2FF',
    borderRadius: 6,
  },
  text: {
    fontSize: 12,
    color: '#6B7280',
    fontWeight: '500',
    flex: 1,
    textAlign:"center"
  },
  activeText: {
    color: '#eab308',
    fontWeight: '600',
  },
  activeIndicator: {
    position: 'absolute',
    right: 4,
    top: '50%',
    marginTop: -4,
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#eab308',
  },
});