import { Image, ScrollView, StyleSheet, Text, TouchableOpacity, View, FlatList, Dimensions, StatusBar, Animated, TextInput, ActivityIndicator, Alert } from "react-native";
import { SafeAreaView, useSafeAreaInsets, } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import { useState, useRef, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { addToCart } from "../../redux/cartActions";
import { getProductReviews, addProductReview } from "../../service/productApi";
import * as ImagePicker from "expo-image-picker";
import { useTheme } from "../../contexts/ThemeContext";
import TrackedTouchable from "../../components/TrackedTouchable";
import { Analytics } from "../../service/analytics";
const { width, height } = Dimensions.get("window");


export default function ProductDetailsScreen({ route }) {
    const { product } = route.params;
    const { isDark, colors } = useTheme();
    const insets = useSafeAreaInsets();
    const [activeImage, setActiveImage] = useState(0);
    const [quantity, setQuantity] = useState(1);
    const [isFavorite, setIsFavorite] = useState(false);
    const [selectedVariant, setSelectedVariant] = useState(null);
    const [isDescriptionExpanded, setIsDescriptionExpanded] = useState(false);
    const [productReviews, setProductReviews] = useState([]);
    const [reviewsLoading, setReviewsLoading] = useState(true);
    const [myReviewImage, setMyReviewImage] = useState(null);
    const [myRating, setMyRating] = useState(0);
    const [myReviewText, setMyReviewText] = useState("");
    const [submittingReview, setSubmittingReview] = useState(false);

    const navigation = useNavigation();
    const dispatch = useDispatch();
    const scrollY = useRef(new Animated.Value(0)).current;
    const fadeAnim = useRef(new Animated.Value(0)).current;

    const currentUser = useSelector((state) => state.auth.user);
    const isLoggedIn = useSelector((state) => state.auth.isLoggedIn);

    const productIdText = String(product.id);

    const getTrackItem = (qty) => ({
        item_id: productIdText,
        item_name: product.productName || product.name || "",
        price: Number(product.price) || 0,
        quantity: qty,
    });

    useEffect(() => {
        Animated.timing(fadeAnim, {
            toValue: 1,
            duration: 500,
            useNativeDriver: true,
        }).start();
    }, []);

    useEffect(() => {
        Analytics.logViewItem({
            id: product.id,
            name: product.productName || product.name || "",
            category: product.category ? String(product.category) : "uncategorized",
            price: Number(product.price) || 0,
        });
    }, [product.id]);

    const loadReviews = () => {
        setReviewsLoading(true);
        getProductReviews(product.id)
            .then((data) => setProductReviews(data))
            .catch((err) => Alert.alert("Failed to load reviews", err))
            .finally(() => setReviewsLoading(false));

    };

    useEffect(() => {
        loadReviews();
    }, [product.id]);

    const totalPrice = quantity * product.price;

    const formatPrice = (price) => {
        return `₹${Number(price).toFixed(2)}`;
    };

    const calculateDiscount = (price, originalPrice) => {
        if (!originalPrice || originalPrice <= price) return 0;
        return Math.round(((originalPrice - price) / originalPrice) * 100);
    };

    const discount = calculateDiscount(product.price, product.originalPrice);

    const renderRatingStars = (rating, size = 16) => {
        const fullStars = Math.floor(rating);
        const hasHalfStar = rating % 1 >= 0.5;
        const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);

        return (
            <View style={styles.ratingStars}>
                {[...Array(fullStars)].map((_, i) => (
                    <Ionicons key={`full-${i}`} name="star" size={size} color="#F59E0B" />
                ))}
                {hasHalfStar && (
                    <Ionicons name="star-half" size={size} color="#F59E0B" />
                )}
                {[...Array(emptyStars)].map((_, i) => (
                    <Ionicons key={`empty-${i}`} name="star-outline" size={size} color="#D1D5DB" />
                ))}
                <Text style={styles.ratingText}>{rating.toFixed(1)}</Text>
            </View>
        );
    };

    const renderFeatureItem = ({ item }) => (
        <View style={[styles.featureCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Image
                source={{ uri: item.image }}
                style={styles.featureImage}
                resizeMode="cover"
            />
            <View style={styles.featureContent}>
                <Text style={[styles.featureTitle, { color: colors.text }]}>{item.title}</Text>
                <Text style={[styles.featureDescription, { color: colors.textSecondary }]}>{item.description}</Text>
            </View>
        </View>
    );
    const renderReviewItem = ({ item }) => (
        <View style={styles.reviewCard}>
            <View style={styles.reviewHeader}>
                <View style={styles.reviewUser}>
                    {item.userProfileImage ? (
                        <Image source={{ uri: item.userProfileImage }} style={styles.avatarImage} />
                    ) : (
                        <View style={styles.avatar}>
                            <Text style={styles.avatarText}>
                                {item.userName?.charAt(0).toUpperCase()}
                            </Text>
                        </View>
                    )}
                    <View>
                        <Text style={styles.reviewUserName}>{item.userName}</Text>
                        <View style={styles.reviewRating}>
                            {renderRatingStars(item.rating, 12)}
                        </View>
                    </View>
                </View>
                <Text style={styles.reviewDate}>
                    {item.createdAt ? new Date(item.createdAt).toLocaleDateString() : ''}
                </Text>
            </View>
            <Text style={styles.reviewComment}>{item.review}</Text>
            {item.imageUrl && (
                <Image source={{ uri: item.imageUrl }} style={styles.reviewCardImage} />
            )}
        </View>
    );

    const renderImageItem = ({ item }) => (
        <Image
            source={{ uri: item }}
            style={styles.productImage}
            resizeMode="contain"
        />
    );

    const handleAddToCart = () => {
        dispatch(addToCart({
            id: product.id,
            name: product.name,
            price: Number(product.price),
            images: product.images || [],
            quantity,
        }));
        Analytics.logAddToCart(getTrackItem(quantity));
    };

    const handleBuyNow = () => {
        if (!isLoggedIn) {
            navigation.navigate("Login")
        } else {
            dispatch(addToCart({
                id: product.id,
                name: product.productName,
                price: product.price,
                images: product.images,
                quantity: quantity,
            }));
            navigation.navigate("BuyScreen", { product: product, quantity: quantity })
        }
    };
    const toggleFavorite = () => {
        setIsFavorite(!isFavorite);
    };

    const incrementQuantity = () => {
        if (quantity < 10) setQuantity(quantity + 1);
    };

    const decrementQuantity = () => {
        if (quantity > 1) setQuantity(quantity - 1);
    };

    const pickReviewImage = async () => {
        const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!permission.granted) {
            Alert.alert("Permission Denied", "Please allow access to your photo library");
            return;
        }

        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ["images"],
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.7,
        });

        if (!result.canceled) {
            setMyReviewImage(result.assets[0].uri);
        }
    };

    const handleSubmitReview = async () => {
        if (!isLoggedIn) {
            Alert.alert("Login Required", "Please login to write a review", [
                { text: "Cancel", style: "cancel" },
                { text: "Login", onPress: () => navigation.navigate("Login") }
            ]);
            return;
        }

        if (myRating === 0) {
            Alert.alert("Error", "Please select a rating");
            return;
        }

        setSubmittingReview(true);
        try {
            const res = await addProductReview(
                product.id,
                {
                    userId: currentUser.id,
                    userName: currentUser.name,
                    userEmail: currentUser.email,
                    rating: myRating,
                    review: myReviewText,
                },
                myReviewImage
            );

            if (res?.success) {
                Analytics.logEvent("review_submitted", {
                    product_id: productIdText,
                    rating: myRating,
                });
                setMyRating(0);
                setMyReviewText("");
                setMyReviewImage(null);
                loadReviews();
                Alert.alert("Success", "Review submitted successfully!");
            } else {
                Alert.alert("Error", res?.message || "Failed to submit review");
            }
        } catch (error) {
            Alert.alert("Error", error?.response?.data?.message || "Failed to submit review. Please try again.");
        } finally {
            setSubmittingReview(false);
        }
    };

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
            <StatusBar barStyle={isDark ? "light-content" : "dark-content"} backgroundColor={colors.background} />
            <View style={[styles.headerWrapper, { backgroundColor: colors.background }]}>
                <View style={[styles.header, { backgroundColor: colors.background, borderBottomColor: colors.border }]}>
                    <TrackedTouchable
                        trackName="product_back_tap"
                        trackParams={{ product_id: productIdText }}
                        onPress={() => navigation.goBack()}
                        style={[styles.headerButton, { backgroundColor: colors.card }]}
                        activeOpacity={0.7}
                    >
                        <Ionicons name="chevron-back" size={24} color={colors.text} />
                    </TrackedTouchable>
                    <Text style={[styles.headerTitle, { color: colors.text }]} numberOfLines={1}>
                        {product.name}
                    </Text>
                    <TrackedTouchable
                        trackName="wishlist_toggle_tap"
                        trackParams={{ product_id: productIdText, action: isFavorite ? "remove" : "add" }}
                        onPress={toggleFavorite}
                        style={[styles.headerButton, { backgroundColor: colors.card }]}
                        activeOpacity={0.7}
                    >
                        <Ionicons
                            name={isFavorite ? 'heart' : 'heart-outline'}
                            size={24}
                            color={isFavorite ? '#EF4444' : colors.text}
                        />
                    </TrackedTouchable>
                </View>
            </View>
            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.scrollContent}
                onScroll={Animated.event(
                    [{ nativeEvent: { contentOffset: { y: scrollY } } }],
                    { useNativeDriver: false }
                )}
                scrollEventThrottle={16}
            >
                {/* Image Carousel */}
                <View style={[styles.imageCarousel, { backgroundColor: colors.card }]}>
                    <FlatList
                        data={product.images}
                        horizontal
                        pagingEnabled
                        showsHorizontalScrollIndicator={false}
                        keyExtractor={(item, index) => index.toString()}
                        onMomentumScrollEnd={(event) => {
                            const index = Math.round(
                                event.nativeEvent.contentOffset.x / width
                            );
                            setActiveImage(index);
                        }}
                        renderItem={renderImageItem}
                    />

                    {product.images.length > 1 && (
                        <View style={styles.dotContainer}>
                            {product.images.map((_, index) => (
                                <View
                                    key={index}
                                    style={[
                                        styles.dot,
                                        activeImage === index && styles.activeDot,
                                    ]}
                                />
                            ))}
                        </View>
                    )}

                    {discount > 0 && (
                        <View style={styles.discountBadge}>
                            <Text style={styles.discountText}>{discount}% OFF</Text>
                        </View>
                    )}
                </View>
                {/* Product Info */}
                <Animated.View style={[styles.productInfo, { backgroundColor: colors.background }, { opacity: fadeAnim }]}>
                    <Text style={[styles.productName, { color: colors.text }]}>{product.productName}</Text>

                    {product.rating > 0 && (
                        <TouchableOpacity style={styles.ratingSection}>
                            <View style={styles.ratingContainer}>
                                {renderRatingStars(product.rating)}
                            </View>
                            <Text style={[styles.ratingCount, { color: colors.textSecondary }]}>
                                {productReviews.length} ratings
                            </Text>
                        </TouchableOpacity>
                    )}

                    <View style={styles.priceSection}>
                        <View style={styles.priceRow}>
                            <Text style={[styles.price, { color: colors.text }]}>{formatPrice(product.price)}</Text>
                            {product.originalPrice && product.originalPrice > product.price && (
                                <>
                                    <Text style={[styles.originalPrice, { color: colors.textSecondary }]}>
                                        {formatPrice(product.originalPrice)}
                                    </Text>
                                    <Text style={styles.discountPercentage}>
                                        {discount}% off
                                    </Text>
                                </>
                            )}
                        </View>
                    </View>

                    <Text style={[styles.taxInfo, { color: colors.textSecondary }]}>Inclusive of all taxes</Text>

                    <View style={styles.stockStatus}>
                        <View style={styles.stockDot} />
                        <Text style={[styles.stockText, { color: colors.textSecondary }]}>
                            {product.inStock ? 'In Stock' : 'Out of Stock'}
                        </Text>
                    </View>

                    <View style={styles.descriptionSection}>
                        <Text style={[styles.sectionTitle, { color: colors.text }]}>Description</Text>
                        <Text
                            style={[styles.description, { color: colors.textSecondary }]}
                            numberOfLines={isDescriptionExpanded ? undefined : 3}
                        >
                            {product.description}
                        </Text>
                        {product.description && product.description.length > 150 && (
                            <TrackedTouchable
                                trackName="description_read_more_tap"
                                trackParams={{ product_id: productIdText, action: isDescriptionExpanded ? "collapse" : "expand" }}
                                onPress={() => setIsDescriptionExpanded(!isDescriptionExpanded)}
                                style={styles.readMoreButton}
                            >
                                <Text style={styles.readMoreText}>
                                    {isDescriptionExpanded ? 'Read Less' : 'Read More'}
                                </Text>
                            </TrackedTouchable>
                        )}
                    </View>

                    <View style={styles.quantitySection}>
                        <Text style={[styles.sectionTitle, { color: colors.text }]}>Quantity</Text>
                        <View style={[styles.quantitySelector, { borderColor: colors.border }]}>
                            <TrackedTouchable
                                trackName="quantity_decrease_tap"
                                trackParams={{ product_id: productIdText, quantity }}
                                style={[styles.quantityButton, { backgroundColor: colors.card }, quantity <= 1 && styles.quantityButtonDisabled]}
                                onPress={decrementQuantity}
                                disabled={quantity <= 1}
                                activeOpacity={0.7}
                            >
                                <Ionicons name="remove" size={20} color={quantity <= 1 ? colors.textSecondary : colors.text} />
                            </TrackedTouchable>
                            <Text style={[styles.quantityText, { color: colors.text }]}>{quantity}</Text>
                            <TrackedTouchable
                                trackName="quantity_increase_tap"
                                trackParams={{ product_id: productIdText, quantity }}
                                style={[styles.quantityButton, { backgroundColor: colors.card }, quantity >= 10 && styles.quantityButtonDisabled]}
                                onPress={incrementQuantity}
                                disabled={quantity >= 10}
                                activeOpacity={0.7}
                            >
                                <Ionicons name="add" size={20} color={quantity >= 10 ? colors.textSecondary : colors.text} />
                            </TrackedTouchable>
                        </View>
                    </View>

                    {product.specifications && Object.keys(product.specifications).length > 0 && (
                        <View style={styles.specificationsSection}>
                            <Text style={[styles.sectionTitle, { color: colors.text }]}>Specifications</Text>
                            <View style={styles.specGrid}>
                                {Object.entries(product.specifications).map(([key, value]) => (
                                    <View key={key} style={[styles.specCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                                        <Text style={[styles.specKey, { color: colors.textSecondary }]}>{key}</Text>
                                        <Text style={[styles.specValue, { color: colors.text }]}>{value}</Text>
                                    </View>
                                ))}
                            </View>
                        </View>
                    )}
                    {product.features && product.features.length > 0 && (
                        <View style={styles.featuresSection}>
                            <Text style={[styles.sectionTitle, { color: colors.text }]}>Features</Text>
                            <FlatList
                                data={product.features}
                                horizontal
                                showsHorizontalScrollIndicator={false}
                                keyExtractor={(item) => item.id.toString()}
                                renderItem={renderFeatureItem}
                                contentContainerStyle={styles.featuresList}
                            />
                        </View>
                    )}

                    {/* Reviews */}
                    <View style={styles.reviewsSection}>
                        <View style={styles.reviewsHeader}>
                            <Text style={[styles.sectionTitle, { color: colors.text }]}>Customer Reviews</Text>
                        </View>

                        {/* Write a Review */}
                        <View style={[styles.writeReviewCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                            <Text style={[styles.writeReviewTitle, { color: colors.text }]}>Write a Review</Text>
                            <View style={styles.starSelector}>
                                {[1, 2, 3, 4, 5].map((star) => (
                                    <TrackedTouchable
                                        key={star}
                                        trackName="review_star_select_tap"
                                        trackParams={{ product_id: productIdText, rating: star }}
                                        onPress={() => setMyRating(star)}
                                    >
                                        <Ionicons
                                            name={star <= myRating ? "star" : "star-outline"}
                                            size={28}
                                            color="#F59E0B"
                                            style={{ marginRight: 4 }}
                                        />
                                    </TrackedTouchable>
                                ))}
                            </View>
                            <TextInput
                                style={[styles.reviewInput, { backgroundColor: colors.background, borderColor: colors.border, color: colors.text }]}
                                placeholder="Share your experience with this product..."
                                placeholderTextColor={colors.textSecondary}
                                value={myReviewText}
                                onChangeText={setMyReviewText}
                                multiline
                                numberOfLines={3}
                            />

                            {myReviewImage ? (
                                <View style={styles.reviewImagePreviewWrap}>
                                    <Image source={{ uri: myReviewImage }} style={styles.reviewImagePreview} />
                                    <TrackedTouchable
                                        trackName="review_remove_photo_tap"
                                        trackParams={{ product_id: productIdText }}
                                        style={styles.removeReviewImageBtn}
                                        onPress={() => setMyReviewImage(null)}
                                    >
                                        <Ionicons name="close-circle" size={22} color="#EF4444" />
                                    </TrackedTouchable>
                                </View>
                            ) : (
                                <TrackedTouchable
                                    trackName="review_add_photo_tap"
                                    trackParams={{ product_id: productIdText }}
                                    style={[styles.addReviewImageBtn, { backgroundColor: colors.background, borderColor: colors.border }]}
                                    onPress={pickReviewImage}
                                >
                                    <Ionicons name="camera-outline" size={18} color={colors.textSecondary} />
                                    <Text style={[styles.addReviewImageText, { color: colors.textSecondary }]}>Add Photo (optional)</Text>
                                </TrackedTouchable>
                            )}

                            <TrackedTouchable
                                trackName="review_submit_tap"
                                trackParams={{ product_id: productIdText, rating: myRating }}
                                style={[styles.submitReviewButton, submittingReview && { opacity: 0.6 }]}
                                onPress={handleSubmitReview}
                                disabled={submittingReview}
                                activeOpacity={0.7}
                            >
                                <Text style={styles.submitReviewText}>
                                    {submittingReview ? "Submitting..." : "Submit Review"}
                                </Text>
                            </TrackedTouchable>
                        </View>

                        {reviewsLoading ? (
                            <ActivityIndicator size="small" color="#eab308" style={{ marginVertical: 20 }} />
                        ) : productReviews.length > 0 ? (
                            <FlatList
                                data={productReviews.slice(0, 3)}
                                keyExtractor={(item) => item.id.toString()}
                                renderItem={renderReviewItem}
                                scrollEnabled={false}
                                contentContainerStyle={[styles.reviewsList, { backgroundColor: colors.background }]}
                            />
                        ) : (
                            <View style={styles.noReviews}>
                                <Ionicons name="chatbubble-outline" size={48} color={colors.textSecondary} />
                                <Text style={[styles.noReviewsText, { color: colors.text }]}>No reviews yet</Text>
                                <Text style={[styles.noReviewsSubtext, { color: colors.textSecondary }]}>Be the first to review this product</Text>
                            </View>
                        )}
                    </View>
                    <View style={{ height: 100 }} />
                </Animated.View>
            </ScrollView>

            <View
                style={[
                    styles.bottomContainer,
                    {
                        backgroundColor: colors.card,
                        borderTopColor: colors.border,
                        bottom: 0,
                        paddingBottom: Math.max(insets.bottom, 12),
                    },
                ]}
            >
                <View style={styles.bottomPrice}>
                    <Text style={[styles.bottomPriceText, { color: colors.text }]}>{formatPrice(product.price)}</Text>
                    {product.originalPrice && product.originalPrice > product.price && (
                        <Text style={[styles.bottomOriginalPrice, { color: colors.textSecondary }]}>
                            {formatPrice(product.originalPrice)}
                        </Text>
                    )}
                </View>
                <View style={styles.bottomActions}>
                    <TrackedTouchable
                        trackName="add_to_cart_tap"
                        trackParams={{ product_id: productIdText, quantity }}
                        style={[styles.bottomButton, styles.addToCartButton]}
                        onPress={handleAddToCart}
                        activeOpacity={0.7}
                    >
                        <Ionicons name="cart-outline" size={20} color="#FFFFFF" />
                        <Text style={styles.bottomButtonText}>Add to Cart</Text>
                    </TrackedTouchable>
                    <TrackedTouchable
                        trackName="buy_now_tap"
                        trackParams={{ product_id: productIdText, quantity }}
                        style={[styles.bottomButton, styles.buyNowButton]}
                        onPress={handleBuyNow}
                        activeOpacity={0.7}
                    >
                        <Text style={styles.bottomButtonText}>Buy Now</Text>
                    </TrackedTouchable>
                </View>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFFFFF',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingVertical: 12,
        backgroundColor: '#FFFFFF',
        borderBottomWidth: 1,
        borderBottomColor: '#F0F0F5',
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 10,
    },
    headerButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#F3F4F6',
        justifyContent: 'center',
        alignItems: 'center',
    },
    headerTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: '#1F2937',
        flex: 1,
        marginHorizontal: 12,
        textAlign: 'center',
    },
    scrollContent: {
        paddingTop: 70,
    },
    imageCarousel: {
        position: 'relative',
        backgroundColor: '#FAFAFA',
        borderBottomWidth: 1,
        borderBottomColor: '#F0F0F5',
    },
    productImage: {
        width: width,
        height: 350,
        backgroundColor: '#FAFAFA',
    },
    dotContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: 12,
        gap: 8,
    },
    dot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: '#D1D5DB',
    },
    activeDot: {
        width: 24,
        backgroundColor: '#eab308',
    },
    discountBadge: {
        position: 'absolute',
        top: 16,
        left: 16,
        backgroundColor: '#EF4444',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 6,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 2,
    },
    discountText: {
        fontSize: 12,
        color: '#FFFFFF',
        fontWeight: '700',
    },
    productInfo: {
        padding: 16,
    },
    productName: {
        fontSize: 22,
        fontWeight: '700',
        color: '#1F2937',
        marginBottom: 8,
        lineHeight: 28,
    },
    ratingSection: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginBottom: 12,
    },
    ratingContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    ratingStars: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 2,
    },
    ratingText: {
        fontSize: 13,
        color: '#6B7280',
        marginLeft: 4,
        fontWeight: '600',
    },
    ratingCount: {
        fontSize: 13,
        color: '#6B7280',
    },
    priceSection: {
        marginBottom: 8,
    },
    priceRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    price: {
        fontSize: 24,
        fontWeight: '700',
        color: '#1F2937',
    },
    originalPrice: {
        fontSize: 16,
        color: '#9CA3AF',
        textDecorationLine: 'line-through',
    },
    discountPercentage: {
        fontSize: 14,
        color: '#10B981',
        fontWeight: '600',
    },
    taxInfo: {
        fontSize: 12,
        color: '#6B7280',
        marginBottom: 12,
    },
    stockStatus: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginBottom: 16,
    },
    stockDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: '#10B981',
    },
    stockText: {
        fontSize: 14,
        color: '#10B981',
        fontWeight: '600',
    },
    descriptionSection: {
        marginBottom: 20,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#1F2937',
        marginBottom: 12,
    },
    description: {
        fontSize: 14,
        color: '#4B5563',
        lineHeight: 22,
    },
    readMoreButton: {
        marginTop: 8,
    },
    readMoreText: {
        fontSize: 14,
        color: '#eab308',
        fontWeight: '600',
    },
    quantitySection: {
        marginBottom: 20,
    },
    quantitySelector: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 16,
    },
    quantityButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#F3F4F6',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#E5E7EB',
    },
    quantityButtonDisabled: {
        opacity: 0.5,
    },
    quantityText: {
        fontSize: 18,
        fontWeight: '600',
        color: '#1F2937',
        minWidth: 32,
        textAlign: 'center',
    },
    specificationsSection: {
        marginBottom: 20,
    },
    specGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    specCard: {
        flex: 1,
        minWidth: '45%',
        backgroundColor: '#F8F9FE',
        padding: 12,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#F0F0F5',
    },
    specKey: {
        fontSize: 11,
        color: '#6B7280',
        textTransform: 'uppercase',
        marginBottom: 4,
        fontWeight: '500',
    },
    specValue: {
        fontSize: 14,
        color: '#1F2937',
        fontWeight: '600',
    },
    featuresSection: {
        marginBottom: 20,
    },
    featuresList: {
        gap: 12,
        paddingHorizontal: 4,
    },
    featureCard: {
        width: width * 0.7,
        backgroundColor: '#F8F9FE',
        borderRadius: 12,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: '#F0F0F5',
        marginRight: 12,
    },
    featureImage: {
        width: '100%',
        height: 150,
    },
    featureContent: {
        padding: 12,
    },
    featureTitle: {
        fontSize: 14,
        fontWeight: '600',
        color: '#1F2937',
        marginBottom: 4,
    },
    featureDescription: {
        fontSize: 12,
        color: '#6B7280',
        lineHeight: 18,
    },
    reviewsSection: {
        marginBottom: 20,
    },
    reviewsHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    viewAllButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    viewAllText: {
        fontSize: 14,
        color: '#eab308',
        fontWeight: '500',
    },
    reviewsList: {
        gap: 12,
    },
    reviewCard: {
        backgroundColor: '#F8F9FE',
        padding: 16,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#F0F0F5',
    },
    reviewHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 8,
    },
    reviewUser: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    avatar: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#eab308',
        justifyContent: 'center',
        alignItems: 'center',
    },
    avatarText: {
        fontSize: 16,
        color: '#FFFFFF',
        fontWeight: '600',
    },
    reviewUserName: {
        fontSize: 14,
        fontWeight: '600',
        color: '#1F2937',
    },
    reviewRating: {
        marginTop: 2,
    },
    reviewDate: {
        fontSize: 12,
        color: '#9CA3AF',
    },
    reviewComment: {
        fontSize: 14,
        color: '#4B5563',
        lineHeight: 20,
    },
    noReviews: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 40,
        gap: 8,
    },
    noReviewsText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#6B7280',
    },
    noReviewsSubtext: {
        fontSize: 14,
        color: '#9CA3AF',
    },
    bottomContainer: {
        position: "absolute",
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: "#FFFFFF",
        paddingHorizontal: 16,
        paddingTop: 16,
        paddingBottom: 12,
        borderTopWidth: 1,
        borderTopColor: "#F0F0F5",
        shadowColor: "#000",
        shadowOffset: { width: 0, height: -4 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 8,
    },
    bottomPrice: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginBottom: 12,
    },
    bottomPriceText: {
        fontSize: 20,
        fontWeight: '700',
        color: '#1F2937',
    },
    bottomOriginalPrice: {
        fontSize: 14,
        color: '#9CA3AF',
        textDecorationLine: 'line-through',
    },
    bottomActions: {
        flexDirection: 'row',
        gap: 12,
    },
    bottomButton: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 14,
        borderRadius: 12,
        gap: 8,
    },
    addToCartButton: {
        backgroundColor: '#eab308',
        shadowColor: '#eab308',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 4,
    },
    buyNowButton: {
        backgroundColor: '#10B981',
        shadowColor: '#10B981',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 4,
    },
    bottomButtonText: {
        fontSize: 15,
        color: '#FFFFFF',
        fontWeight: '600',
    },
    writeReviewCard: {
        backgroundColor: '#F8F9FE',
        padding: 16,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#F0F0F5',
        marginBottom: 16,
    },
    writeReviewTitle: {
        fontSize: 14,
        fontWeight: '600',
        color: '#1F2937',
        marginBottom: 10,
    },
    starSelector: {
        flexDirection: 'row',
        marginBottom: 12,
    },
    reviewInput: {
        borderWidth: 1,
        borderColor: '#E5E7EB',
        borderRadius: 8,
        padding: 12,
        fontSize: 14,
        color: '#1F2937',
        backgroundColor: '#FFFFFF',
        textAlignVertical: 'top',
        minHeight: 80,
        marginBottom: 12,
    },
    submitReviewButton: {
        backgroundColor: '#eab308',
        paddingVertical: 12,
        borderRadius: 8,
        alignItems: 'center',
    },
    submitReviewText: {
        color: '#FFFFFF',
        fontSize: 14,
        fontWeight: '600',
    },
    addReviewImageBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        borderWidth: 1,
        borderColor: '#E5E7EB',
        borderRadius: 8,
        paddingVertical: 10,
        paddingHorizontal: 12,
        marginBottom: 12,
        alignSelf: 'flex-start',
    },
    addReviewImageText: {
        fontSize: 13,
        color: '#6B7280',
        fontWeight: '500',
    },
    reviewImagePreviewWrap: {
        marginBottom: 12,
        position: 'relative',
        width: 80,
    },
    reviewImagePreview: {
        width: 80,
        height: 80,
        borderRadius: 8,
    },
    removeReviewImageBtn: {
        position: 'absolute',
        top: -8,
        right: -8,
        backgroundColor: '#FFFFFF',
        borderRadius: 11,
    },
    avatarImage: {
        width: 40,
        height: 40,
        borderRadius: 20,
        marginRight: 10,
    },
});