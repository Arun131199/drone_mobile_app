import { SafeAreaView } from "react-native-safe-area-context";
import {
    FlatList,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
    Animated,
    Dimensions,
    Image,
    ActivityIndicator,
    Alert,
    AppState,
    RefreshControl,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useState, useRef, useEffect, useCallback } from "react";
import ServiceCard from "../components/cards/ServiceCard";
import { getAllCourses, getCourseById } from "../service/courseApi";
import { mapCourseToUI } from "../utils/courseMapper";
import ProductCard from "../components/cards/ProductCard";
import NewArrivalsBanner from "../components/banner/NewArrivalsBanner";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { useDispatch, useSelector } from "react-redux";
import CourseCard from "../components/cards/CourseCard";
import { useTheme } from "../contexts/ThemeContext";
import { globalSearch } from "../service/searchApi";
import { getProductById } from "../service/productApi";
import { getServiceById } from "../service/serviceApi";
import { getAllServices } from "../service/serviceApi";
import { mapServiceToUI } from "../utils/serviceMapper";
import { getAllProducts, getNewArrivals } from "../service/productApi";
import { useSpeechRecognitionEvent } from "expo-speech-recognition";
import { requestSpeechPermissions, startListening, stopListening } from "../utils/voiceSearch";
import NotificationModal from "../components/NotificationModal";
import { syncNotifications, getNotifications, getUnreadCount, markAllAsRead, clearNotifications } from "../service/notificationCenter";
import TrackedTouchable from "../components/TrackedTouchable";
import { Analytics } from "../service/analytics";
import TestBannerCard from "../components/cards/TestBannerCard";
import { sortCoursesByDisplayOrder } from "../utils/courseUtils";
import { toggleWishlist } from "../redux/wishlistSlice";

const { width } = Dimensions.get('window');

const clip = (value) => String(value ?? "").slice(0, 100);

const mapProduct = (p) => {
    const hasDiscount = p.discountPrice != null && p.discountPrice < p.price;
    return {
        id: p.id,
        productId: p.productId,
        productName: p.productName,
        price: hasDiscount ? p.discountPrice : p.price,
        originalPrice: hasDiscount ? p.price : undefined,
        discount: hasDiscount ? Math.round(((p.price - p.discountPrice) / p.price) * 100) : 0,
        rating: p.averageRating || 0,
        images: p.mainImage ? [p.mainImage, ...(p.images || [])] : (p.images || []),
        primaryImage: p.mainImage,
        category: p.category,
        brand: p.brand,
        inStock: p.inStock,
        stock: p.stock,
        description: p.description,
        specifications: p.specifications || {},
        raw: p,
    };
};

