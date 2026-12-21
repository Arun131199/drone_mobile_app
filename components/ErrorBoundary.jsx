import { Component } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

/** Shown in place of a crash, without the technical details. */
export default class ErrorBoundary extends Component {
    state = { failed: false };

    static getDerivedStateFromError() {
        return { failed: true };
    }

    componentDidCatch(error) {
        console.error(error);
    }

    render() {
        if (!this.state.failed) return this.props.children;
        return (
            <View style={styles.container}>
                <Text style={styles.title}>Something went wrong</Text>
                <Text style={styles.text}>
                    This screen could not be opened. Please try again. If it keeps happening, close and reopen the app.
                </Text>
                <TouchableOpacity style={styles.button} onPress={() => this.setState({ failed: false })}>
                    <Text style={styles.buttonText}>Try again</Text>
                </TouchableOpacity>
            </View>
        );
    }
}

const styles = StyleSheet.create({
    container: { flex: 1, alignItems: "center", justifyContent: "center", padding: 24, backgroundColor: "#FFFFFF" },
    title: { fontSize: 20, fontWeight: "700", color: "#111827", marginBottom: 8 },
    text: { fontSize: 15, lineHeight: 22, color: "#4B5563", textAlign: "center", marginBottom: 20 },
    button: { backgroundColor: "#F5B800", borderRadius: 10, paddingHorizontal: 24, paddingVertical: 12 },
    buttonText: { fontSize: 15, fontWeight: "700", color: "#111827" },
});
