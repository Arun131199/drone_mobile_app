import { useState } from "react";
import { Image, Modal, Pressable, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import ProductVideo from "./ProductVideo";

// Cloudinary gives the first frame of a video as a picture
const videoPoster = (url) =>
    url.includes("/video/upload/")
        ? url.replace("/video/upload/", "/video/upload/so_0,w_300,c_limit/").replace(/\.\w+$/, ".jpg")
        : null;

/** Photos and videos of one review. Tap one to see it full screen. */
export default function ReviewMediaStrip({ media }) {
    const [open, setOpen] = useState(null);
    const insets = useSafeAreaInsets();
    const items = (media || []).filter((m) => m?.url);
    if (items.length === 0) return null;

    return (
        <>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
                {items.map((m, i) => {
                    const isVideo = m.mediaType === "VIDEO";
                    const thumb = isVideo ? videoPoster(m.url) : m.url;
                    return (
                        <TouchableOpacity
                            key={`${m.url}-${i}`}
                            activeOpacity={0.8}
                            onPress={() => setOpen(m)}
                            style={styles.thumbWrap}
                            accessibilityLabel={isVideo ? "Play review video" : "Open review photo"}
                        >
                            {thumb ? <Image source={{ uri: thumb }} style={styles.thumb} /> : <View style={[styles.thumb, styles.videoBg]} />}
                            {isVideo && (
                                <View style={styles.playBadge}>
                                    <Ionicons name="play" size={18} color="#fff" />
                                </View>
                            )}
                        </TouchableOpacity>
                    );
                })}
            </ScrollView>

            <Modal visible={!!open} transparent animationType="fade" onRequestClose={() => setOpen(null)}>
                <View style={styles.viewer}>
                    <Pressable style={StyleSheet.absoluteFill} onPress={() => setOpen(null)} />
                    {open?.mediaType === "VIDEO" ? (
                        <View style={styles.videoBox}>
                            <ProductVideo url={open.url} />
                        </View>
                    ) : open ? (
                        <Image source={{ uri: open.url }} style={styles.full} resizeMode="contain" />
                    ) : null}
                    <TouchableOpacity
                        style={[styles.close, { top: insets.top + 12 }]}
                        onPress={() => setOpen(null)}
                        accessibilityLabel="Close"
                    >
                        <Ionicons name="close" size={26} color="#fff" />
                    </TouchableOpacity>
                </View>
            </Modal>
        </>
    );
}

/** Photo and video picks in the review form, before they are sent. */
export function PickedMediaRow({ items, onRemove }) {
    if (!items.length) return null;
    return (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
            {items.map((m, i) => (
                <View key={`${m.uri}-${i}`} style={styles.thumbWrap}>
                    {m.type === "video" ? (
                        <View style={[styles.thumb, styles.videoBg, styles.center]}>
                            <Ionicons name="videocam" size={22} color="#fff" />
                            {m.duration ? (
                                <Text style={styles.duration}>{Math.round(m.duration / 1000)}s</Text>
                            ) : null}
                        </View>
                    ) : (
                        <Image source={{ uri: m.uri }} style={styles.thumb} />
                    )}
                    <TouchableOpacity style={styles.remove} onPress={() => onRemove(i)} accessibilityLabel="Remove">
                        <Ionicons name="close-circle" size={22} color="#EF4444" />
                    </TouchableOpacity>
                </View>
            ))}
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    row: { gap: 8, paddingVertical: 8 },
    thumbWrap: { position: "relative" },
    thumb: { width: 72, height: 72, borderRadius: 10, backgroundColor: "#E5E7EB" },
    videoBg: { backgroundColor: "#111827" },
    center: { alignItems: "center", justifyContent: "center" },
    duration: { color: "#fff", fontSize: 11, marginTop: 2 },
    playBadge: {
        position: "absolute", top: 22, left: 22, width: 28, height: 28, borderRadius: 14,
        backgroundColor: "rgba(0,0,0,0.6)", alignItems: "center", justifyContent: "center",
    },
    remove: { position: "absolute", top: -8, right: -8, backgroundColor: "#fff", borderRadius: 11 },
    viewer: { flex: 1, backgroundColor: "rgba(0,0,0,0.95)", justifyContent: "center" },
    full: { width: "100%", height: "80%" },
    videoBox: { width: "100%", paddingHorizontal: 8 },
    close: {
        position: "absolute", right: 16, width: 40, height: 40, borderRadius: 20,
        backgroundColor: "rgba(255,255,255,0.15)", alignItems: "center", justifyContent: "center",
    },
});
