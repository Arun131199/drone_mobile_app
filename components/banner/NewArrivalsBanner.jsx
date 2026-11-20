import {
    View,
    Text,
    StyleSheet,
    Image,
    TouchableOpacity,
    Dimensions,
    FlatList,
    Animated,
    Platform
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRef, useState, useEffect } from "react";
import { LinearGradient } from 'expo-linear-gradient';

const { width, height } = Dimensions.get('window');

export default function NewArrivalsBanner({
    data = [],
    onProductPress,
    autoPlay = true,
    autoPlayInterval = 3000,
    showDots = true,
    showArrow = true,
}) {
    const [currentIndex, setCurrentIndex] = useState(0);
    const flatListRef = useRef(null);
    const scrollX = useRef(new Animated.Value(0)).current;
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const slideAnim = useRef(new Animated.Value(30)).current;

    // Auto-play effect
    useEffect(() => {
        let timer;
        if (autoPlay && data.length > 0) {
            timer = setInterval(() => {
                const nextIndex = (currentIndex + 1) % data.length;
                setCurrentIndex(nextIndex);
                flatListRef.current?.scrollToIndex({
                    index: nextIndex,
                    animated: true,
                });
            }, autoPlayInterval);
        }
        return () => clearInterval(timer);
    }, [currentIndex, data.length, autoPlay, autoPlayInterval]);

    // Entrance animation
    useEffect(() => {
        Animated.parallel([
            Animated.timing(fadeAnim, {
                toValue: 1,
                duration: 600,
                useNativeDriver: true,
            }),
            Animated.spring(slideAnim, {
                toValue: 0,
                tension: 50,
                friction: 8,
                useNativeDriver: true,
            }),
        ]).start();
    }, []);

    // Render each banner item
    const renderItem = ({ item, index }) => {
        // Get gradient colors based on category
        const getGradientColors = (category) => {
            const gradients = {
                'Agriculture Drone': ['#eab308', '#059669'],
                'Nano': ['#eab308', '#2563EB'],
                'SURVEILLANCE': ['#8B5CF6', '#eab308'],
                'FPV': ['#eab308', '#DC2626'],
                'Defence': ['#eab308', '#D97706'],
                'Cargo': ['#eab308', '#DB2777'],
                default: ['#eab308', '#eab308']
            };
            return gradients[category] || gradients.default;
        };

        const colors = getGradientColors(item.category);

        return (
            <TouchableOpacity
                style={styles.bannerItem}
                activeOpacity={0.9}
                onPress={() => onProductPress?.(item)}
            >
                <LinearGradient
                    colors={colors}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.bannerGradient}
                >
                    {/* Decorative Circles */}
                    <View style={styles.decorCircle1} />
                    <View style={styles.decorCircle2} />

                    <View style={styles.bannerContent}>
                        <View style={styles.bannerLeft}>
                            <View style={styles.newBadge}>
                                <Ionicons name="sparkles" size={16} color="#FFFFFF" />
                                <Text style={styles.newBadgeText}>NEW ARRIVAL</Text>
                            </View>

                            <Text style={styles.bannerTitle} numberOfLines={2}>
                                {item.productName}
                            </Text>

                            <Text style={styles.bannerCategory}>
                                {item.category}
                            </Text>

                            <View style={styles.bannerPriceContainer}>
                                <Text style={styles.bannerPriceLabel}>Starting from</Text>
                                <Text style={styles.bannerPrice}>{item.price}</Text>
                            </View>

                            <TouchableOpacity style={styles.shopNowButton}>
                                <Text style={styles.shopNowText}>Shop Now</Text>
                                <Ionicons name="arrow-forward" size={18} color="#FFFFFF" />
                            </TouchableOpacity>
                        </View>

                        <View style={styles.bannerRight}>
                            <View style={styles.imageContainer}>
                                <Image
                                    source={typeof item.primaryImage === "string" ? { uri: item.primaryImage } : item.primaryImage}
                                    style={styles.bannerImage}
                                    resizeMode="contain"
                                />
                                {/* Glow Effect */}
                                <LinearGradient
                                    colors={['rgba(255,255,255,0.3)', 'transparent']}
                                    style={styles.imageGlow}
                                />
                            </View>
                        </View>
                    </View>

                    {/* Rating Badge */}
                    {item.rating > 0 && (
                        <View style={styles.ratingBadge}>
                            <Ionicons name="star" size={14} color="#FBBF24" />
                            <Text style={styles.ratingText}>{item.rating}</Text>
                        </View>
                    )}
                </LinearGradient>
            </TouchableOpacity>
        );
    };

    // Dot indicators
    const renderDots = () => {
        if (!showDots || data.length <= 1) return null;

        return (
            <View style={styles.dotsContainer}>
                {data.map((_, index) => {
                    const isActive = index === currentIndex;
                    const width = isActive ? 28 : 8;
                    return (
                        <Animated.View
                            key={index}
                            style={[
                                styles.dot,
                                {
                                    width,
                                    backgroundColor: isActive ? '#FFFFFF' : 'rgba(255,255,255,0.4)',
                                },
                            ]}
                        />
                    );
                })}
            </View>
        );
    };

    // Scroll to next/prev
    const scrollToNext = () => {
        const nextIndex = (currentIndex + 1) % data.length;
        setCurrentIndex(nextIndex);
        flatListRef.current?.scrollToIndex({
            index: nextIndex,
            animated: true,
        });
    };

    const scrollToPrev = () => {
        const prevIndex = (currentIndex - 1 + data.length) % data.length;
        setCurrentIndex(prevIndex);
        flatListRef.current?.scrollToIndex({
            index: prevIndex,
            animated: true,
        });
    };

    if (!data || data.length === 0) {
        return (
            <View style={styles.emptyContainer}>
                <Text style={styles.emptyText}>No new arrivals</Text>
            </View>
        );
    }

    return (
        <Animated.View
            style={[
                styles.container,
                {
                    opacity: fadeAnim,
                    transform: [{ translateY: slideAnim }],
                }
            ]}
        >
            {/* Section Header */}
            <View style={styles.headerContainer}>
                <View style={styles.headerLeft}>
                    <View style={styles.headerBadge}>
                        <Ionicons name="sparkles" size={20} color="#eab308" />
                        <Text style={styles.headerBadgeText}>What's New</Text>
                    </View>
                    <Text style={styles.headerTitle}>New Arrivals</Text>
                    <Text style={styles.headerSubtitle}>Check out our latest products</Text>
                </View>
            </View>

            {/* Banner Carousel */}
            <View style={styles.bannerWrapper}>
                <FlatList
                    ref={flatListRef}
                    data={data}
                    renderItem={renderItem}
                    keyExtractor={(item) => item.id.toString()}
                    horizontal
                    pagingEnabled
                    showsHorizontalScrollIndicator={false}
                    onScroll={Animated.event(
                        [{ nativeEvent: { contentOffset: { x: scrollX } } }],
                        { useNativeDriver: false }
                    )}
                    onMomentumScrollEnd={(event) => {
                        const index = Math.round(event.nativeEvent.contentOffset.x / (width - 32));
                        setCurrentIndex(index);
                    }}
                    scrollEventThrottle={16}
                    contentContainerStyle={styles.bannerList}
                />
                {renderDots()}
            </View>
        </Animated.View>
    );
}

