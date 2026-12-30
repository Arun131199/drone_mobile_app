import { showLoginDialog } from "../../components/AppDialog";
import { errorText } from "../../utils/errorText";
import { Image, ScrollView, StyleSheet, Text, TouchableOpacity, View, FlatList, Dimensions, StatusBar, Animated, TextInput, ActivityIndicator, Alert } from "react-native";
import { SafeAreaView, useSafeAreaInsets, } from "react-native-safe-area-context";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import { useState, useRef, useEffect, useCallback, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { addToCart, ensureInCart, setProductQuantity } from "../../redux/cartActions";
import { toggleWishlist } from "../../redux/wishlistSlice";
import { getProductReviews, addProductReview, getReviewEligibility, getProductById, getAllProducts } from "../../service/productApi";
import * as ImagePicker from "expo-image-picker";
import { useTheme } from "../../contexts/ThemeContext";
import TrackedTouchable from "../../components/TrackedTouchable";
import ProductVideo from "../../components/ProductVideo";
import ReviewMediaStrip, { PickedMediaRow } from "../../components/ReviewMediaStrip";
import { Analytics } from "../../service/analytics";
import CompanyAddress from "../../components/CompanyAddress";
const { width, height } = Dimensions.get("window");
// The picture sits in a card with 16px margins on each side
const IMAGE_W = width - 32;


/** A product from the list API, in the shape this screen and the cart use. */
const toUiProduct = (p) => {
    const hasDiscount = p.discountPrice != null && Number(p.discountPrice) < Number(p.price);
    return {
        id: p.id,
        productId: p.productId,
        name: p.productName,
        productName: p.productName,
        price: hasDiscount ? p.discountPrice : p.price,
        originalPrice: hasDiscount ? p.price : undefined,
        discount: hasDiscount ? Math.round(((p.price - p.discountPrice) / p.price) * 100) : 0,
        rating: p.averageRating || 0,
        images: p.mainImage ? [p.mainImage, ...(p.images || [])] : (p.images || []),
        videoUrl: p.videoUrl || null,
        category: p.category,
        brand: p.brand,
        inStock: p.inStock,
        stock: p.stock,
        description: p.description,
        specifications: p.specifications || {},
        highlights: p.highlights,
        raw: p,
    };
};

const RELATED_LIMIT = 10;

/** Same category first, then the rest; never the product itself, and in-stock items before sold-out ones. */
const pickRelated = (all, current) => {
    const others = (all || []).filter((p) => p && p.id !== current.id && p.active !== false);
    const score = (p) => (p.category && p.category === current.category ? 0 : 2) + (p.inStock === false ? 1 : 0);
    return others.sort((a, b) => score(a) - score(b)).slice(0, RELATED_LIMIT).map(toUiProduct);
};

const rupees = (n) => `₹${Number(n || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;

// Soft tile colours, used in turn so a long list does not look like one block
const HIGHLIGHT_TONES = [
    { bg: "#FEF3C7", fg: "#B45309" },
    { bg: "#DCFCE7", fg: "#15803D" },
    { bg: "#DBEAFE", fg: "#1D4ED8" },
    { bg: "#F3E8FF", fg: "#7E22CE" },
    { bg: "#FFE4E6", fg: "#BE123C" },
];

// An icon that fits what the highlight talks about; a tick when nothing matches
const HIGHLIGHT_ICONS = [
    [/camera|video|4k|1080|megapixel|\bmp\b|lens|gimbal|photo/i, "camera-outline"],
    [/battery|mah|flight time|minutes?|hours?|charg/i, "battery-charging-outline"],
    [/gps|return to home|rth|navigation|position|glonass/i, "navigate-outline"],
    [/range|km|distance|transmission|signal|wifi|wi-fi|bluetooth/i, "radio-outline"],
    [/weight|kg|\bg\b|grams?|light ?weight|foldable|compact/i, "barbell-outline"],
    [/warranty|guarantee|certified|dgca|approved|safe/i, "shield-checkmark-outline"],
    [/speed|km\/h|m\/s|fast|motor|thrust/i, "speedometer-outline"],
    [/water|rain|ip\d{2}|weather|wind/i, "water-outline"],
    [/obstacle|sensor|avoid|vision|lidar/i, "scan-outline"],
    [/spray|tank|litre|liter|agri|crop|farm/i, "leaf-outline"],
    [/app|remote|controller|screen|display/i, "phone-portrait-outline"],
];
const iconForHighlight = (text) => HIGHLIGHT_ICONS.find(([re]) => re.test(text))?.[1] ?? "checkmark-circle-outline";

const HIGHLIGHTS_COLLAPSED = 4;

function HighlightsCard({ highlights, colors, productIdText }) {
    const [expanded, setExpanded] = useState(false);
    const canExpand = highlights.length > HIGHLIGHTS_COLLAPSED;
    const visible = expanded || !canExpand ? highlights : highlights.slice(0, HIGHLIGHTS_COLLAPSED);

    return (
        <View style={[styles.hlCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={styles.hlHeader}>
                <View style={styles.hlBadge}>
                    <Ionicons name="sparkles" size={16} color="#CA8A04" />
                </View>
                <Text style={[styles.hlTitle, { color: colors.text }]}>Highlights</Text>
                <View style={styles.hlCountPill}>
                    <Text style={styles.hlCountText}>
                        {highlights.length} key feature{highlights.length === 1 ? "" : "s"}
                    </Text>
                </View>
            </View>

            {visible.map((h, i) => {
                const tone = HIGHLIGHT_TONES[i % HIGHLIGHT_TONES.length];
                return (
                    <View
                        key={`${i}-${h}`}
                        style={[styles.hlRow, i > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border }]}
                    >
                        <View style={[styles.hlIconTile, { backgroundColor: tone.bg }]}>
                            <Ionicons name={iconForHighlight(h)} size={18} color={tone.fg} />
                        </View>
                        <Text style={[styles.hlText, { color: colors.text }]}>{h}</Text>
                    </View>
                );
            })}

            {canExpand && (
                <TrackedTouchable
                    trackName="highlights_toggle_tap"
                    trackParams={{ product_id: productIdText, action: expanded ? "collapse" : "expand" }}
                    onPress={() => setExpanded((v) => !v)}
                    style={[styles.hlMoreButton, { borderTopColor: colors.border }]}
                    activeOpacity={0.7}
                >
                    <Text style={styles.hlMoreText}>
                        {expanded ? "Show less" : `See all ${highlights.length} highlights`}
                    </Text>
                    <Ionicons name={expanded ? "chevron-up" : "chevron-down"} size={16} color="#CA8A04" />
                </TrackedTouchable>
            )}
        </View>
    );
}

/**
 * The product passed to the screen, filled in from the server copy: stock always comes from the server,
 * and price, pictures and details are taken from it only when the passed product lacks them.
 */
const mergeFresh = (passed = {}, fresh) => {
    if (!fresh) return passed;
    const hasDiscount = fresh.discountPrice != null && Number(fresh.discountPrice) < Number(fresh.price);
    const freshImages = fresh.mainImage ? [fresh.mainImage, ...(fresh.images || [])] : (fresh.images || []);
    const filled = (value, fallback) =>
        value === undefined || value === null || (Array.isArray(value) && value.length === 0) ? fallback : value;
    return {
        ...passed,
        name: filled(passed.name ?? passed.productName, fresh.productName),
        description: filled(passed.description, fresh.description),
        price: filled(passed.originalPrice != null ? passed.price : undefined, hasDiscount ? fresh.discountPrice : fresh.price),
        originalPrice: filled(passed.originalPrice, hasDiscount ? fresh.price : undefined),
        discount: filled(passed.discount || undefined,
            hasDiscount ? Math.round(((fresh.price - fresh.discountPrice) / fresh.price) * 100) : 0),
        images: filled(passed.images, freshImages),
        videoUrl: filled(passed.videoUrl, fresh.videoUrl || null),
        category: filled(passed.category, fresh.category),
        brand: filled(passed.brand, fresh.brand),
        specifications: fresh.specifications || passed.specifications || {},
        highlights: fresh.highlights ?? passed.highlights,
        // stock changes all the time: always the server's value
        stock: fresh.stock,
        inStock: fresh.inStock ?? (fresh.stock > 0),
    };
};

export default function ProductDetailsScreen({ route }) {
    const passedProduct = route.params.product;
    // The latest copy from the server. The screen can be opened from places that pass only part of the
    // product (the cart has no stock or specifications), so it is always loaded once and filled in.
    const [freshProduct, setFreshProduct] = useState(null);
    const product = useMemo(() => mergeFresh(passedProduct, freshProduct), [passedProduct, freshProduct]);
    const { isDark, colors } = useTheme();
    const insets = useSafeAreaInsets();
    const [activeImage, setActiveImage] = useState(0);
    const [quantity, setQuantity] = useState(1);
    // Read from the saved wishlist, so the heart is right when the page opens
    const isFavorite = useSelector((state) => (state.wishlist?.items || []).some(
        (w) => String(w.id) === String(product.id) && w.type === "product"));
    const [selectedVariant, setSelectedVariant] = useState(null);
    const [isDescriptionExpanded, setIsDescriptionExpanded] = useState(false);
    const [productReviews, setProductReviews] = useState([]);
    const [reviewsLoading, setReviewsLoading] = useState(true);
    const [myReviewMedia, setMyReviewMedia] = useState([]);
    const [eligibility, setEligibility] = useState(null);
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

    useEffect(() => {
        if (passedProduct?.id == null) return;
        let active = true;
        getProductById(passedProduct.id)
            .then((full) => { if (active && full) setFreshProduct(full); })
            .catch(() => {});
        return () => { active = false; };
    }, [passedProduct?.id]);

    // "You may also like": loaded once per product
    const [related, setRelated] = useState([]);
    useEffect(() => {
        if (passedProduct?.id == null) return;
        let active = true;
        getAllProducts(currentUser?.id)
            .then((all) => { if (active) setRelated(pickRelated(all, { id: passedProduct.id, category: product.category })); })
            .catch(() => {});
        return () => { active = false; };
    }, [passedProduct?.id, product.category]);

    const openRelated = (item) => {
        Analytics.logButton("related_product_tap", { from_id: productIdText, item_id: String(item.id) });
        navigation.push("StoreDetail", { product: item });
    };

    // How many of each suggested product are in the cart, so its button shows "− 2 +" once added
    const cartItems = useSelector((state) => state.cart?.items || []);
    const cartQty = (id) => cartItems.find((c) => c.type === "PRODUCTS" && Number(c.id) === Number(id))?.quantity ?? 0;

    const setRelatedQty = (item, qty) => {
        if (!isLoggedIn) {
            navigation.navigate("Login");
            return;
        }
        if (cartQty(item.id) === 0 && qty > 0) {
            Analytics.logButton("related_add_to_cart_tap", { from_id: productIdText, item_id: String(item.id) });
        }
        dispatch(setProductQuantity(
            { id: item.id, name: item.name, price: Number(item.price), images: item.images || [] },
            Math.min(10, Math.max(0, qty)),
        ));
    };

    // Shown only when the product has highlights
    const highlights = useMemo(() => {
        const list = product.highlights ?? product.raw?.highlights;
        return Array.isArray(list) ? list.map((h) => String(h ?? "").trim()).filter(Boolean) : [];
    }, [product]);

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
            .catch((err) => Alert.alert("Could not load reviews", errorText(err)))
            .finally(() => setReviewsLoading(false));

    };

    useEffect(() => {
        loadReviews();
    }, [product.id]);

    // Only customers whose order with this product was delivered can write a review.
    // Checked again each time the screen opens, e.g. after logging in.
    useFocusEffect(
        useCallback(() => {
            let alive = true;
            if (!isLoggedIn) {
                setEligibility({ canReview: false, reason: "LOGIN_REQUIRED" });
                return () => { alive = false; };
            }
            getReviewEligibility(product.id)
                .then((e) => alive && setEligibility(e))
                .catch(() => alive && setEligibility(null));
            return () => { alive = false; };
        }, [product.id, isLoggedIn])
    );

    const maxPhotos = eligibility?.maxPhotos ?? 5;
    const maxVideos = eligibility?.maxVideos ?? 2;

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
                        <View style={styles.reviewNameRow}>
                            <Text style={styles.reviewUserName}>{item.userName}</Text>
                            {item.verified || item.isVerified ? (
                                <View style={styles.verifiedBadge}>
                                    <Ionicons name="checkmark-circle" size={12} color="#16A34A" />
                                    <Text style={styles.verifiedText}>Verified Buyer</Text>
                                </View>
                            ) : null}
                        </View>
                        <View style={styles.reviewRating}>
                            {renderRatingStars(item.rating, 12)}
                        </View>
                    </View>
                </View>
                <Text style={styles.reviewDate}>
                    {item.createdAt ? new Date(item.createdAt).toLocaleDateString() : ''}
                </Text>
            </View>
            {item.review ? <Text style={styles.reviewComment}>{item.review}</Text> : null}
            {item.media?.length ? (
                <ReviewMediaStrip media={item.media} />
            ) : item.imageUrl ? (
                <ReviewMediaStrip media={[{ url: item.imageUrl, mediaType: "IMAGE" }]} />
            ) : null}
            {item.adminReply ? (
                <View style={styles.replyBox}>
                    <View style={styles.replyHead}>
                        <Ionicons name="chatbubble-ellipses" size={14} color="#B45309" />
                        <Text style={styles.replyTitle}>Reply from Vayuratha</Text>
                    </View>
                    <Text style={styles.replyText}>{item.adminReply}</Text>
                </View>
            ) : null}
        </View>
    );

    const renderImageItem = ({ item }) => (
        <Image
            source={{ uri: item }}
            style={styles.productImage}
            resizeMode="contain"
        />
    );

    const displayName = product.name ?? product.productName ?? "";
    const outOfStock = product.inStock === false;
    const fewLeft = product.inStock && Number(product.stock) > 0 && Number(product.stock) <= 5;
    const saving = product.originalPrice && product.originalPrice > product.price
        ? Number(product.originalPrice) - Number(product.price) : 0;
    const specEntries = Object.entries(product.specifications || {}).filter(([k, v]) => k && v != null && String(v).trim());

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
            dispatch(ensureInCart({
                id: product.id,
                name: product.name ?? product.productName,
                price: Number(product.price),
                images: product.images || [],
            }, quantity));
            navigation.navigate("BuyScreen", { product: product, quantity: quantity })
        }
    };
    const toggleFavorite = () => {
        if (!isLoggedIn || !currentUser?.id) {
            navigation.navigate("Login");
            return;
        }
        dispatch(toggleWishlist({ userId: currentUser.id, itemId: product.id, itemType: "product" }))
            .unwrap()
            .catch((msg) => Alert.alert("Wishlist", typeof msg === "string" ? msg : "Could not update your wishlist. Please try again"));
    };

    const incrementQuantity = () => {
        if (quantity < 10) setQuantity(quantity + 1);
    };

    const decrementQuantity = () => {
        if (quantity > 1) setQuantity(quantity - 1);
    };

    const pickReviewMedia = async () => {
        const photos = myReviewMedia.filter((m) => m.type !== "video").length;
        const videos = myReviewMedia.filter((m) => m.type === "video").length;
        const left = maxPhotos - photos + (maxVideos - videos);
        if (left <= 0) {
            Alert.alert("Limit reached", `You can add up to ${maxPhotos} photos and ${maxVideos} videos.`);
            return;
        }
        const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!permission.granted) {
            Alert.alert("Permission Denied", "Please allow access to your photos and videos");
            return;
        }

        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ["images", "videos"],
            allowsMultipleSelection: true,
            selectionLimit: left,
            quality: 0.7,
            videoMaxDuration: 60,
        });
        if (result.canceled) return;

        let p = photos;
        let v = videos;
        const added = [];
        const skipped = [];
        for (const a of result.assets || []) {
            const isVideo = a.type === "video" || a.mimeType?.startsWith("video/");
            const mb = a.fileSize ? a.fileSize / (1024 * 1024) : 0;
            if (isVideo) {
                if (v >= maxVideos) { skipped.push(`Only ${maxVideos} videos are allowed`); continue; }
                if (mb > 50) { skipped.push("A video is bigger than 50 MB"); continue; }
                v++;
            } else {
                if (p >= maxPhotos) { skipped.push(`Only ${maxPhotos} photos are allowed`); continue; }
                if (mb > 10) { skipped.push("A photo is bigger than 10 MB"); continue; }
                p++;
            }
            added.push({ uri: a.uri, type: isVideo ? "video" : "image", mimeType: a.mimeType, fileName: a.fileName, duration: a.duration });
        }
        if (added.length) setMyReviewMedia((cur) => [...cur, ...added]);
        if (skipped.length) Alert.alert("Some files were not added", [...new Set(skipped)].join("\n"));
    };

    const handleSubmitReview = async () => {
        if (!isLoggedIn) {
            showLoginDialog("Log in to write a review.");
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
                    review: myReviewText.trim(),
                },
                myReviewMedia
            );

            if (res?.success) {
                Analytics.logEvent("review_submitted", {
                    product_id: productIdText,
                    rating: myRating,
                    photos: myReviewMedia.filter((m) => m.type !== "video").length,
                    videos: myReviewMedia.filter((m) => m.type === "video").length,
                });
                setMyRating(0);
                setMyReviewText("");
                setMyReviewMedia([]);
                setEligibility((e) => ({ ...(e || {}), canReview: false, reason: "ALREADY_REVIEWED" }));
                loadReviews();
                Alert.alert("Success", "Review submitted successfully!");
            } else {
                Alert.alert("Error", res?.message || "Failed to submit review");
            }
        } catch (error) {
            Alert.alert("Error", errorText(error, "Failed to submit review. Please try again."));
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
                {/* Pictures */}
                <View style={[styles.imageCard, { backgroundColor: colors.card }]}>
                    <FlatList
                        data={product.images}
                        horizontal
                        pagingEnabled
                        showsHorizontalScrollIndicator={false}
                        keyExtractor={(item, index) => index.toString()}
                        onMomentumScrollEnd={(event) => {
                            setActiveImage(Math.round(event.nativeEvent.contentOffset.x / IMAGE_W));
                        }}
                        renderItem={renderImageItem}
                    />

                    {discount > 0 && (
                        <View style={styles.discountRibbon}>
                            <Ionicons name="pricetag" size={12} color="#FFFFFF" />
                            <Text style={styles.discountRibbonText}>{discount}% OFF</Text>
                        </View>
                    )}

                    {product.images?.length > 1 && (
                        <>
                            <View style={styles.imageCounter}>
                                <Text style={styles.imageCounterText}>{activeImage + 1}/{product.images.length}</Text>
                            </View>
                            <View style={styles.dotContainer}>
                                {product.images.map((_, index) => (
                                    <View key={index} style={[styles.dot, activeImage === index && styles.activeDot]} />
                                ))}
                            </View>
                        </>
                    )}
                </View>

                <Animated.View style={[styles.productInfo, { opacity: fadeAnim }]}>
                    {/* Name, price, stock, quantity */}
                    <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
                        {(product.brand || product.category) && (
                            <View style={styles.metaRow}>
                                {!!product.brand && <Text style={styles.brandText}>{product.brand}</Text>}
                                {!!product.brand && !!product.category && <View style={styles.metaDot} />}
                                {!!product.category && (
                                    <View style={styles.categoryChip}>
                                        <Text style={styles.categoryChipText}>{String(product.category).replace(/_/g, " ")}</Text>
                                    </View>
                                )}
                            </View>
                        )}

                        <Text style={[styles.productName, { color: colors.text }]}>{displayName}</Text>

                        {product.rating > 0 && (
                            <View style={styles.ratingRow}>
                                <View style={styles.ratingPill}>
                                    <Text style={styles.ratingPillText}>{Number(product.rating).toFixed(1)}</Text>
                                    <Ionicons name="star" size={11} color="#FFFFFF" />
                                </View>
                                <Text style={[styles.ratingCount, { color: colors.textSecondary }]}>
                                    {productReviews.length} {productReviews.length === 1 ? "review" : "reviews"}
                                </Text>
                            </View>
                        )}

                        <View style={styles.priceRow}>
                            <Text style={[styles.price, { color: colors.text }]}>{rupees(product.price)}</Text>
                            {saving > 0 && (
                                <>
                                    <Text style={[styles.originalPrice, { color: colors.textSecondary }]}>{rupees(product.originalPrice)}</Text>
                                    <View style={styles.offPill}>
                                        <Text style={styles.offPillText}>{discount}% OFF</Text>
                                    </View>
                                </>
                            )}
                        </View>
                        {saving > 0 && <Text style={styles.savingText}>You save {rupees(saving)}</Text>}
                        <Text style={[styles.taxInfo, { color: colors.textSecondary }]}>Inclusive of all taxes</Text>

                        <View style={styles.stockRow}>
                            <View style={[
                                styles.stockPill,
                                outOfStock ? styles.stockPillOut : product.inStock === undefined ? styles.stockPillWait : styles.stockPillIn,
                            ]}>
                                <View style={[
                                    styles.stockDot,
                                    outOfStock && { backgroundColor: '#EF4444' },
                                    product.inStock === undefined && { backgroundColor: '#9CA3AF' },
                                ]} />
                                <Text style={[
                                    styles.stockText,
                                    outOfStock ? { color: '#B91C1C' } : product.inStock === undefined ? { color: '#6B7280' } : { color: '#15803D' },
                                ]}>
                                    {product.inStock === undefined ? 'Checking stock…' : product.inStock ? 'In Stock' : 'Out of Stock'}
                                </Text>
                            </View>
                            {fewLeft && (
                                <Text style={styles.fewLeftText}>Only {product.stock} left, order soon</Text>
                            )}
                        </View>

                        {!outOfStock && (
                            <View style={[styles.quantityRow, { borderTopColor: colors.border }]}>
                                <Text style={[styles.quantityLabel, { color: colors.text }]}>Quantity</Text>
                                <View style={[styles.quantitySelector, { borderColor: colors.border }]}>
                                    <TrackedTouchable
                                        trackName="quantity_decrease_tap"
                                        trackParams={{ product_id: productIdText, quantity }}
                                        style={[styles.quantityButton, quantity <= 1 && styles.quantityButtonDisabled]}
                                        onPress={decrementQuantity}
                                        disabled={quantity <= 1}
                                        activeOpacity={0.7}
                                    >
                                        <Ionicons name="remove" size={18} color={quantity <= 1 ? colors.textSecondary : colors.text} />
                                    </TrackedTouchable>
                                    <Text style={[styles.quantityText, { color: colors.text }]}>{quantity}</Text>
                                    <TrackedTouchable
                                        trackName="quantity_increase_tap"
                                        trackParams={{ product_id: productIdText, quantity }}
                                        style={[styles.quantityButton, quantity >= 10 && styles.quantityButtonDisabled]}
                                        onPress={incrementQuantity}
                                        disabled={quantity >= 10}
                                        activeOpacity={0.7}
                                    >
                                        <Ionicons name="add" size={18} color={quantity >= 10 ? colors.textSecondary : colors.text} />
                                    </TrackedTouchable>
                                </View>
                            </View>
                        )}
                    </View>

                    {/* Why buy here */}
                    <View style={[styles.card, styles.trustCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                        {[
                            { icon: "bicycle-outline", title: "Delivery", text: "Free above ₹500", bg: "#FEF3C7", fg: "#B45309" },
                            { icon: "shield-checkmark-outline", title: "Genuine", text: "Original product", bg: "#DCFCE7", fg: "#15803D" },
                            { icon: "swap-horizontal-outline", title: "Replacement", text: "Easy requests", bg: "#DBEAFE", fg: "#1D4ED8" },
                            { icon: "lock-closed-outline", title: "Secure", text: "Safe online payment", bg: "#F3E8FF", fg: "#7E22CE" },
                        ].map((t) => (
                            <View key={t.title} style={styles.trustItem}>
                                <View style={[styles.trustIcon, { backgroundColor: t.bg }]}>
                                    <Ionicons name={t.icon} size={18} color={t.fg} />
                                </View>
                                <Text style={[styles.trustTitle, { color: colors.text }]}>{t.title}</Text>
                                <Text style={[styles.trustText, { color: colors.textSecondary }]} numberOfLines={2}>{t.text}</Text>
                            </View>
                        ))}
                    </View>

                    <CompanyAddress style={styles.companyAddress} />

                    {highlights.length > 0 && (
                        <HighlightsCard
                            highlights={highlights}
                            colors={colors}
                            productIdText={productIdText}
                        />
                    )}

                    {!!product.description && (
                        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
                            <Text style={[styles.cardTitle, { color: colors.text }]}>About this product</Text>
                            <Text
                                style={[styles.description, { color: colors.textSecondary }]}
                                numberOfLines={isDescriptionExpanded ? undefined : 4}
                            >
                                {product.description}
                            </Text>
                            {product.description.length > 150 && (
                                <TrackedTouchable
                                    trackName="description_read_more_tap"
                                    trackParams={{ product_id: productIdText, action: isDescriptionExpanded ? "collapse" : "expand" }}
                                    onPress={() => setIsDescriptionExpanded(!isDescriptionExpanded)}
                                    style={styles.readMoreButton}
                                >
                                    <Text style={styles.readMoreText}>{isDescriptionExpanded ? 'Read less' : 'Read more'}</Text>
                                    <Ionicons name={isDescriptionExpanded ? "chevron-up" : "chevron-down"} size={14} color="#CA8A04" />
                                </TrackedTouchable>
                            )}
                        </View>
                    )}

                    {specEntries.length > 0 && (
                        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
                            <Text style={[styles.cardTitle, { color: colors.text }]}>Specifications</Text>
                            <View style={[styles.specTable, { borderColor: colors.border }]}>
                                {specEntries.map(([key, value], i) => (
                                    <View key={key} style={[styles.specRow, i % 2 === 0 && styles.specRowShade, i > 0 && { borderTopColor: colors.border, borderTopWidth: StyleSheet.hairlineWidth }]}>
                                        <Text style={[styles.specKey, { color: colors.textSecondary }]}>{key}</Text>
                                        <Text style={[styles.specValue, { color: colors.text }]}>{String(value)}</Text>
                                    </View>
                                ))}
                            </View>
                        </View>
                    )}

                    {!!product.videoUrl && (
                        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
                            <Text style={[styles.cardTitle, { color: colors.text }]}>Product Video</Text>
                            <ProductVideo url={product.videoUrl} />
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

                    {/* You may also like */}
                    {related.length > 0 && (
                        <View style={styles.relatedSection}>
                            <View style={styles.relatedHeader}>
                                <Text style={[styles.cardTitle, { color: colors.text, marginBottom: 0 }]}>You may also like</Text>
                                <TrackedTouchable
                                    trackName="related_see_all_tap"
                                    trackParams={{ product_id: productIdText }}
                                    onPress={() => navigation.navigate("Store")}
                                >
                                    <Text style={styles.relatedSeeAll}>See all</Text>
                                </TrackedTouchable>
                            </View>
                            <FlatList
                                data={related}
                                extraData={cartItems}
                                horizontal
                                showsHorizontalScrollIndicator={false}
                                keyExtractor={(item) => String(item.id)}
                                contentContainerStyle={styles.relatedList}
                                renderItem={({ item }) => (
                                    <TouchableOpacity
                                        activeOpacity={0.85}
                                        onPress={() => openRelated(item)}
                                        style={[styles.relatedCard, { backgroundColor: colors.card, borderColor: colors.border }]}
                                    >
                                        <View style={styles.relatedImageBox}>
                                            {item.images?.[0] ? (
                                                <Image source={{ uri: item.images[0] }} style={styles.relatedImage} resizeMode="contain" />
                                            ) : (
                                                <Ionicons name="image-outline" size={28} color="#CBD5E1" />
                                            )}
                                            {item.discount > 0 && (
                                                <View style={styles.relatedOff}>
                                                    <Text style={styles.relatedOffText}>{item.discount}% OFF</Text>
                                                </View>
                                            )}
                                        </View>
                                        <Text style={[styles.relatedName, { color: colors.text }]} numberOfLines={2}>{item.name}</Text>
                                        <View style={styles.relatedPriceRow}>
                                            <Text style={[styles.relatedPrice, { color: colors.text }]}>{rupees(item.price)}</Text>
                                            {item.originalPrice ? (
                                                <Text style={[styles.relatedMrp, { color: colors.textSecondary }]}>{rupees(item.originalPrice)}</Text>
                                            ) : null}
                                        </View>
                                        {item.inStock === false ? (
                                            <View style={[styles.relatedAdd, styles.relatedAddDisabled]}>
                                                <Text style={styles.relatedAddDisabledText}>Sold out</Text>
                                            </View>
                                        ) : cartQty(item.id) > 0 ? (
                                            <View style={styles.relatedStepper}>
                                                <TouchableOpacity
                                                    activeOpacity={0.8}
                                                    onPress={() => setRelatedQty(item, cartQty(item.id) - 1)}
                                                    style={styles.relatedStepBtn}
                                                    accessibilityLabel={`Remove one ${item.name}`}
                                                >
                                                    <Ionicons name={cartQty(item.id) === 1 ? "trash-outline" : "remove"} size={15} color="#FFFFFF" />
                                                </TouchableOpacity>
                                                <Text style={styles.relatedStepQty}>{cartQty(item.id)}</Text>
                                                <TouchableOpacity
                                                    activeOpacity={0.8}
                                                    onPress={() => setRelatedQty(item, cartQty(item.id) + 1)}
                                                    disabled={cartQty(item.id) >= 10}
                                                    style={[styles.relatedStepBtn, cartQty(item.id) >= 10 && { opacity: 0.5 }]}
                                                    accessibilityLabel={`One more ${item.name}`}
                                                >
                                                    <Ionicons name="add" size={15} color="#FFFFFF" />
                                                </TouchableOpacity>
                                            </View>
                                        ) : (
                                            <TouchableOpacity
                                                activeOpacity={0.8}
                                                onPress={() => setRelatedQty(item, 1)}
                                                style={styles.relatedAdd}
                                                accessibilityLabel={`Add ${item.name} to cart`}
                                            >
                                                <Ionicons name="add" size={16} color="#92400E" />
                                                <Text style={styles.relatedAddText}>Add</Text>
                                            </TouchableOpacity>
                                        )}
                                    </TouchableOpacity>
                                )}
                            />
                        </View>
                    )}

                    {/* Reviews */}
                    <View style={[styles.card, styles.reviewsSection, { backgroundColor: colors.card, borderColor: colors.border }]}>
                        <View style={styles.reviewsHeader}>
                            <Text style={[styles.cardTitle, { color: colors.text, marginBottom: 0 }]}>Customer Reviews</Text>
                        </View>

                        {/* Write a Review: only for customers whose order was delivered */}
                        {eligibility && !eligibility.canReview ? (
                            <View style={[styles.reviewLockCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                                <Ionicons
                                    name={eligibility.reason === "ALREADY_REVIEWED" ? "checkmark-circle" : eligibility.reason === "LOGIN_REQUIRED" ? "person-circle-outline" : "bag-check-outline"}
                                    size={22}
                                    color={eligibility.reason === "ALREADY_REVIEWED" ? "#16A34A" : "#B45309"}
                                />
                                <View style={{ flex: 1 }}>
                                    <Text style={[styles.reviewLockText, { color: colors.text }]}>
                                        {eligibility.reason === "ALREADY_REVIEWED"
                                            ? "Thanks! You have reviewed this product."
                                            : eligibility.reason === "LOGIN_REQUIRED"
                                                ? "Login to write a review"
                                                : "Only customers who bought this product can review it. You can write a review once your order is delivered."}
                                    </Text>
                                    {eligibility.reason === "LOGIN_REQUIRED" ? (
                                        <TouchableOpacity onPress={() => navigation.navigate("Login")} style={styles.reviewLoginBtn}>
                                            <Text style={styles.reviewLoginText}>Login</Text>
                                        </TouchableOpacity>
                                    ) : null}
                                </View>
                            </View>
                        ) : eligibility?.canReview ? (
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

                            <PickedMediaRow
                                items={myReviewMedia}
                                onRemove={(i) => setMyReviewMedia((cur) => cur.filter((_, k) => k !== i))}
                            />
                            <TrackedTouchable
                                trackName="review_add_media_tap"
                                trackParams={{ product_id: productIdText }}
                                style={[styles.addReviewImageBtn, { backgroundColor: colors.background, borderColor: colors.border }]}
                                onPress={pickReviewMedia}
                                disabled={submittingReview}
                            >
                                <Ionicons name="images-outline" size={18} color={colors.textSecondary} />
                                <Text style={[styles.addReviewImageText, { color: colors.textSecondary }]}>
                                    Add Photos / Videos (optional)
                                </Text>
                            </TrackedTouchable>
                            <Text style={[styles.mediaHint, { color: colors.textSecondary }]}>
                                Up to {maxPhotos} photos and {maxVideos} videos (max 50 MB each)
                            </Text>

                            <TrackedTouchable
                                trackName="review_submit_tap"
                                trackParams={{ product_id: productIdText, rating: myRating }}
                                style={[styles.submitReviewButton, submittingReview && { opacity: 0.6 }]}
                                onPress={handleSubmitReview}
                                disabled={submittingReview}
                                activeOpacity={0.7}
                            >
                                <Text style={styles.submitReviewText}>
                                    {submittingReview
                                        ? (myReviewMedia.length ? "Uploading..." : "Submitting...")
                                        : "Submit Review"}
                                </Text>
                            </TrackedTouchable>
                        </View>
                        ) : null}

                        {reviewsLoading ? (
                            <ActivityIndicator size="small" color="#eab308" style={{ marginVertical: 20 }} />
                        ) : productReviews.length > 0 ? (
                            <FlatList
                                data={productReviews.slice(0, 3)}
                                keyExtractor={(item) => item.id.toString()}
                                renderItem={renderReviewItem}
                                scrollEnabled={false}
                                contentContainerStyle={styles.reviewsList}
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
                    <Text style={[styles.bottomPriceText, { color: colors.text }]}>{rupees(product.price * quantity)}</Text>
                    {product.originalPrice && product.originalPrice > product.price && (
                        <Text style={[styles.bottomOriginalPrice, { color: colors.textSecondary }]}>
                            {rupees(product.originalPrice * quantity)}
                        </Text>
                    )}
                </View>
                {outOfStock ? (
                    <View style={[styles.bottomButton, styles.soldOutButton]}>
                        <Ionicons name="close-circle-outline" size={18} color="#6B7280" />
                        <Text style={styles.soldOutText}>Out of stock</Text>
                    </View>
                ) : (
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
                )}
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    scrollContent: {
        paddingTop: 72,
    },
    imageCard: {
        marginHorizontal: 16,
        borderRadius: 24,
        overflow: 'hidden',
        position: 'relative',
        shadowColor: '#0F172A',
        shadowOpacity: 0.06,
        shadowRadius: 12,
        shadowOffset: { width: 0, height: 4 },
        elevation: 2,
    },
    productImage: {
        width: IMAGE_W,
        height: 320,
        backgroundColor: '#FFFFFF',
    },
    discountRibbon: {
        position: 'absolute',
        top: 14,
        left: 14,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        backgroundColor: '#16A34A',
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 999,
    },
    discountRibbonText: {
        color: '#FFFFFF',
        fontSize: 12,
        fontWeight: '800',
    },
    imageCounter: {
        position: 'absolute',
        top: 14,
        right: 14,
        backgroundColor: 'rgba(15,23,42,0.55)',
        paddingHorizontal: 9,
        paddingVertical: 3,
        borderRadius: 999,
    },
    imageCounterText: {
        color: '#FFFFFF',
        fontSize: 11,
        fontWeight: '700',
    },
    dotContainer: {
        position: 'absolute',
        bottom: 12,
        left: 0,
        right: 0,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 6,
    },
    dot: {
        width: 7,
        height: 7,
        borderRadius: 4,
        backgroundColor: '#E5E7EB',
    },
    activeDot: {
        width: 20,
        backgroundColor: '#eab308',
    },
    productInfo: {
        paddingHorizontal: 16,
        paddingTop: 14,
    },
    companyAddress: { borderRadius: 20, marginBottom: 14 },
    card: {
        borderRadius: 20,
        borderWidth: 1,
        padding: 16,
        marginBottom: 14,
        shadowColor: '#0F172A',
        shadowOpacity: 0.05,
        shadowRadius: 10,
        shadowOffset: { width: 0, height: 3 },
        elevation: 1,
    },
    cardTitle: {
        fontSize: 17,
        fontWeight: '700',
        marginBottom: 10,
    },
    metaRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 6,
    },
    brandText: {
        fontSize: 12,
        fontWeight: '800',
        color: '#CA8A04',
        textTransform: 'uppercase',
        letterSpacing: 0.6,
    },
    metaDot: {
        width: 4,
        height: 4,
        borderRadius: 2,
        backgroundColor: '#D1D5DB',
        marginHorizontal: 8,
    },
    categoryChip: {
        backgroundColor: '#F1F5F9',
        borderRadius: 999,
        paddingHorizontal: 9,
        paddingVertical: 3,
    },
    categoryChipText: {
        fontSize: 11,
        fontWeight: '600',
        color: '#475569',
        textTransform: 'capitalize',
    },
    productName: {
        fontSize: 21,
        fontWeight: '800',
        lineHeight: 28,
        marginBottom: 8,
    },
    ratingRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginBottom: 10,
    },
    ratingPill: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 3,
        backgroundColor: '#16A34A',
        borderRadius: 6,
        paddingHorizontal: 7,
        paddingVertical: 2,
    },
    ratingPillText: {
        color: '#FFFFFF',
        fontSize: 12,
        fontWeight: '800',
    },
    ratingCount: {
        fontSize: 13,
    },
    priceRow: {
        flexDirection: 'row',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: 8,
    },
    price: {
        fontSize: 28,
        fontWeight: '800',
    },
    originalPrice: {
        fontSize: 16,
        textDecorationLine: 'line-through',
    },
    offPill: {
        backgroundColor: '#DCFCE7',
        borderRadius: 6,
        paddingHorizontal: 7,
        paddingVertical: 3,
    },
    offPillText: {
        color: '#15803D',
        fontSize: 12,
        fontWeight: '800',
    },
    savingText: {
        color: '#15803D',
        fontSize: 13,
        fontWeight: '700',
        marginTop: 6,
    },
    taxInfo: {
        fontSize: 12,
        marginTop: 4,
    },
    stockRow: {
        flexDirection: 'row',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: 10,
        marginTop: 12,
    },
    stockPill: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        borderRadius: 999,
        paddingHorizontal: 10,
        paddingVertical: 5,
    },
    stockPillIn: {
        backgroundColor: '#ECFDF5',
    },
    stockPillOut: {
        backgroundColor: '#FEF2F2',
    },
    stockPillWait: {
        backgroundColor: '#F3F4F6',
    },
    stockDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: '#10B981',
    },
    stockText: {
        fontSize: 13,
        fontWeight: '700',
    },
    fewLeftText: {
        fontSize: 12,
        fontWeight: '700',
        color: '#C2410C',
    },
    quantityRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginTop: 14,
        paddingTop: 14,
        borderTopWidth: StyleSheet.hairlineWidth,
    },
    quantityLabel: {
        fontSize: 15,
        fontWeight: '700',
    },
    quantitySelector: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderRadius: 12,
        overflow: 'hidden',
    },
    quantityButton: {
        width: 38,
        height: 36,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#FEF9C3',
    },
    quantityButtonDisabled: {
        opacity: 0.45,
    },
    quantityText: {
        minWidth: 40,
        textAlign: 'center',
        fontSize: 16,
        fontWeight: '700',
    },
    trustCard: {
        flexDirection: 'row',
        paddingVertical: 14,
        paddingHorizontal: 8,
    },
    trustItem: {
        flex: 1,
        alignItems: 'center',
        paddingHorizontal: 4,
    },
    trustIcon: {
        width: 38,
        height: 38,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 6,
    },
    trustTitle: {
        fontSize: 12,
        fontWeight: '800',
        marginBottom: 2,
    },
    trustText: {
        fontSize: 10,
        textAlign: 'center',
        lineHeight: 13,
    },
    description: {
        fontSize: 14,
        lineHeight: 22,
    },
    readMoreButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        marginTop: 8,
    },
    readMoreText: {
        fontSize: 13,
        fontWeight: '700',
        color: '#CA8A04',
    },
    specTable: {
        borderWidth: 1,
        borderRadius: 12,
        overflow: 'hidden',
    },
    specRow: {
        flexDirection: 'row',
        paddingHorizontal: 12,
        paddingVertical: 11,
    },
    specRowShade: {
        backgroundColor: '#FAFAF7',
    },
    specKey: {
        flex: 1,
        fontSize: 13,
        fontWeight: '500',
    },
    specValue: {
        flex: 1.3,
        fontSize: 13,
        fontWeight: '700',
        textAlign: 'right',
    },
    relatedSection: {
        marginBottom: 14,
    },
    relatedHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 10,
    },
    relatedSeeAll: {
        fontSize: 13,
        fontWeight: '700',
        color: '#CA8A04',
    },
    relatedList: {
        gap: 12,
        paddingRight: 4,
    },
    relatedCard: {
        width: 150,
        borderRadius: 16,
        borderWidth: 1,
        padding: 10,
    },
    relatedImageBox: {
        height: 110,
        borderRadius: 12,
        backgroundColor: '#FFFFFF',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 8,
        overflow: 'hidden',
    },
    relatedImage: {
        width: '100%',
        height: '100%',
    },
    relatedOff: {
        position: 'absolute',
        top: 6,
        left: 6,
        backgroundColor: '#16A34A',
        borderRadius: 6,
        paddingHorizontal: 6,
        paddingVertical: 2,
    },
    relatedOffText: {
        color: '#FFFFFF',
        fontSize: 10,
        fontWeight: '800',
    },
    relatedName: {
        fontSize: 13,
        fontWeight: '600',
        lineHeight: 17,
        minHeight: 34,
    },
    relatedPriceRow: {
        flexDirection: 'row',
        alignItems: 'baseline',
        gap: 6,
        marginTop: 4,
        marginBottom: 8,
    },
    relatedPrice: {
        fontSize: 15,
        fontWeight: '800',
    },
    relatedMrp: {
        fontSize: 11,
        textDecorationLine: 'line-through',
    },
    relatedAdd: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 2,
        borderWidth: 1.5,
        borderColor: '#EAB308',
        backgroundColor: '#FEF9C3',
        borderRadius: 10,
        paddingVertical: 6,
    },
    relatedAddText: {
        fontSize: 13,
        fontWeight: '800',
        color: '#92400E',
    },
    relatedStepper: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: '#EAB308',
        borderRadius: 10,
        paddingHorizontal: 4,
        paddingVertical: 3,
    },
    relatedStepBtn: {
        width: 28,
        height: 26,
        borderRadius: 8,
        backgroundColor: 'rgba(0,0,0,0.12)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    relatedStepQty: {
        fontSize: 14,
        fontWeight: '800',
        color: '#FFFFFF',
    },
    relatedAddDisabled: {
        borderColor: '#E5E7EB',
        backgroundColor: '#F3F4F6',
    },
    relatedAddDisabledText: {
        fontSize: 12,
        fontWeight: '700',
        color: '#9CA3AF',
    },
    soldOutButton: {
        flex: 1,
        backgroundColor: '#F3F4F6',
        borderWidth: 1,
        borderColor: '#E5E7EB',
    },
    soldOutText: {
        fontSize: 15,
        fontWeight: '700',
        color: '#6B7280',
    },
    container: {
        flex: 1,
        backgroundColor: '#FFFFFF',
    },
    // Keeps the back and heart buttons above the page content, which scrolls under the header
    headerWrapper: {
        zIndex: 20,
        elevation: 20,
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
    imageCarousel: {
        position: 'relative',
        backgroundColor: '#FAFAFA',
        borderBottomWidth: 1,
        borderBottomColor: '#F0F0F5',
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
    priceSection: {
        marginBottom: 8,
    },
    discountPercentage: {
        fontSize: 14,
        color: '#10B981',
        fontWeight: '600',
    },
    stockStatus: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginBottom: 16,
    },
    descriptionSection: {
        marginBottom: 20,
    },
    hlCard: {
        borderRadius: 16,
        borderWidth: 1,
        paddingHorizontal: 14,
        paddingTop: 14,
        paddingBottom: 4,
        marginBottom: 20,
        shadowColor: '#0F172A',
        shadowOpacity: 0.06,
        shadowRadius: 10,
        shadowOffset: { width: 0, height: 4 },
        elevation: 2,
    },
    hlHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 6,
    },
    hlBadge: {
        width: 30,
        height: 30,
        borderRadius: 10,
        backgroundColor: '#FEF9C3',
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 10,
    },
    hlTitle: {
        flex: 1,
        fontSize: 17,
        fontWeight: '700',
    },
    hlCountPill: {
        backgroundColor: '#F1F5F9',
        borderRadius: 999,
        paddingHorizontal: 10,
        paddingVertical: 4,
    },
    hlCountText: {
        fontSize: 11,
        fontWeight: '600',
        color: '#475569',
    },
    hlRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 10,
    },
    hlIconTile: {
        width: 36,
        height: 36,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 12,
    },
    hlText: {
        flex: 1,
        fontSize: 14,
        lineHeight: 20,
        fontWeight: '500',
    },
    hlMoreButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 4,
        paddingVertical: 12,
        borderTopWidth: StyleSheet.hairlineWidth,
    },
    hlMoreText: {
        fontSize: 13,
        fontWeight: '700',
        color: '#CA8A04',
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#1F2937',
        marginBottom: 12,
    },
    quantitySection: {
        marginBottom: 20,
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
    reviewNameRow: {
        flexDirection: 'row',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: 6,
    },
    verifiedBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 3,
        backgroundColor: '#DCFCE7',
        borderRadius: 10,
        paddingHorizontal: 6,
        paddingVertical: 2,
    },
    verifiedText: {
        fontSize: 10,
        fontWeight: '600',
        color: '#15803D',
    },
    replyBox: {
        marginTop: 10,
        backgroundColor: '#FFFBEB',
        borderLeftWidth: 3,
        borderLeftColor: '#F59E0B',
        borderRadius: 8,
        padding: 10,
    },
    replyHead: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        marginBottom: 4,
    },
    replyTitle: {
        fontSize: 12,
        fontWeight: '700',
        color: '#B45309',
    },
    replyText: {
        fontSize: 13,
        color: '#44403C',
        lineHeight: 19,
    },
    reviewLockCard: {
        flexDirection: 'row',
        gap: 10,
        borderWidth: 1,
        borderRadius: 12,
        padding: 14,
        marginBottom: 16,
    },
    reviewLockText: {
        fontSize: 13,
        lineHeight: 19,
    },
    reviewLoginBtn: {
        marginTop: 8,
        alignSelf: 'flex-start',
        backgroundColor: '#eab308',
        borderRadius: 8,
        paddingHorizontal: 16,
        paddingVertical: 6,
    },
    reviewLoginText: {
        color: '#FFFFFF',
        fontWeight: '600',
        fontSize: 13,
    },
    mediaHint: {
        fontSize: 11,
        marginTop: -6,
        marginBottom: 12,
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