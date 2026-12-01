import { StyleSheet, View, Text, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import SearchBar from "../components/storeScreenComp/SearchBar";
import CategorySidebar from "../components/storeScreenComp/CategorySidebar";
import ProductGrid from "../components/storeScreenComp/ProductGrid";
import { useState, useEffect, useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import { addToCart } from "../redux/cartActions";
import { getAllProducts } from "../service/productApi";
import { addCartItem } from "../redux/cartSlice";
import { useTheme } from "../contexts/ThemeContext";

const mapProduct = (p) => {
    const hasDiscount = p.discountPrice != null && p.discountPrice < p.price;
    return {
        id: p.id,
        productId: p.productId,
        name: p.productName,
        price: hasDiscount ? p.discountPrice : p.price,
        originalPrice: hasDiscount ? p.price : undefined,
        discount: hasDiscount ? Math.round(((p.price - p.discountPrice) / p.price) * 100) : 0,
        rating: p.averageRating || 0,
        images: p.mainImage ? [p.mainImage, ...(p.images || [])] : (p.images || []),
        category: p.category,
        brand: p.brand,
        inStock: p.inStock,
        stock: p.stock,
        description: p.description,
        specifications: p.specifications || {},
        raw: p,
    };
};

export default function MenuScreen({ navigation }) {
    const [selectedCategory, setSelectedCategory] = useState("ALL");
    const [searchText, setSearchText] = useState("");
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const dispatch = useDispatch();
    const { colors } = useTheme();

    const userId = useSelector((state) => state.auth.user?.id)


    const loadProducts = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const data = await getAllProducts();
            setProducts(data.map(mapProduct));
        } catch (err) {
            setError("Failed to load products. Pull to refresh or check your connection.");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadProducts();
    }, [loadProducts]);

    const handleAddToCart = (product) => {
        if (!userId) {
            Alert.alert("Login Required", "Please login to add items to cart.", [
                { text: "Cancel", style: "cancel" },
                { text: "Login", onPress: () => navigation.navigate("Login") },
            ]);
            return;
        }

        dispatch(addCartItem({
            userId,
            itemId: product.id,
            itemType: "PRODUCTS",
            quantity: 1,
        }))
    };

    return (
        <SafeAreaView
            edges={["top", "left", "right"]}
            style={[styles.container, { backgroundColor: colors.background }]}
        >
            <SearchBar value={searchText} onChangeText={setSearchText} />
            {error && (
                <View style={styles.errorBanner}>
                    <Text style={styles.errorText}>{error}</Text>
                </View>
            )}
            <View style={styles.content}>
                <CategorySidebar
                    selectedCategory={selectedCategory}
                    onSelectCategory={setSelectedCategory}
                />
                <ProductGrid
                    products={products}
                    loading={loading}
                    selectedCategory={selectedCategory}
                    searchText={searchText}
                    onAddToCart={handleAddToCart}
                    onBuyNow={(product) => {
                        if (product?.inStock !== false) {
                            navigation.navigate("StoreDetail", { product });
                        }
                    }}
                    onProductPress={(product) => {
                        if (product?.inStock !== false) {
                            navigation.navigate("StoreDetail", { product });
                        }
                    }}
                />
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#fff",
    },
    content: {
        flex: 1,
        flexDirection: "row",
        minHeight: 0,
    },
    errorBanner: {
        backgroundColor: "#FEE2E2",
        paddingVertical: 8,
        paddingHorizontal: 16,
    },
    errorText: {
        color: "#DC2626",
        fontSize: 13,
        textAlign: "center",
    },
});