const styles = StyleSheet.create({
    container: {
        marginTop: 20,
        paddingHorizontal: 16,
    },

    headerContainer: {
        marginBottom: 16,
        paddingHorizontal: 4,
    },

    headerLeft: {
        flex: 1,
    },

    headerBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        marginBottom: 4,
    },

    headerBadgeText: {
        fontSize: 12,
        fontWeight: '600',
        color: '#eab308',
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },

    headerTitle: {
        fontSize: 24,
        fontWeight: '700',
        color: '#1F2937',
        marginBottom: 2,
    },

    headerSubtitle: {
        fontSize: 14,
        color: '#6B7280',
    },

    bannerWrapper: {
        position: 'relative',
        borderRadius: 20,
        overflow: 'hidden',
        shadowColor: '#000',
        shadowOpacity: 0.1,
        shadowRadius: 20,
        shadowOffset: {
            width: 0,
            height: 10,
        },
        elevation: 8,
    },

    bannerList: {
        paddingHorizontal: 0,
    },

    bannerItem: {
        width: width - 32,
        borderRadius: 20,
        overflow: 'hidden',
    },

    bannerGradient: {
        padding: 20,
        height: 220,
        position: 'relative',
        overflow: 'hidden',
    },

    decorCircle1: {
        position: 'absolute',
        top: -50,
        right: -30,
        width: 120,
        height: 120,
        borderRadius: 60,
        backgroundColor: 'rgba(255,255,255,0.1)',
    },

    decorCircle2: {
        position: 'absolute',
        bottom: -40,
        right: 40,
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: 'rgba(255,255,255,0.08)',
    },

    bannerContent: {
        flex: 1,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },

    bannerLeft: {
        flex: 1,
        marginRight: 12,
    },

    newBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        backgroundColor: 'rgba(255,255,255,0.2)',
        paddingHorizontal: 12,
        paddingVertical: 4,
        borderRadius: 20,
        alignSelf: 'flex-start',
        marginBottom: 8,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.1)',
    },

    newBadgeText: {
        color: '#FFFFFF',
        fontSize: 10,
        fontWeight: '700',
        letterSpacing: 0.5,
    },

    bannerTitle: {
        fontSize: 20,
        fontWeight: '700',
        color: '#FFFFFF',
        marginBottom: 4,
        lineHeight: 26,
    },

    bannerCategory: {
        fontSize: 12,
        color: 'rgba(255,255,255,0.8)',
        fontWeight: '500',
        marginBottom: 4,
    },

    bannerDescription: {
        fontSize: 13,
        color: 'rgba(255,255,255,0.9)',
        lineHeight: 18,
        marginBottom: 8,
        opacity: 0.9,
    },

    bannerPriceContainer: {
        flexDirection: 'row',
        alignItems: 'baseline',
        gap: 6,
        marginBottom: 10,
    },

    bannerPriceLabel: {
        fontSize: 11,
        color: 'rgba(255,255,255,0.7)',
        fontWeight: '500',
    },

    bannerPrice: {
        fontSize: 14,
        fontWeight: '800',
        color: '#FFFFFF',
    },

    shopNowButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        backgroundColor: 'rgba(255,255,255,0.2)',
        paddingHorizontal: 18,
        paddingVertical: 8,
        borderRadius: 25,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.15)',
        alignSelf: 'flex-start',
    },

    shopNowText: {
        color: '#FFFFFF',
        fontSize: 14,
        fontWeight: '600',
    },

    bannerRight: {
        width: 120,
        height: 160,
        justifyContent: 'center',
        alignItems: 'center',
    },

    imageContainer: {
        width: 120,
        height: 150,
        justifyContent: 'center',
        alignItems: 'center',
        position: 'relative',
    },

    bannerImage: {
        width: '100%',
        height: '100%',
    },

    imageGlow: {
        position: 'absolute',
        top: -20,
        right: -20,
        width: 80,
        height: 80,
        borderRadius: 40,
    },

    ratingBadge: {
        position: 'absolute',
        top: 16,
        right: 16,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        backgroundColor: 'rgba(0,0,0,0.3)',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.1)',
    },

    ratingText: {
        color: '#FFFFFF',
        fontSize: 12,
        fontWeight: '600',
    },

    dotsContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        position: 'absolute',
        bottom: 12,
        left: 0,
        right: 0,
        gap: 6,
    },

    dot: {
        height: 6,
        borderRadius: 3,
        backgroundColor: 'rgba(255,255,255,0.4)',
        marginHorizontal: 2,
    },

    arrowButton: {
        position: 'absolute',
        top: '50%',
        transform: [{ translateY: -20 }],
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: 'rgba(0,0,0,0.3)',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.1)',
        zIndex: 10,
    },

    arrowLeft: {
        left: 8,
    },

    arrowRight: {
        right: 8,
    },

    emptyContainer: {
        padding: 40,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#F9FAFB',
        borderRadius: 20,
        marginHorizontal: 16,
    },

    emptyText: {
        fontSize: 16,
        color: '#9CA3AF',
        fontWeight: '500',
    },
});