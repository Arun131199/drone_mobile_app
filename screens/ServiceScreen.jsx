import { Ionicons } from "@expo/vector-icons";
import { useEffect, useRef, useState } from "react";
import {
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
    FlatList,
    Dimensions
} from "react-native";
import { Animated } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import VerticalServiceCard from "../components/cards/VerticalServiceCard";
import { useNavigation } from "@react-navigation/native";
import { getAllServices } from "../service/serviceApi";
import { mapServiceToUI } from "../utils/serviceMapper";
import { useTheme } from "../contexts/ThemeContext";

const { width } = Dimensions.get('window');

export default function ServiceScreen() {
    const { isDark, colors } = useTheme();
    const [search, setSearch] = useState("");
    const [selectedCategory, setSelectedCategory] = useState("All");
    const [services, setServices] = useState([]);
    const [servicesLoading, setServicesLoading] = useState(true);
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const slideAnim = useRef(new Animated.Value(30)).current;
    const scaleAnim = useRef(new Animated.Value(0.95)).current;
    const navigation = useNavigation()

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
            Animated.spring(scaleAnim, {
                toValue: 1,
                tension: 50,
                friction: 7,
                useNativeDriver: true,
            }),
        ]).start();
    }, []);


    const getCategories = () => {
        const uniqueCategories = ['All', ...new Set(services.map(item => item.catregory))];
        return uniqueCategories.map((cat, index) => ({
            id: index.toString(),
            name: cat,
            icon: getCategoryIcon(cat)
        }));
    };

    const getCategoryIcon = (category) => {
        const iconMap = {
            'All': 'apps-outline',
            'Agricaltual': 'leaf-outline',
            'Videography': 'film-outline',
            'Survey': 'map-outline',
            'Training': 'school-outline',
            'Repair': 'construct-outline',
            'Rental': 'calendar-outline'
        };
        return iconMap[category] || 'apps-outline';
    };

    const categories = getCategories();

    // Filter services based on category and search
    const filteredServices = services.filter(service => {
        const matchesCategory = selectedCategory === 'All' || service.catregory === selectedCategory;
        const matchesSearch = service.service_name.toLowerCase().includes(search.toLowerCase()) ||
            service.description.toLowerCase().includes(search.toLowerCase());
        return matchesCategory && matchesSearch;
    });

    const renderCategory = ({ item }) => {
        const isSelected = selectedCategory === item.name;
        return (
            <TouchableOpacity
                style={[
                    styles.categoryItem,
                    { backgroundColor: colors.card, borderColor: colors.border },
                    isSelected && styles.categoryItemActive
                ]}
                onPress={() => setSelectedCategory(item.name)}
                activeOpacity={0.7}
            >
                <Ionicons
                    name={item.icon}
                    size={18}
                    color={isSelected ? '#FFFFFF' : colors.textSecondary}
                />
                <Text style={[
                    styles.categoryText,
                    { color: colors.textSecondary },
                    isSelected && styles.categoryTextActive
                ]}>
                    {item.name}
                </Text>
            </TouchableOpacity>
        );
    };

    const renderServiceCard = ({ item }) => {
        const rating = item.rating || (4 + Math.random() * 0.9);
        const reviewCount = Math.floor(50 + Math.random() * 200);
        const price = item.price || Math.floor(2000 + Math.random() * 15000);

        return (
            <VerticalServiceCard
                title={item.service_name}
                image={item.primaryImageUrl}
                bgColor={item.bgColor || '#E8F8EC'}
                buttonColor={item.buttonColor || '#4CAF50'}
                onPress={() => navigation.navigate("ServiceDetail", {
                    service: item,
                })}
                description={item.description}
                rating={parseFloat(rating.toFixed(1))}
                reviewCount={reviewCount}
                price={price}
                item={item}
            />
        );
    };

    useEffect(() => {
        const loadServices = async () => {
            setServicesLoading(true);
            try {
                const data = await getAllServices();
                setServices(data.map(mapServiceToUI));
            } catch {
            } finally {
                setServicesLoading(false);
            }
        };
        loadServices();
    }, []);

    return (
        <SafeAreaView
            edges={["top", "left", "right"]}
            style={[styles.container, { backgroundColor: colors.background }]}
        >
            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.scrollContent}
            >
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
                        <Text style={[styles.headerTitle, { color: colors.text }]}>Drone Services</Text>
                        <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>Professional drone solutions</Text>
                    </View>

                </Animated.View>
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
                        placeholder="Search services..."
                        placeholderTextColor={colors.textSecondary}
                        style={[styles.searchInput, { color: colors.text }]}
                        value={search}
                        onChangeText={setSearch}
                        returnKeyType="search"
                    />

                </Animated.View>

                <Animated.View
                    style={[
                        styles.categoriesContainer,
                        {
                            opacity: fadeAnim,
                            transform: [{ translateY: slideAnim }]
                        }
                    ]}
                >
                    <FlatList
                        horizontal
                        data={categories}
                        renderItem={renderCategory}
                        keyExtractor={(item) => item.id}
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={styles.categoriesList}
                    />
                </Animated.View>

                {/* Services Grid/List */}
                <Animated.View
                    style={[
                        styles.servicesContainer,
                        {
                            opacity: fadeAnim,
                            transform: [{ scale: scaleAnim }]
                        }
                    ]}
                >
                    <View style={styles.servicesHeader}>
                        <View>
                            <Text style={[styles.servicesTitle, { color: colors.text }]}>Popular Services</Text>
                            <Text style={[styles.servicesSubtitle, { color: colors.textSecondary }]}>
                                {filteredServices.length} services available
                            </Text>
                        </View>
                    </View>

                    {servicesLoading && (
                        <Text style={{ textAlign: 'center', color: colors.textSecondary, marginVertical: 20 }}>Loading services...</Text>
                    )}

                    {filteredServices.length > 0 ? (
                        <FlatList
                            data={filteredServices}
                            renderItem={renderServiceCard}
                            keyExtractor={(item) => item.id.toString()}
                            showsVerticalScrollIndicator={false}
                            scrollEnabled={false}
                            contentContainerStyle={styles.servicesList}
                        />
                    ) : (
                        <View style={styles.emptyContainer}>
                            <Ionicons name="search-outline" size={48} color={colors.textSecondary} />
                            <Text style={[styles.emptyText, { color: colors.text }]}>No services found</Text>
                            <Text style={[styles.emptySubtext, { color: colors.textSecondary }]}>Try adjusting your search</Text>
                        </View>
                    )}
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
        paddingBottom: 0,
    },

    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingTop: 10,
        paddingBottom: 16,
    },

    headerTitle: {
        fontSize: 28,
        fontWeight: '700',
        color: '#1F2937',
    },

    headerSubtitle: {
        fontSize: 14,
        color: '#6B7280',
        marginTop: 2,
    },

    filterButton: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: '#FFFFFF',
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOpacity: 0.04,
        shadowRadius: 10,
        shadowOffset: {
            width: 0,
            height: 2,
        },
        elevation: 2,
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
        backgroundColor: '#EAB308',
        borderColor: '#EAB308',
        shadowColor: '#EAB308',
        shadowOpacity: 0.2,
        shadowRadius: 10,
        shadowOffset: {
            width: 0,
            height: 4,
        },
        elevation: 4,
    },

    categoryText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#6B7280',
    },

    categoryTextActive: {
        color: '#FFFFFF',
    },

    servicesContainer: {
        marginTop: 24,
        paddingHorizontal: 10,
        zIndex: 600,
    },

    servicesHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
    },

    servicesTitle: {
        fontSize: 20,
        fontWeight: '700',
        color: '#1F2937',
    },

    servicesSubtitle: {
        fontSize: 13,
        color: '#6B7280',
        marginTop: 2,
    },

    servicesList: {
        paddingBottom: 8,
    },

    emptyContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 60,
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
    },

    emptyText: {
        fontSize: 18,
        fontWeight: '600',
        color: '#1F2937',
        marginTop: 12,
    },

    emptySubtext: {
        fontSize: 14,
        color: '#6B7280',
        marginTop: 4,
    },

    bottomSpacing: {
        height: 30,
    },
});