export default function HomeScreen() {
    const [search, setSearch] = useState("");
    const [_showCategories, _setShowCategories] = useState(false);
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const slideAnim = useRef(new Animated.Value(30)).current;
    const [getServiceData, setServiceData] = useState([])
    const [productsLoading, setProductsLoading] = useState(true);
    const navigation = useNavigation()
    const [getCourseData, setCourseData] = useState([])
    const [_coursesLoading, setCoursesLoading] = useState(true);
    const [services, setServices] = useState([]);
    const [servicesLoading, setServicesLoading] = useState(true);
    const [newArrivals, setNewArrivals] = useState([]);
    const [newArrivalsLoading, setNewArrivalsLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [isListening, setIsListening] = useState(false);
    const { isDark, colors } = useTheme();
    const [notificationModalVisible, setNotificationModalVisible] = useState(false);
    const [notifications, setNotifications] = useState([]);
    const [notificationsLoading, setNotificationsLoading] = useState(false);
    const [unreadCount, setUnreadCount] = useState(0);
    const [searchResults, setSearchResults] = useState([]);
    const [searchLoading, setSearchLoading] = useState(false);
    const [showSearchResults, setShowSearchResults] = useState(false);
    const [showTestSlide, setShowTestSlide] = useState(true);
    const [activePromoIndex, setActivePromoIndex] = useState(0);
    const promoCarouselRef = useRef(null);
    const user = useSelector(
        state => state.auth.user
    )

    const wishlistItems = useSelector((state) => state.wishlist.items || []);
    useSpeechRecognitionEvent("start", () => {
        setIsListening(true);
        setTimeout(() => {
            stopListening();
        }, 12000);
    });

    useSpeechRecognitionEvent("end", () => setIsListening(false));

    useSpeechRecognitionEvent("result", (event) => {
        const transcript = event.results?.[0]?.transcript;
        if (transcript && event.isFinal) {
            setSearch(transcript);
        }
    });

    useSpeechRecognitionEvent("error", (event) => {
        setIsListening(false);
    });

    const dispatch = useDispatch()

    const handleVoiceSearch = async () => {
        if (isListening) {
            stopListening();
            setIsListening(false);
            return;
        }

        const granted = await requestSpeechPermissions();
        if (!granted) {
            Analytics.logEvent("voice_search_permission_denied");
            Alert.alert(
                "Not Available",
                "Voice search needs the app's development build. It'll work once that's installed — for now please type your search."
            );
            return;
        }
        startListening();
    };

    const loadUnreadCount = useCallback(async () => {
        if (!user?.id) return;
        try {
            await syncNotifications(user.id);
            const count = await getUnreadCount();
            setUnreadCount(count);
        } catch (error) {
            console.error("Home notifications loading error:", error);
        }
    }, [user?.id]);

    useEffect(() => {
        loadUnreadCount();
    }, [loadUnreadCount]);

    useEffect(() => {
        Animated.parallel([
            Animated.timing(fadeAnim, {
                toValue: 1,
                duration: 800,
                useNativeDriver: true,
            }),
            Animated.spring(slideAnim, {
                toValue: 0,
                tension: 50,
                friction: 7,
                useNativeDriver: true,
            }),
        ]).start();
    }, []);

    useEffect(() => {
        if (!search || search.trim().length < 2) {
            setSearchResults([]);
            setShowSearchResults(false);
            return;
        }

        const timer = setTimeout(async () => {
            setSearchLoading(true);
            const term = search.trim();
            try {
                const results = await globalSearch(term);
                setSearchResults(results);
                setShowSearchResults(true);
                Analytics.logSearch(clip(term));
                if (!results || results.length === 0) {
                    Analytics.logEvent("search_no_results", { search_term: clip(term) });
                }
            } catch {
            } finally {
                setSearchLoading(false);
            }
        }, 500);

        return () => clearTimeout(timer);
    }, [search]);

    const handleSearchResultPress = async (item) => {
        setShowSearchResults(false);
        setSearch("");

        Analytics.logEvent("search_result_tap", {
            result_type: clip(item.type),
            result_id: String(item.id),
        });

        try {
            if (item.type === "PRODUCT") {
                const product = await getProductById(item.id, user?.id);
                if (product) {
                    navigation.navigate("StoreDetail", { product: mapProduct(product) });
                }
            } else if (item.type === "SERVICE") {
                const service = await getServiceById(item.id);
                if (service) {
                    navigation.navigate("ServiceDetail", { service: mapServiceToUI(service) });
                }
            } else if (item.type === "COURSE") {
                const course = await getCourseById(item.id, user?.id);
                if (course) {
                    navigation.navigate("CourseView", { data: mapCourseToUI(course) });
                }
            }
        } catch (error) {
            Alert.alert("Error", error?.message || "Could not open this item. Please try again.");
        }
    };

    const handleOpenNotifications = async () => {
        setNotificationModalVisible(true);
        setNotificationsLoading(true);
        try {
            await syncNotifications(user?.id);
            const list = await getNotifications();
            setNotifications(list);
            await markAllAsRead();
            setUnreadCount(0);
        } catch {
        } finally {
            setNotificationsLoading(false);
        }
    };

    const handleClearNotifications = async () => {
        await clearNotifications();
        setNotifications([]);
    };

    const loadServices = useCallback(async () => {
        setServicesLoading(true);
        try {
            const data = await getAllServices();
            setServices(data.map(mapServiceToUI));
        } catch (error) {
            console.error("Home services loading error:", error);
        } finally {
            setServicesLoading(false);
        }
    }, []);

    useEffect(() => {
        loadServices();
    }, [loadServices]);

    const handleBookNow = async () => {
        const findRemotePilotCourse = (courses) =>
            courses.find((course) =>
                /remote\s+pilot/i.test(
                    `${course?.courseName || ""} ${course?.primaryTitle || ""}`
                )
            );

        let course = findRemotePilotCourse(getCourseData);
        if (!course) {
            try {
                const courses = await getAllCourses(user?.id);
                course = findRemotePilotCourse(courses.map(mapCourseToUI));
            } catch (error) {
                Alert.alert(
                    "Course Unavailable",
                    error?.response?.data?.message || error?.message || "Unable to load the Remote Pilot Training course."
                );
                return;
            }
        }

        if (!course) {
            Alert.alert("Course Unavailable", "Remote Pilot Training could not be found.");
            return;
        }

        navigation.navigate("CourseView", { data: course });
    };

    const loadProducts = useCallback(async () => {
        setProductsLoading(true);
        try {
            const data = await getAllProducts();
            setServiceData(data.map(mapProduct));
        } catch (error) {
            Alert.alert(
                "Product Refresh Failed",
                error?.response?.data?.message || error?.message || "Unable to refresh products."
            );
        } finally {
            setProductsLoading(false);
        }
    }, []);

    useFocusEffect(
        useCallback(() => {
            loadProducts();

            const appStateSubscription = AppState.addEventListener("change", (state) => {
                if (state === "active") {
                    loadProducts();
                }
            });

            return () => appStateSubscription.remove();
        }, [loadProducts])
    );

    const loadCourses = useCallback(async () => {
        setCoursesLoading(true);
        try {
            const data = await getAllCourses(user?.id);
            const sortedCourses = [...data].sort(
                (a, b) =>
                    (a.displayOrder ?? 999999) -
                    (b.displayOrder ?? 999999)
            );
            setCourseData(sortedCourses.map(mapCourseToUI));
        } catch (error) {
            console.error("Home courses loading error:", error);
        } finally {
            setCoursesLoading(false);
        }
    }, [user?.id]);

    useEffect(() => {
        loadCourses();
    }, [loadCourses]);

    const loadNewArrivals = useCallback(async () => {
        setNewArrivalsLoading(true);
        try {
            const data = await getNewArrivals(user?.id);
            setNewArrivals(data.map((p) => ({
                id: p.id,
                productName: p.productName,
                category: p.category,
                price: `₹${Number(p.discountPrice ?? p.price).toLocaleString("en-IN")}`,
                primaryImage: p.mainImage,
                rating: p.averageRating || 0,
                raw: p,
            })));
        } catch (error) {
            console.error("Home new arrivals loading error:", error);
        } finally {
            setNewArrivalsLoading(false);
        }
    }, [user?.id]);

    useEffect(() => {
        loadNewArrivals();
    }, [loadNewArrivals]);

    const onRefresh = useCallback(async () => {
        Analytics.logEvent("home_pull_to_refresh");
        setRefreshing(true);
        try {
            await Promise.all([
                loadProducts(),
                loadServices(),
                loadCourses(),
                loadNewArrivals(),
                loadUnreadCount(),
            ]);
        } finally {
            setRefreshing(false);
        }
    }, [loadProducts, loadServices, loadCourses, loadNewArrivals, loadUnreadCount]);

    useEffect(() => {
        if (!showTestSlide) {
            setActivePromoIndex(0);
            promoCarouselRef.current?.scrollToOffset({ offset: 0, animated: false });
        }
    }, [showTestSlide]);

    useEffect(() => {
        if (!showTestSlide) return undefined;

        const interval = setInterval(() => {
            const nextIndex = activePromoIndex === 0 ? 1 : 0;
            promoCarouselRef.current?.scrollToOffset({
                offset: nextIndex * width,
                animated: true,
            });
            setActivePromoIndex(nextIndex);
        }, 4000);

        return () => clearInterval(interval);
    }, [activePromoIndex, showTestSlide]);


    return (
        <SafeAreaView
            edges={["top", "left", "right"]}
            style={[styles.container, { backgroundColor: colors.background }]}
        >
            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.scrollContent}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={onRefresh}
                        tintColor="#eab308"
                        colors={["#eab308"]}
                    />
                }
            >
                {/* Header */}
                <Animated.View
                    style={[
                        styles.header,
                        {
                            opacity: fadeAnim,
                            transform: [{ translateY: slideAnim }]
                        }
                    ]}
                >
                    <View>
                        <Text style={[styles.greeting, { color: colors.textSecondary }]}>Hello, 👋</Text>
                        <Text style={[styles.userName, { color: colors.text }]}>{user?.name || `User`}</Text>
                    </View>
                    <View style={styles.headerActions}>
                        <TrackedTouchable
                            trackName="home_notifications_tap"
                            trackParams={{ unread: unreadCount }}
                            style={styles.notificationButton}
                            onPress={handleOpenNotifications}
                        >
                            {unreadCount > 0 && (
                                <View style={[styles.notificationBadge, { borderColor: colors.background }]}>
                                    <Text style={styles.notificationBadgeText}>{unreadCount > 9 ? "9+" : unreadCount}</Text>
                                </View>
                            )}
                            <Ionicons name="notifications-outline" size={24} color={colors.text} />
                        </TrackedTouchable>
                        <TrackedTouchable
                            trackName="home_profile_tap"
                            trackParams={{ logged_in: user ? 1 : 0 }}
                            style={styles.profileButton}
                            onPress={() => {
                                navigation.navigate(user ? "Profile" : "Login")
                            }}
                        >
                            <View style={styles.profilePlaceholder}>
                                {
                                    user?.profileImage ? (
                                        <Image
                                            source={{ uri: user.profileImage }}
                                            style={{
                                                width: 40,
                                                height: 40,
                                                borderRadius: 100
                                            }}
                                        />
                                    ) : user?.name ? (
                                        <Text style={{ color: '#FFFFFF', fontWeight: '700' }}>
                                            {user.name.slice(0, 2)}
                                        </Text>
                                    ) : (
                                        <Ionicons name="person" size={20} color="#FFFFFF" />
                                    )
                                }
                            </View>
                        </TrackedTouchable>
                    </View>
                </Animated.View>

                {/* Search Bar */}
                <Animated.View
                    style={[
                        styles.searchContainer,
                        { backgroundColor: colors.card, borderColor: colors.border },
                        {
                            opacity: fadeAnim,
                            transform: [{ translateY: slideAnim }]
                        }
                    ]}
                >
                    <Ionicons name="search" size={22} color={colors.textSecondary} />
                    <TextInput
                        placeholder="Search products, services..."
                        placeholderTextColor={colors.textSecondary}
                        style={[styles.searchInput, { color: colors.text }]}
                        value={search}
                        onChangeText={setSearch}
                        returnKeyType="search"
                    />
                    <TrackedTouchable
                        trackName="voice_search_tap"
                        style={styles.voiceButton}
                        onPress={handleVoiceSearch}
                    >
                        <Ionicons
                            name={isListening ? "mic" : "mic-outline"}
                            size={22}
                            color={isListening ? "#EF4444" : "#eab308"}
                        />
                    </TrackedTouchable>
                </Animated.View>

                {showSearchResults && (
                    <View style={[styles.searchResultsContainer, { backgroundColor: colors.card, borderColor: colors.border }]}>
                        {searchLoading ? (
                            <ActivityIndicator size="small" color="#eab308" style={{ paddingVertical: 20 }} />
                        ) : searchResults.length > 0 ? (
                            searchResults.map((item, index) => (
                                <TrackedTouchable
                                    key={`${item.type}-${item.id}-${index}`}
                                    style={[styles.searchResultItem, { borderBottomColor: colors.border }]}
                                    onPress={() => handleSearchResultPress(item)}
                                >
                                    <Image
                                        source={item.image ? { uri: item.image } : undefined}
                                        style={styles.searchResultImage}
                                    />
                                    <View style={{ flex: 1, marginLeft: 12 }}>
                                        <Text style={[styles.searchResultTitle, { color: colors.text }]} numberOfLines={1}>
                                            {item.title}
                                        </Text>
                                        <Text style={[styles.searchResultSubtitle, { color: colors.textSecondary }]}>
                                            {item.type} {item.subtitle ? `· ${item.subtitle}` : ""}
                                        </Text>
                                    </View>
                                    {item.price && (
                                        <Text style={styles.searchResultPrice}>{item.price}</Text>
                                    )}
                                </TrackedTouchable>
                            ))
                        ) : (
                            <Text style={{ textAlign: 'center', padding: 20, color: colors.textSecondary }}>
                                No results found
                            </Text>
                        )}
                    </View>
                )}


                {/* Hero and test cards */}
                <Animated.View
                    style={[
                        styles.promoCarousel,
                        {
                            opacity: fadeAnim,
                            transform: [{ translateY: slideAnim }]
                        }
                    ]}
                >
                    <FlatList
                        ref={promoCarouselRef}
                        horizontal
                        pagingEnabled
                        data={showTestSlide ? ["hero", "test"] : ["hero"]}
                        keyExtractor={(item) => item}
                        showsHorizontalScrollIndicator={false}
                        onMomentumScrollEnd={(event) => {
                            setActivePromoIndex(
                                Math.round(event.nativeEvent.contentOffset.x / width)
                            );
                        }}
                        renderItem={({ item }) => (
                            <View style={[styles.promoSlide, { width }]}>
                                {item === "hero" ? (
                                    <View style={[styles.heroCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                                        <View style={styles.heroBackground}>
                                            <View style={[styles.heroGradient, isDark && { opacity: 0.15 }]} />
                                        </View>

                                        <View style={styles.heroContent}>
                                            <View style={styles.textContainer}>
                                                <View style={styles.heroBadge}>
                                                    <Text style={styles.heroBadgeText}>🚀 New Program</Text>
                                                </View>
                                                <Text style={[styles.cardTitle, { color: colors.text }]}>
                                                    Become a Certified Drone Pilot
                                                </Text>
                                                <Text style={[styles.cardDescription, { color: colors.textSecondary }]}>
                                                    Join our comprehensive training program and start your career in the drone industry today.
                                                </Text>
                                                <TrackedTouchable
                                                    trackName="hero_register_now_tap"
                                                    style={styles.registerButton}
                                                    activeOpacity={0.8}
                                                    onPress={() => handleBookNow()}
                                                >
                                                    <Text style={styles.registerButtonText}>Register Now</Text>
                                                    <Ionicons name="arrow-forward" size={18} color="#FFFFFF" />
                                                </TrackedTouchable>
                                            </View>
                                            <View style={styles.imageContainer}>
                                                <View style={[styles.iconCircle, isDark && { backgroundColor: 'rgba(234,179,8,0.15)' }]}>
                                                    <Ionicons name="airplane" size={60} color="#eab308" />
                                                </View>
                                            </View>
                                        </View>
                                    </View>
                                ) : (
                                    <TestBannerCard onVisibilityChange={setShowTestSlide} />
                                )}
                            </View>
                        )}
                    />
                    {showTestSlide && (
                        <View style={styles.promoPagination}>
                            {[0, 1].map((index) => (
                                <View
                                    key={index}
                                    style={[
                                        styles.promoDot,
                                        index === activePromoIndex && styles.promoDotActive,
                                    ]}
                                />
                            ))}
                        </View>
                    )}
                </Animated.View>

                {/* Services Section */}
                <Animated.View
                    style={[
                        styles.section,
                        {
                            opacity: fadeAnim,
                            transform: [{ translateY: slideAnim }]
                        }
                    ]}
                >
                    <View style={styles.sectionHeader}>
                        <View>
                            <Text style={[styles.sectionTitle, { color: colors.text }]}>Popular Services</Text>
                            <Text style={[styles.sectionSubtitle, { color: colors.textSecondary }]}>Find the best services for you</Text>
                        </View>
                        <TrackedTouchable
                            trackName="services_see_all_tap"
                            style={styles.seeAllButton}
                            onPress={() => navigation.navigate("Service")}
                        >
                            <Text style={styles.seeAllText}>See All</Text>
                            <Ionicons name="chevron-forward" size={16} color="#eab308" />
                        </TrackedTouchable>
                    </View>

                    {servicesLoading && (
                        <View style={{ paddingVertical: 20, alignItems: 'center' }}>
                            <ActivityIndicator size="small" color="#eab308" />
                        </View>
                    )}
                    <FlatList
                        horizontal
                        data={services}
                        showsHorizontalScrollIndicator={false}
                        keyExtractor={(item) => item.id.toString()}
                        contentContainerStyle={styles.servicesList}
                        renderItem={({ item }) => (
                            <ServiceCard
                                title={item.service_name}
                                image={item.primaryImageUrl}
                                bgColor={item.bgColor}
                                buttonColor={item.buttonColor}
                                onPress={() => {
                                    Analytics.logButton("service_card_tap", {
                                        section: "popular_services",
                                        item_id: String(item.id),
                                        item_name: clip(item.service_name),
                                    });
                                    navigation.navigate("ServiceDetail", {
                                        service: item,
                                    });
                                }}
                                description={item.description}
                                rating={item.rating}
                                reviewCount={item.reviewCount}
                                price={item.price}
                                item={item}
                            />
                        )}
                    />
                </Animated.View>


                <Animated.View style={styles.sectionContainer}>
                    {/* Header Section */}
                    <View style={styles.headerContainer}>
                        <View>
                            <Text style={[styles.sectionTitle, { color: colors.text }]}>Popular Products</Text>
                            <Text style={[styles.sectionSubtitle, { color: colors.textSecondary }]}>Find the best products for you</Text>
                        </View>
                        <TrackedTouchable
                            trackName="products_view_all_tap"
                            style={[styles.viewAllButton, isDark && { backgroundColor: 'rgba(234,179,8,0.12)' }]}
                            onPress={() => navigation.navigate("Store")}
                            activeOpacity={0.7}
                        >
                            <Text style={styles.viewAllText}>View All</Text>
                            <Ionicons name="chevron-forward" size={16} color="#eab308" />
                        </TrackedTouchable>
                    </View>

                    {/* Products List */}
                    <View style={styles.listWrapper}>
                        {productsLoading && (
                            <View style={{ paddingVertical: 20, alignItems: 'center' }}>
                                <ActivityIndicator size="small" color="#eab308" />
                            </View>
                        )}
                        <FlatList
                            horizontal
                            data={getServiceData}
                            showsHorizontalScrollIndicator={false}
                            keyExtractor={(item) => item.id.toString()}
                            renderItem={({ item }) => (
                                <ProductCard
                                    productName={item.productName}
                                    category={item.category}
                                    price={item.price}
                                    rating={item.rating}
                                    primaryImage={item.primaryImage}
                                    description={item.description}
                                    keyFeature={item.keyFeature}
                                    slug={item.slug}
                                    featured={false}
                                    compact
                                    onPress={() => {
                                        Analytics.logButton("product_card_tap", {
                                            section: "popular_products",
                                            item_id: String(item.id),
                                            item_name: clip(item.productName),
                                        });
                                        navigation.navigate("StoreDetail", { product: item });
                                    }}
                                    item={item}
                                />
                            )}
                            contentContainerStyle={styles.listContent}
                            snapToAlignment="start"
                            decelerationRate="fast"
                        />
                    </View>
                </Animated.View>

                <Animated.View style={styles.sectionContainer}>
                    <View style={styles.headerContainer}>
                        <View>
                            <Text style={[styles.sectionTitle, { color: colors.text }]}>Popular Courses</Text>
                            <Text style={[styles.sectionSubtitle, { color: colors.textSecondary }]}>Find the best courses for you</Text>
                        </View>
                        <TrackedTouchable
                            trackName="courses_view_all_tap"
                            style={[styles.viewAllButton, isDark && { backgroundColor: 'rgba(234,179,8,0.12)' }]}
                            onPress={() => navigation.navigate("Courses")}
                            activeOpacity={0.7}
                        >
                            <Text style={styles.viewAllText}>View All</Text>
                            <Ionicons name="chevron-forward" size={16} color="#eab308" />
                        </TrackedTouchable>
                    </View>
                    <View style={styles.listWrapper}>
                        <FlatList
                            horizontal
                            data={getCourseData}
                            showsHorizontalScrollIndicator={false}
                            keyExtractor={(item) => item.id.toString()}
                            renderItem={({ item }) => (
                                <CourseCard
                                    item={item}
                                    courseName={item?.courseName}
                                    cardImage={item?.cardImage}
                                    primaryTitle={item?.primaryTitle}
                                    price={`${item?.price}`}
                                    rating={item?.ratings || 4.5}
                                    students={item?.students}
                                    duration={item?.duration || "4 weeks"}
                                    isFeatured={item?.isFeatured || false}
                                    isWishlisted={wishlistItems.some((w) => w.id === item.id && w.type === "course")}
                                    isHorizontal={true}
                                    onWishList={(selectedItem) => {
                                        if (selectedItem) {
                                            Analytics.logButton("wishlist_toggle", {
                                                section: "popular_courses",
                                                item_type: "course",
                                                item_id: String(selectedItem.id),
                                            });
                                            if (!user?.id || !selectedItem?.id) return;
                                            dispatch(toggleWishlist({ userId: user.id, itemId: selectedItem.id, itemType: "course" }))
                                        }
                                    }}
                                    onPress={() => {
                                        Analytics.logButton("course_card_tap", {
                                            section: "popular_courses",
                                            item_id: String(item.id),
                                            item_name: clip(item?.courseName),
                                        });
                                        navigation.navigate("CourseView", { data: item });
                                    }}
                                />
                            )}
                        />
                    </View>
                </Animated.View>

                {!newArrivalsLoading && newArrivals.length > 0 && (
                    <View style={{ flex: 1, backgroundColor: colors.background }}>
                        <NewArrivalsBanner
                            data={newArrivals}
                            onProductPress={(item) => {
                                Analytics.logButton("new_arrival_tap", {
                                    section: "new_arrivals",
                                    item_id: String(item.id),
                                    item_name: clip(item.productName),
                                });
                                navigation.navigate("StoreDetail", { product: mapProduct(item.raw) });
                            }}
                            autoPlay={true}
                            autoPlayInterval={3000}
                            showDots={true}
                            showArrow={true}
                        />
                    </View>
                )}
                <Animated.View
                    style={[
                        styles.quickActions,
                        {
                            opacity: fadeAnim,
                            transform: [{ translateY: slideAnim }]
                        }
                    ]}
                >
                    <View style={styles.quickActionsHeader}>
                        <Text style={[styles.sectionTitle, { color: colors.text }]}>Quick Actions</Text>
                    </View>
                    <View style={styles.quickActionsGrid}>
                        <TrackedTouchable
                            trackName="quick_book_appointment_tap"
                            style={styles.quickActionItem}
                            onPress={() => navigation.navigate("BookAppointment")}
                        >
                            <View style={[styles.quickActionIcon, { backgroundColor: isDark ? 'rgba(99,102,241,0.15)' : '#EEF2FF' }]}>
                                <Ionicons name="calendar" size={24} color="#eab308" />
                            </View>
                            <Text style={[styles.quickActionText, { color: colors.textSecondary }]}>Book Appointment</Text>
                        </TrackedTouchable>
                        <TrackedTouchable
                            trackName="quick_track_order_tap"
                            style={styles.quickActionItem}
                            onPress={() => navigation.navigate("TrackOrders")}
                        >
                            <View style={[styles.quickActionIcon, { backgroundColor: isDark ? 'rgba(245,158,11,0.15)' : '#FEF3C7' }]}>
                                <Ionicons name="time" size={24} color="#F59E0B" />
                            </View>
                            <Text style={[styles.quickActionText, { color: colors.textSecondary }]}>Track Order</Text>
                        </TrackedTouchable>
                        <TrackedTouchable
                            trackName="quick_support_tap"
                            style={styles.quickActionItem}
                            onPress={() => navigation.navigate("Support")}
                        >
                            <View style={[styles.quickActionIcon, { backgroundColor: isDark ? 'rgba(16,185,129,0.15)' : '#D1FAE5' }]}>
                                <Ionicons name="chatbubbles" size={24} color="#10B981" />
                            </View>
                            <Text style={[styles.quickActionText, { color: colors.textSecondary }]}>Support</Text>
                        </TrackedTouchable>
                    </View>
                </Animated.View>
                <NotificationModal
                    visible={notificationModalVisible}
                    onClose={() => setNotificationModalVisible(false)}
                    notifications={notifications}
                    loading={notificationsLoading}
                    onClear={handleClearNotifications}
                />
            </ScrollView>
        </SafeAreaView>
    );
}


const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F8FAFC',
    },

    scrollContent: {
        paddingBottom: 20,
    },

    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingTop: 10,
        paddingBottom: 15,
    },

    greeting: {
        fontSize: 14,
        color: '#6B7280',
        fontWeight: '500',
    },

    userName: {
        fontSize: 24,
        fontWeight: '700',
        color: '#1F2937',
        marginTop: 2,
    },

    headerActions: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },

    notificationButton: {
        position: 'relative',
        padding: 8,
    },

    notificationBadge: {
        position: 'absolute',
        top: 4,
        right: 4,
        backgroundColor: '#EF4444',
        borderRadius: 10,
        width: 18,
        height: 18,
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 1,
        borderWidth: 2,
        borderColor: '#F8FAFC',
    },

    notificationBadgeText: {
        color: '#FFFFFF',
        fontSize: 10,
        fontWeight: '700',
    },

    profileButton: {
        padding: 4,
    },

    profilePlaceholder: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#eab308',
        justifyContent: 'center',
        alignItems: 'center',
    },

    profileInitial: {
        color: '#FFFFFF',
        fontSize: 18,
        fontWeight: '700',
    },

    searchContainer: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#FFFFFF",
        marginHorizontal: 20,
        marginTop: 5,
        paddingHorizontal: 16,
        borderRadius: 16,
        height: 54,
        shadowColor: "#000",
        shadowOpacity: 0.04,
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowRadius: 8,
        elevation: 2,
        borderWidth: 1,
        borderColor: '#F1F5F9',
    },

    searchInput: {
        flex: 1,
        marginHorizontal: 12,
        fontSize: 16,
        color: '#1F2937',
        fontWeight: '400',
    },

    voiceButton: {
        padding: 8,
    },

    promoCarousel: {
        marginTop: 20,
        marginBottom: 20,
    },

    promoSlide: {
        justifyContent: "center",
    },

    promoPagination: {
        flexDirection: "row",
        justifyContent: "center",
        alignItems: "center",
        marginTop: 12,
    },

    promoDot: {
        width: 7,
        height: 7,
        borderRadius: 4,
        marginHorizontal: 4,
        backgroundColor: "#CBD5E1",
    },

    promoDotActive: {
        width: 20,
        backgroundColor: "#eab308",
    },

    heroCard: {
        backgroundColor: '#FFFFFF',
        minHeight: 250,
        marginHorizontal: 20,
        borderRadius: 24,
        padding: 20,
        position: 'relative',
        overflow: 'hidden',
        shadowColor: "#000",
        shadowOpacity: 0.06,
        shadowOffset: {
            width: 0,
            height: 4,
        },
        shadowRadius: 12,
        elevation: 4,
        borderWidth: 1,
        borderColor: '#F1F5F9',
    },

    heroBackground: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
    },

    heroGradient: {
        position: 'absolute',
        top: -100,
        right: -100,
        width: 200,
        height: 200,
        borderRadius: 100,
        backgroundColor: '#EEF2FF',
        opacity: 0.5,
    },

    heroContent: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },

    textContainer: {
        flex: 1,
        marginRight: 15,
    },

    heroBadge: {
        alignSelf: 'flex-start',
        backgroundColor: '#FEF3C7',
        paddingHorizontal: 12,
        paddingVertical: 4,
        borderRadius: 20,
        marginBottom: 10,
    },

    heroBadgeText: {
        fontSize: 12,
        fontWeight: '600',
        color: '#F59E0B',
    },

    cardTitle: {
        fontSize: 20,
        fontWeight: '700',
        color: '#1F2937',
        lineHeight: 28,
    },

    cardDescription: {
        marginTop: 8,
        fontSize: 14,
        color: '#6B7280',
        lineHeight: 20,
    },

    registerButton: {
        marginTop: 16,
        backgroundColor: '#eab308',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 24,
        paddingVertical: 14,
        borderRadius: 14,
        gap: 8,
        alignSelf: 'flex-start',
        shadowColor: '#eab308',
        shadowOpacity: 0.3,
        shadowOffset: {
            width: 0,
            height: 4,
        },
        shadowRadius: 12,
        elevation: 4,
    },

    registerButtonText: {
        color: '#FFFFFF',
        fontWeight: '700',
        fontSize: 15,
    },

    imageContainer: {
        justifyContent: 'center',
        alignItems: 'center',
    },

    iconCircle: {
        width: 100,
        height: 100,
        borderRadius: 50,
        backgroundColor: '#EEF2FF',
        justifyContent: 'center',
        alignItems: 'center',
    },

    section: {
        marginTop: 30,
        paddingHorizontal: 20,
    },

    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 0,
    },

    sectionTitle: {
        fontSize: 22,
        fontWeight: '700',
        color: '#1F2937',
    },

    sectionSubtitle: {
        fontSize: 14,
        color: '#6B7280',
        marginTop: 2,
    },

    seeAllButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },

    seeAllText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#eab308',
    },

    servicesList: {
        paddingHorizontal: 0,
        paddingTop: 15,
        paddingBottom: 10,
    },

    quickActions: {
        marginTop: 30,
        paddingHorizontal: 20,
    },

    quickActionsHeader: {
        paddingHorizontal: 0,
        marginBottom: 15,
    },

    quickActionsGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 12,
        justifyContent: 'space-between',
    },

    quickActionItem: {
        width: (width - 52) / 4,
        alignItems: 'center',
        gap: 8,
    },

    quickActionIcon: {
        width: 56,
        height: 56,
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
    },

    quickActionText: {
        fontSize: 11,
        fontWeight: '500',
        color: '#6B7280',
        textAlign: 'center',
    },

    bottomSpacing: {
        height: 30,
    },

    sectionContainer: {
        marginTop: 20,
        paddingHorizontal: 16,
    },

    headerContainer: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: 16,
    },

    viewAllButton: {
        flexDirection: "row",
        alignItems: "center",
        gap: 4,
        paddingVertical: 8,
        paddingHorizontal: 12,
        backgroundColor: "#EEF2FF",
        borderRadius: 20,
    },

    viewAllText: {
        color: "#eab308",
        fontSize: 14,
        fontWeight: "600",
    },

    listWrapper: {
        marginHorizontal: -16,
        paddingHorizontal: 16,
    },

    listContent: {
        paddingRight: 16,
        gap: 12,
    },

    searchResultsContainer: {
        marginHorizontal: 20,
        marginTop: 4,
        borderRadius: 14,
        borderWidth: 1,
        maxHeight: 320,
        overflow: 'hidden',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 10,
        elevation: 4,
    },
    searchResultItem: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 12,
        borderBottomWidth: 1,
    },
    searchResultImage: {
        width: 44,
        height: 44,
        borderRadius: 8,
        backgroundColor: '#F3F4F6',
    },
    searchResultTitle: {
        fontSize: 14,
        fontWeight: '600',
    },
    searchResultSubtitle: {
        fontSize: 12,
        marginTop: 2,
    },
    searchResultPrice: {
        fontSize: 13,
        fontWeight: '700',
        color: '#eab308',
    },
});
