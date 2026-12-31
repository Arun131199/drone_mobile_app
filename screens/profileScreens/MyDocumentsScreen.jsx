import { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, Alert, Image, Modal, RefreshControl, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import { Directory, File, Paths } from "expo-file-system";
import * as Sharing from "expo-sharing";
import { TrackedTouchableOpacity as TouchableOpacity } from "../../components/TrackedTouchable";
import { useTheme } from "../../contexts/ThemeContext";
import { getMyDocuments, openMyDocument } from "../../service/rpcApi";
import { errorText } from "../../utils/errorText";
import { fileKind } from "../../utils/fileKind";
import { formatDay } from "../../utils/rpto";

const ICONS = { certificate: "ribbon-outline", "tenth-marksheet": "school-outline", aadhaar: "id-card-outline", passport: "airplane-outline" };

const toBase64 = (blob) => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result.slice(reader.result.indexOf(",") + 1));
    reader.onerror = () => reject(new Error("This document could not be opened. Please try again"));
    reader.readAsDataURL(blob);
});

// PDFs need a file to open in another app. They are ID papers, so none stay on the phone after this page.
const folder = () => new Directory(Paths.cache, "my-documents");
const clearFolder = () => {
    try {
        if (folder().exists) folder().delete();
    } catch { /* the phone clears its cache by itself too */ }
};

