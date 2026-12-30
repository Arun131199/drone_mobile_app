import * as DocumentPicker from "expo-document-picker";
import { Alert } from "react-native";

const MAX_BYTES = 5 * 1024 * 1024; // same limit as the server

/** Opens the file picker for a PDF resume. Gives null when nothing usable was picked (the user is told why). */
export default async function pickPdfResume() {
    try {
        const result = await DocumentPicker.getDocumentAsync({
            type: "application/pdf",
            multiple: false,
            copyToCacheDirectory: true,
        });
        if (result.canceled || !result.assets?.length) return null;

        const { uri, name = "resume.pdf", mimeType, size } = result.assets[0];
        const mime = (mimeType || "").toLowerCase();
        if (!name.toLowerCase().endsWith(".pdf") || (mime && mime !== "application/pdf" && mime !== "application/x-pdf")) {
            Alert.alert("PDF Only", "Please select a valid PDF (.pdf) resume file.");
            return null;
        }
        if (size > MAX_BYTES) {
            Alert.alert("File Too Large", "Please choose a PDF of 5 MB or less.");
            return null;
        }
        return { uri, name, mimeType: "application/pdf" };
    } catch {
        Alert.alert("Error", "Unable to pick resume file");
        return null;
    }
}
