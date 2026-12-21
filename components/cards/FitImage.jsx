import { useState } from "react";
import { Image, StyleSheet, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";

// Shows the whole picture, whatever its shape: a blurred copy fills the box
// behind it, so nothing is cut off and no plain bars show around it.
export default function FitImage({ source, style, placeholderColor = "#94A3B8", children }) {
    const [failed, setFailed] = useState(false);
    const src = typeof source === "string" ? { uri: source } : source;
    const hasImage = !!src && !(typeof src === "object" && "uri" in src && !src.uri) && !failed;

    return (
        <View style={[styles.box, style]}>
            {hasImage ? (
                <>
                    <Image source={src} style={StyleSheet.absoluteFill} resizeMode="cover" blurRadius={18} />
                    <View style={[StyleSheet.absoluteFill, styles.dim]} />
                    <Image
                        source={src}
                        style={StyleSheet.absoluteFill}
                        resizeMode="contain"
                        onError={() => setFailed(true)}
                    />
                </>
            ) : (
                <View style={styles.placeholder}>
                    <Ionicons name="image-outline" size={30} color={placeholderColor} />
                </View>
            )}
            {children}
        </View>
    );
}

const styles = StyleSheet.create({
    box: { overflow: "hidden", position: "relative" },
    dim: { backgroundColor: "rgba(0,0,0,0.08)" },
    placeholder: { flex: 1, alignItems: "center", justifyContent: "center" },
});
