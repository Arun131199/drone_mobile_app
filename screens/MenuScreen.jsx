import { StyleSheet, View, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import useRefreshOnFocus from "../hooks/useRefreshOnFocus";
import SearchBar from "../components/storeScreenComp/SearchBar";
import CategorySidebar from "../components/storeScreenComp/CategorySidebar";
import ProductGrid from "../components/storeScreenComp/ProductGrid";
import CartBar, { CART_BAR_SPACE } from "../components/storeScreenComp/CartBar";
import { useTabBarSpace } from "../navigation/FloatingTabBar";
import { useState, useCallback, useMemo, useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { getAllProducts } from "../service/productApi";
import { getProductCategories } from "../service/productCategoryApi";
import { setProductQuantity } from "../redux/cartActions";
import { useTheme } from "../contexts/ThemeContext";
import { showLoginDialog } from "../components/AppDialog";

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
        videoUrl: p.videoUrl || null,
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
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const dispatch = useDispatch();
    const { colors } = useTheme();

    const userId = useSelector((state) => state.auth.user?.id);
    const cartCount = useSelector((state) => state.cart?.totalQuantity || 0);
    const cartItems = useSelector((state) => state.cart?.items);
    const cartTotal = useSelector((state) => state.cart?.totalAmount || 0);
    const tabBarSpace = useTabBarSpace();
    const showCartBar = Boolean(userId) && cartCount > 0;
    const cartBarSpace = showCartBar ? CART_BAR_SPACE : 0;
    const cartQuantities = useMemo(() => {
        const map = {};
        for (const item of cartItems || []) {
            if (item.type === "PRODUCTS") map[item.id] = item.quantity;
        }
        return map;
    }, [cartItems]);

    const shownData = useRef("");
    const loadData = useCallback(async (showSpinner = true) => {
        if (showSpinner) setLoading(true);
        setError(null);
        try {
            const [productData, categoryData] = await Promise.all([
                getAllProducts(),
                getProductCategories().catch(() => []),
            ]);
            // The same list again must not redraw every card
            const received = JSON.stringify([productData, categoryData]);
            if (received !== shownData.current) {
                shownData.current = received;
                setProducts((productData || []).map(mapProduct));
                setCategories(categoryData || []);
            }
        } catch (err) {
            setError("Failed to load products. Pull to refresh or check your connection.");
            return false;
        } finally {
            setLoading(false);
        }
    }, []);

    useRefreshOnFocus(loadData, 30000);

    const counts = useMemo(() => {
        const map = {};
        for (const p of products) map[p.category] = (map[p.category] || 0) + 1;
        return map;
    }, [products]);

    const sidebarCategories = useMemo(
        () => categories.filter((c) => (counts[c.code] || 0) > 0),
        [categories, counts]
    );

    const productsWithNames = useMemo(() => {
        const names = Object.fromEntries(categories.map((c) => [c.code, c.name]));
        return products.map((p) => ({ ...p, categoryName: names[p.category] || p.category }));
    }, [products, categories]);

    useEffect(() => {
        if (selectedCategory !== "ALL" && !sidebarCategories.some((c) => c.code === selectedCategory)) {
            setSelectedCategory("ALL");
        }
    }, [sidebarCategories, selectedCategory]);

    const handleQuantityChange = (product, quantity) => {
        if (!userId) {
            showLoginDialog("Log in to add items to your cart.");
            return;
        }

        dispatch(setProductQuantity(product, quantity));
    };

    return (
        <SafeAreaView
            edges={["top", "left", "right"]}
            style={[styles.container, { backgroundColor: colors.background }]}
        >
            <SearchBar
                value={searchText}
                onChangeText={setSearchText}
                cartCount={cartCount}
                onCartPress={() => navigation.navigate("Cart")}
            />
            {error && (
                <View style={styles.errorBanner}>
                    <Text style={styles.errorText}>{error}</Text>
                </View>
            )}
            <View style={styles.content}>
                <CategorySidebar
                    categories={sidebarCategories}
                    counts={counts}
                    totalCount={products.length}
                    selectedCategory={selectedCategory}
                    onSelectCategory={setSelectedCategory}
                    loading={loading}
                    bottomSpace={cartBarSpace}
                />
                <ProductGrid
                    products={productsWithNames}
                    loading={loading}
                    selectedCategory={selectedCategory}
                    searchText={searchText}
                    cartQuantities={cartQuantities}
                    onQuantityChange={handleQuantityChange}
                    bottomSpace={cartBarSpace}
                    onProductPress={(product) => {
                        if (product?.inStock !== false) {
                            navigation.navigate("StoreDetail", { product });
                        }
                    }}
                />
            </View>
            {showCartBar && (
                <CartBar
                    items={cartItems}
                    count={cartCount}
                    total={cartTotal}
                    bottom={tabBarSpace + 6}
                    onPress={() => navigation.navigate("Cart")}
                />
            )}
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