/** The papers the customer uploaded for RPC, and the RPC certificate once it is added. */
export default function MyDocumentsScreen({ navigation }) {
    const { colors } = useTheme();
    const [bookings, setBookings] = useState(null);
    const [error, setError] = useState("");
    const [refreshing, setRefreshing] = useState(false);
    const [opening, setOpening] = useState(null);
    const [photo, setPhoto] = useState(null);

    const load = useCallback(async () => {
        try {
            setBookings(await getMyDocuments());
            setError("");
        } catch (err) {
            setError(errorText(err, "Your documents could not be loaded. Please try again"));
        }
    }, []);

    useFocusEffect(useCallback(() => { load(); }, [load]));
    useEffect(() => clearFolder, []);

    const refresh = async () => {
        setRefreshing(true);
        await load();
        setRefreshing(false);
    };

    /** A file in the document's own type, for the phone's viewer or for sharing. */
    const saveFile = async ({ label, kind, base64 }) => {
        clearFolder();
        folder().create({ intermediates: true });
        const file = new File(folder(), `${label.replace(/[^A-Za-z0-9]+/g, "_")}.${kind.ext}`);
        await file.write(base64, { encoding: "base64" });
        return file;
    };

    const shareFile = (file, { label, kind }) =>
        Sharing.shareAsync(file.uri, { mimeType: kind.mime, dialogTitle: label, UTI: kind.uti });

    const failed = (err) => Alert.alert("Document not opened", errorText(err, "This document could not be opened. Please try again"));

    const open = async (booking, doc) => {
        setOpening(`${booking.from}/${doc.type}`);
        try {
            const base64 = await toBase64(await openMyDocument(doc.enrollmentId, doc.type));
            const kind = fileKind(base64);
            if (!kind) throw new Error("This file is not a photo or a PDF, so it can't be shown. Please upload it again in your next RPC booking");
            const item = { label: doc.label, kind, base64 };
            if (kind.photo) {
                setPhoto(item);
                return;
            }
            const file = await saveFile(item);
            try {
                await file.preview({ mimeType: kind.mime, title: doc.label });
            } catch {
                await shareFile(file, item); // no PDF app on this phone: let the customer choose what to do
            }
        } catch (err) {
            failed(err);
        } finally {
            setOpening(null);
        }
    };

    const sharePhoto = async () => {
        try {
            await shareFile(await saveFile(photo), photo);
        } catch (err) {
            failed(err);
        }
    };

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
            <View style={styles.header}>
                <TouchableOpacity style={[styles.back, { backgroundColor: colors.card }]} onPress={() => navigation.goBack()} accessibilityLabel="Go back">
                    <Ionicons name="chevron-back" size={26} color={colors.text} />
                </TouchableOpacity>
                <Text style={[styles.title, { color: colors.text }]}>My Documents</Text>
                <View style={{ width: 44 }} />
            </View>

            <ScrollView contentContainerStyle={styles.page} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} />}>
                {error ? (
                    <View style={styles.empty}>
                        <Text style={[styles.emptyText, { color: colors.textSecondary }]}>{error}</Text>
                        <TouchableOpacity style={styles.retry} onPress={load}><Text style={styles.retryText}>Try again</Text></TouchableOpacity>
                    </View>
                ) : !bookings ? (
                    <ActivityIndicator size="large" color="#eab308" style={{ marginTop: 60 }} />
                ) : !bookings.length ? (
                    <View style={styles.empty}>
                        <Ionicons name="folder-open-outline" size={56} color={colors.textSecondary} />
                        <Text style={[styles.emptyTitle, { color: colors.text }]}>No documents yet</Text>
                        <Text style={[styles.emptyText, { color: colors.textSecondary }]}>The documents you upload for RPC training show here.</Text>
                    </View>
                ) : bookings.map((b) => (
                    <View key={b.from} style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
                        <Text style={[styles.name, { color: colors.text }]}>{b.studentName}</Text>
                        <Text style={[styles.small, { color: colors.textSecondary }]}>Uploaded for RPC · {formatDay(b.addedAt)}</Text>
                        {b.documents.map((d) => (
                            <TouchableOpacity
                                key={d.type}
                                style={[styles.row, { borderTopColor: colors.border }]}
                                onPress={() => open(b, d)}
                                disabled={!!opening}
                                accessibilityRole="button"
                                accessibilityLabel={`View ${d.label}`}
                            >
                                <Ionicons name={ICONS[d.type] || "document-outline"} size={22} color={d.type === "certificate" ? "#16A34A" : "#eab308"} />
                                <Text style={[styles.label, { color: colors.text }]}>{d.label}</Text>
                                {opening === `${b.from}/${d.type}`
                                    ? <ActivityIndicator size="small" color="#eab308" />
                                    : <Text style={styles.view}>View</Text>}
                            </TouchableOpacity>
                        ))}
                    </View>
                ))}
            </ScrollView>

            <Modal visible={!!photo} animationType="fade" onRequestClose={() => setPhoto(null)}>
                <SafeAreaView style={styles.viewer}>
                    <View style={styles.viewerBar}>
                        <Text style={styles.viewerTitle}>{photo?.label}</Text>
                        <TouchableOpacity onPress={sharePhoto} style={styles.close} accessibilityLabel="Share or save">
                            <Ionicons name="share-social-outline" size={24} color="#FFFFFF" />
                        </TouchableOpacity>
                        <TouchableOpacity onPress={() => setPhoto(null)} style={styles.close} accessibilityLabel="Close">
                            <Ionicons name="close" size={26} color="#FFFFFF" />
                        </TouchableOpacity>
                    </View>
                    {!!photo && <Image source={{ uri: `data:${photo.kind.mime};base64,${photo.base64}` }} style={{ flex: 1 }} resizeMode="contain" />}
                </SafeAreaView>
            </Modal>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 20, paddingVertical: 12 },
    back: { width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center" },
    title: { fontSize: 20, fontWeight: "700" },
    page: { paddingHorizontal: 20, paddingBottom: 40, flexGrow: 1 },
    card: { borderWidth: 1, borderRadius: 16, paddingHorizontal: 16, paddingTop: 16, paddingBottom: 4, marginBottom: 14 },
    name: { fontSize: 16, fontWeight: "700" },
    small: { fontSize: 13, marginTop: 2, marginBottom: 12 },
    row: { flexDirection: "row", alignItems: "center", gap: 12, minHeight: 54, borderTopWidth: 1 },
    label: { flex: 1, fontSize: 15, fontWeight: "600" },
    view: { color: "#2563EB", fontWeight: "700", fontSize: 14 },
    empty: { alignItems: "center", paddingTop: 80, paddingHorizontal: 20, gap: 8 },
    emptyTitle: { fontSize: 18, fontWeight: "700" },
    emptyText: { fontSize: 14, textAlign: "center", lineHeight: 20 },
    retry: { marginTop: 8, backgroundColor: "#eab308", borderRadius: 10, paddingHorizontal: 20, paddingVertical: 12 },
    retryText: { color: "#FFFFFF", fontWeight: "700" },
    viewer: { flex: 1, backgroundColor: "#000000" },
    viewerBar: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingLeft: 20, paddingRight: 8 },
    viewerTitle: { flex: 1, color: "#FFFFFF", fontSize: 16, fontWeight: "700" },
    close: { width: 48, height: 48, alignItems: "center", justifyContent: "center" },
});
