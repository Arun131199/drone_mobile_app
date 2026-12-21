import { StyleSheet, View } from "react-native";
import { WebView } from "react-native-webview";

const escapeAttr = (value) => value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

// Cloudinary converts on request: MOV and WEBM do not play on every phone, H.264 MP4 does.
const toPlayable = (url) =>
    url.includes("/video/upload/")
        ? url.replace("/video/upload/", "/video/upload/vc_h264,q_auto,w_1280,c_limit/").replace(/\.\w+$/, ".mp4")
        : url;

const toPoster = (url) =>
    url.includes("/video/upload/")
        ? url.replace("/video/upload/", "/video/upload/so_0,w_800,c_limit/").replace(/\.\w+$/, ".jpg")
        : "";

/** Nothing is downloaded beyond the cover picture until the customer taps play. */
export default function ProductVideo({ url }) {
    if (!url?.startsWith("https://")) return null;

    const html = `<!DOCTYPE html><html><head><meta name="viewport" content="width=device-width, initial-scale=1">
<style>html,body{margin:0;height:100%;background:#000}video{width:100%;height:100%;object-fit:contain}</style></head>
<body><video controls playsinline preload="none" poster="${escapeAttr(toPoster(url))}">
<source src="${escapeAttr(toPlayable(url))}" type="video/mp4"><source src="${escapeAttr(url)}">
</video></body></html>`;

    return (
        <View style={styles.box}>
            <WebView
                source={{ html }}
                originWhitelist={["*"]}
                allowsInlineMediaPlayback
                allowsFullscreenVideo
                scrollEnabled={false}
                style={styles.video}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    box: { width: "100%", aspectRatio: 16 / 9, borderRadius: 12, overflow: "hidden", backgroundColor: "#000000" },
    video: { flex: 1, backgroundColor: "#000000" },
});
