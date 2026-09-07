import { SafeAreaView } from "react-native-safe-area-context";
import {
    FlatList,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
    Animated,
    Dimensions,
    Image,
    ActivityIndicator
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useState, useRef, useEffect } from "react";
import ServiceCard from "../components/cards/ServiceCard";
import { getAllCourses } from "../service/courseApi";
import { mapCourseToUI } from "../utils/courseMapper";
import ProductCard from "../components/cards/ProductCard";
import NewArrivalsBanner from "../components/banner/NewArrivalsBanner";
import { newArrivalsData } from "../utils/newArrivalsData";
import { useNavigation } from "@react-navigation/native";
import { useDispatch, useSelector } from "react-redux";
import { courseData } from "../utils/data/courseDatas";
import CourseCard from "../components/cards/CourseCard";
import { toggleWishlistItem } from "../redux/wishlistSlice";

const { width } = Dimensions.get('window');
import { getAllServices } from "../service/serviceApi";
import { mapServiceToUI } from "../utils/serviceMapper";
import { getAllProducts } from "../service/productApi";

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
    const [_showCategories, setShowCategories] = useState(false);
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const slideAnim = useRef(new Animated.Value(30)).current;
    const [getServiceData, setServiceData] = useState([])
    const [productsLoading, setProductsLoading] = useState(true);
    const navigation = useNavigation()
    const [getCourseData, setCourseData] = useState([])
    const [coursesLoading, setCoursesLoading] = useState(true);
    const [services, setServices] = useState([]);
    const [servicesLoading, setServicesLoading] = useState(true);


    const user = useSelector(
        state => state.auth.user
    )

    const dispatch = useDispatch()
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
        const loadServices = async () => {
            setServicesLoading(true);
            try {
                const data = await getAllServices();
                setServices(data.map(mapServiceToUI));
            } catch (error) {
                console.log("Failed to load services", error);
            } finally {
                setServicesLoading(false);
            }
        };
        loadServices();
    }, []);

    useEffect(() => {
        const loadProducts = async () => {
            setProductsLoading(true);
            try {
                const data = await getAllProducts();
                setServiceData(data.map(mapProduct));
            } catch (error) {
                console.log("Failed to load products", error);
            } finally {
                setProductsLoading(false);
            }
        };
        loadProducts();
    }, []);

    useEffect(() => {
        const loadCourses = async () => {
            setCoursesLoading(true);
            try {
                const data = await getAllCourses(user?.id);
                setCourseData(data.map(mapCourseToUI));
            } catch (error) {
                console.log("Failed to load courses", error);
            } finally {
                setCoursesLoading(false);
            }
        };
        loadCourses();
    }, [user?.id]);


    return (
        <SafeAreaView style={styles.container}>
            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.scrollContent}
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
                        <Text style={styles.greeting}>Hello, 👋</Text>
                        <Text style={styles.userName}>{user?.name || `User`}</Text>
                    </View>
                    <View style={styles.headerActions}>
                        <TouchableOpacity style={styles.notificationButton}>
                            <View style={styles.notificationBadge}>
                                <Text style={styles.badgeText}>3</Text>
                            </View>
                            <Ionicons name="notifications-outline" size={24} color="#1F2937" />
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.profileButton} onPress={() => {
                            navigation.navigate("Profile")
                        }}>
                            <View style={styles.profilePlaceholder}>
                                {
                                    user?.image ? (
                                        <Image
                                            source={{ uri: user.image }}
                                            style={{
                                                width: 40,
                                                height: 40,
                                                borderRadius: 100
                                            }}
                                        />
                                    ) : (
                                        <Text>
                                            {user?.name?.slice(0, 2)}
                                        </Text>
                                    )
                                }
                            </View>
                        </TouchableOpacity>
                    </View>
                </Animated.View>

                {/* Search Bar */}
                <Animated.View
                    style={[
                        styles.searchContainer,
                        {
                            opacity: fadeAnim,
                            transform: [{ translateY: slideAnim }]
                        }
                    ]}
                >
                    <Ionicons name="search" size={22} color="#9CA3AF" />
                    <TextInput
                        placeholder="Search products, services..."
                        placeholderTextColor="#9CA3AF"
                        style={styles.searchInput}
                        value={search}
                        onChangeText={setSearch}
                        returnKeyType="search"
                    />
                    <TouchableOpacity style={styles.voiceButton}>
                        <Ionicons name="mic-outline" size={22} color="#eab308" />
                    </TouchableOpacity>
                </Animated.View>


                {/* Hero Card */}
                <Animated.View
                    style={[
                        styles.registerNow,
                        {
                            opacity: fadeAnim,
                            transform: [{ translateY: slideAnim }]
                        }
                    ]}
                >
                    <View style={styles.heroCard}>
                        <View style={styles.heroBackground}>
                            <View style={styles.heroGradient} />
                        </View>

                        <View style={styles.heroContent}>
                            <View style={styles.textContainer}>
                                <View style={styles.badgeContainer}>
                                    <Text style={styles.badgeText}>🚀 New Program</Text>
                                </View>
                                <Text style={styles.cardTitle}>
                                    Become a Certified Drone Pilot
                                </Text>
                                <Text style={styles.cardDescription}>
                                    Join our comprehensive training program and start your career in the drone industry today.
                                </Text>
                                <TouchableOpacity style={styles.registerButton} activeOpacity={0.8} onPress={() => navigation.navigate("RpcBooking")}>
                                    <Text style={styles.registerButtonText}>Register Now</Text>
                                    <Ionicons name="arrow-forward" size={18} color="#FFFFFF" />
                                </TouchableOpacity>
                            </View>
                            <View style={styles.imageContainer}>
                                <View style={styles.iconCircle}>
                                    <Ionicons name="airplane" size={60} color="#eab308" />
                                </View>
                            </View>
                        </View>
                    </View>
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
                            <Text style={styles.sectionTitle}>Popular Services</Text>
                            <Text style={styles.sectionSubtitle}>Find the best services for you</Text>
                        </View>
                        <TouchableOpacity style={styles.seeAllButton} onPress={() => navigation.navigate("Service")}>
                            <Text style={styles.seeAllText}>See All</Text>
                            <Ionicons name="chevron-forward" size={16} color="#eab308" />
                        </TouchableOpacity>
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
                                onPress={() => navigation.navigate("ServiceDetail", {
                                    service: item,
                                })}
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
                            <Text style={styles.sectionTitle}>Popular Products</Text>
                            <Text style={styles.sectionSubtitle}>Find the best products for you</Text>
                        </View>
                        <TouchableOpacity
                            style={styles.viewAllButton}
                            onPress={() => navigation.navigate("Store")}
                            activeOpacity={0.7}
                        >
                            <Text style={styles.viewAllText}>View All</Text>
                            <Ionicons name="chevron-forward" size={16} color="#eab308" />
                        </TouchableOpacity>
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
                                    onPress={() => navigation.navigate("StoreDetail", { product: item })}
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
                            <Text style={styles.sectionTitle}>Popular Courses</Text>
                            <Text style={styles.sectionSubtitle}>Find the best courses for you</Text>
                        </View>
                        <TouchableOpacity
                            style={styles.viewAllButton}
                            onPress={() => navigation.navigate("Courses")}
                            activeOpacity={0.7}
                        >
                            <Text style={styles.viewAllText}>View All</Text>
                            <Ionicons name="chevron-forward" size={16} color="#eab308" />
                        </TouchableOpacity>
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
                                    primaryTitle={item?.primaryTitile}
                                    onWishList={(selectedItem) => {
                                        if (selectedItem) {
                                            dispatch(toggleWishlistItem(selectedItem));
                                        }
                                    }}
                                    onPress={() => navigation.navigate("CourseView", { data: item })}
                                />
                            )}
                        />
                    </View>
                </Animated.View>

                <View style={{ flex: 1, backgroundColor: '#F8FAFC' }}>
                    <NewArrivalsBanner
                        data={newArrivalsData}
                        onProductPress={(item) => {
                            console.log('Product clicked:', item.productName);
                            // Navigate to product detail
                        }}
                        autoPlay={true}
                        autoPlayInterval={3000}
                        showDots={true}
                        showArrow={true}
                    />
                </View>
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
                        <Text style={styles.sectionTitle}>Quick Actions</Text>
                    </View>
                    <View style={styles.quickActionsGrid}>
                        <TouchableOpacity style={styles.quickActionItem} onPress={() => navigation.navigate("BookAppointment")}>
                            <View style={[styles.quickActionIcon, { backgroundColor: '#EEF2FF' }]}>
                                <Ionicons name="calendar" size={24} color="#eab308" />
                            </View>
                            <Text style={styles.quickActionText}>Book Appointment</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.quickActionItem} onPress={() => navigation.navigate("TrackOrders")}>
                            <View style={[styles.quickActionIcon, { backgroundColor: '#FEF3C7' }]}>
                                <Ionicons name="time" size={24} color="#F59E0B" />
                            </View>
                            <Text style={styles.quickActionText}>Track Order</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.quickActionItem} onPress={() => navigation.navigate("Support")}>
                            <View style={[styles.quickActionIcon, { backgroundColor: '#D1FAE5' }]}>
                                <Ionicons name="chatbubbles" size={24} color="#10B981" />
                            </View>
                            <Text style={styles.quickActionText}>Support</Text>
                        </TouchableOpacity>
                    </View>
                </Animated.View>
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

    badgeText: {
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

    categoriesContainer: {
        marginTop: 20,
        paddingHorizontal: 20,
    },

    categoriesList: {
        gap: 10,
        paddingRight: 20,
    },

    categoryItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 30,
        backgroundColor: '#F1F5F9',
        gap: 8,
        borderWidth: 1,
        borderColor: 'transparent',
    },

    categoryItemActive: {
        backgroundColor: '#eab308',
        borderColor: '#eab308',
    },

    categoryText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#6B7280',
    },

    categoryTextActive: {
        color: '#FFFFFF',
    },

    registerNow: {
        marginTop: 20,
        paddingHorizontal: 20,
    },

    heroCard: {
        backgroundColor: '#FFFFFF',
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

    badgeContainer: {
        alignSelf: 'flex-start',
        backgroundColor: '#FEF3C7',
        paddingHorizontal: 12,
        paddingVertical: 4,
        borderRadius: 20,
        marginBottom: 10,
    },

    badgeText: {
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

    sectionTitle: {
        fontSize: 22,
        fontWeight: "700",
        color: "#1F2937",
        lineHeight: 28,
    },

    sectionSubtitle: {
        fontSize: 14,
        color: "#6B7280",
        marginTop: 2,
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
        marginHorizontal: -16, // To align with screen edges
        paddingHorizontal: 16,
    },

    listContent: {
        paddingRight: 16,
        gap: 12,
    },
});