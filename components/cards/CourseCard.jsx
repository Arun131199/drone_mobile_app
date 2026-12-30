import { View, Text, TouchableOpacity, StyleSheet, Image, Dimensions } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../../contexts/ThemeContext";

const { width } = Dimensions.get('window');

export default function CourseCard({
    item,
    courseName,
    cardImage,
    primaryTitle,
    price,
    rating = 4.5,
    students = 0,
    duration = "4 weeks",
    isFeatured = false,
    isWishlisted = false,
    isHorizontal = false,
    onWishList,
    onPress,
}) {
    const { isDark, colors } = useTheme();

    return (
        <TouchableOpacity
            style={[
                styles.card,
                { backgroundColor: colors.card, borderColor: colors.border },
                isHorizontal && styles.horizontalCard,
                isFeatured && styles.featuredCard,
            ]}
            onPress={onPress}
            activeOpacity={0.9}
        >
            <View style={styles.imageContainer}>
                <Image
                    source={typeof cardImage === "string" ? { uri: cardImage } : cardImage}
                    style={styles.image}
                    resizeMode="cover"
                />

                {isFeatured && (
                    <View style={styles.featuredBadge}>
                        <Ionicons name="star" size={12} color="#fff" />
                        <Text style={styles.featuredBadgeText}>Featured</Text>
                    </View>
                )}

                {!!item?.combo && (
                    <View style={styles.comboBadge}>
                        <Ionicons name="layers" size={12} color="#FFFFFF" />
                        <Text style={styles.tagText}>2 in 1 Combo</Text>
                    </View>
                )}

                {!!item?.tag && (
                    <View style={styles.tag}>
                        <Ionicons name="shield-checkmark" size={12} color="#FFFFFF" />
                        <Text style={styles.tagText} numberOfLines={1}>{item.tag}</Text>
                    </View>
                )}

                <TouchableOpacity
                    style={[styles.wishlistButton, { backgroundColor: isDark ? 'rgba(30,41,59,0.9)' : 'rgba(255,255,255,0.9)' }]}
                    onPress={(e) => {
                        e.stopPropagation?.();
                        onWishList?.(item);
                    }}
                >
                    <Ionicons
                        name={isWishlisted ? "heart" : "heart-outline"}
                        size={18}
                        color={isWishlisted ? "#EF4444" : (isDark ? "#94A3B8" : "#666")}
                    />
                </TouchableOpacity>
            </View>

            <View style={styles.content}>
                {primaryTitle ? (
                    <Text style={styles.categoryLabel} numberOfLines={1}>{primaryTitle}</Text>
                ) : null}

                <Text style={[styles.title, { color: colors.text }]} numberOfLines={2}>
                    {courseName}
                </Text>

                <View style={styles.metaRow}>
                    <View style={styles.metaItem}>
                        <Ionicons name="star" size={13} color="#FBBF24" />
                        <Text style={[styles.metaText, { color: colors.textSecondary }]}>{rating}</Text>
                    </View>
                    <View style={styles.metaItem}>
                        <Ionicons name="time-outline" size={13} color={colors.textSecondary} />
                        <Text style={[styles.metaText, { color: colors.textSecondary }]} numberOfLines={1}>{duration}</Text>
                    </View>
                </View>

                <View style={styles.footer}>
                    <View style={{ flexShrink: 1 }}>
                        {Number(item?.combo?.separately) > Number(item?.price) && (
                            <Text style={[styles.was, { color: colors.textSecondary }]}>₹ {item.combo.separately}</Text>
                        )}
                        <Text style={styles.price}>₹ {price}</Text>
                    </View>
                    <View style={[styles.arrowButton, { backgroundColor: isDark ? 'rgba(234,179,8,0.15)' : '#EEF2FF' }]}>
                        <Ionicons name="arrow-forward" size={16} color="#eab308" />
                    </View>
                </View>
            </View>
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    card: {
        width: '100%',
        borderRadius: 16,
        backgroundColor: '#FFFFFF',
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: '#F1F5F9',
    },

    horizontalCard: {
        width: 200,
        marginRight: 14,
    },

    featuredCard: {
        borderWidth: 2,
        borderColor: '#eab308',
    },

    imageContainer: {
        width: '100%',
        aspectRatio: 3 / 2, // course photos are uploaded as 1200 x 800
        position: 'relative',
        backgroundColor: '#F1F5F9',
    },

    image: {
        width: '100%',
        height: '100%',
    },

    featuredBadge: {
        position: 'absolute',
        top: 8,
        left: 8,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        backgroundColor: '#eab308',
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 10,
    },

    featuredBadgeText: {
        color: '#fff',
        fontSize: 10,
        fontWeight: '700',
    },

    tag: {
        position: 'absolute',
        left: 8,
        bottom: 8,
        maxWidth: '90%',
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        backgroundColor: '#15803D',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 10,
    },

    comboBadge: {
        position: 'absolute',
        left: 8,
        top: 8,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        backgroundColor: '#4F46E5',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 10,
    },

    was: { fontSize: 12, textDecorationLine: 'line-through' },

    tagText: { color: '#FFFFFF', fontSize: 11, fontWeight: '700', flexShrink: 1 },

    wishlistButton: {
        position: 'absolute',
        top: 8,
        right: 8,
        width: 30,
        height: 30,
        borderRadius: 15,
        justifyContent: 'center',
        alignItems: 'center',
    },

    content: {
        padding: 12,
    },

    categoryLabel: {
        fontSize: 10,
        fontWeight: '700',
        color: '#eab308',
        textTransform: 'uppercase',
        letterSpacing: 0.3,
        marginBottom: 4,
    },

    title: {
        fontSize: 14,
        fontWeight: '700',
        color: '#1F2937',
        lineHeight: 18,
        minHeight: 36,
    },

    metaRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        marginTop: 8,
    },

    metaItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 3,
        flexShrink: 1,
    },

    metaText: {
        fontSize: 11,
        color: '#6B7280',
        fontWeight: '500',
    },

    footer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 10,
        paddingTop: 10,
        borderTopWidth: 1,
        borderTopColor: '#F1F5F9',
    },

    price: {
        fontSize: 16,
        fontWeight: '800',
        color: '#eab308',
    },

    arrowButton: {
        width: 30,
        height: 30,
        borderRadius: 15,
        backgroundColor: '#EEF2FF',
        justifyContent: 'center',
        alignItems: 'center',
    },
});