import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import SearchBar from "../components/storeScreenComp/SearchBar";
import CategorySidebar from "../components/storeScreenComp/CategorySidebar";
import ProductGrid from "../components/storeScreenComp/ProductGrid";
import { useState } from "react";
import { useDispatch } from "react-redux";
import { addToCart } from "../redux/cartSlice";

export default function MenuScreen({ navigation }) {
    const [selectedCategory, setSelectedCategory] = useState(1);
    const [searchText, setSearchText] = useState("");
    const dispatch = useDispatch();

    const handleAddToCart = (product) => {
        dispatch(addToCart(product));
    };

    return (
        <SafeAreaView style={styles.container}>
            <SearchBar
                value={searchText}
                onChangeText={setSearchText}
            />
            <View style={styles.content}>
                <CategorySidebar
                    selectedCategory={selectedCategory}
                    onSelectCategory={setSelectedCategory}
                />
                <ProductGrid
                    selectedCategory={selectedCategory}
                    searchText={searchText}
                    onAddToCart={handleAddToCart}
                    onBuyNow={(product) => {
                        if (product?.inStock === true) {
                            navigation.navigate("StoreDetail", {
                                product,
                            })
                        }
                    }}
                    onFavorite={(product, favorite) =>
                        console.log(product, favorite)
                    }
                    onProductPress={(product) => {
                        if (product?.inStock === true) {
                            navigation.navigate("StoreDetail", {
                                product,
                            })
                        }
                    }
                    }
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
    },
});