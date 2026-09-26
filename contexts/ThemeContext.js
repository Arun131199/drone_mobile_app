import { createContext, useContext, useState, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

const lightColors = {
    background: "#F8FAFC",
    surface: "#FFFFFF",
    text: "#1F2937",
    textSecondary: "#6B7280",
    border: "#E5E7EB",
    card: "#FFFFFF",
};

const darkColors = {
    background: "#0F172A",
    surface: "#1E293B",
    text: "#F1F5F9",
    textSecondary: "#94A3B8",
    border: "#334155",
    card: "#1E293B",
};

const ThemeContext = createContext({
    isDark: false,
    colors: lightColors,
    toggleDarkMode: () => {},
});

export const ThemeProvider = ({ children }) => {
    const [isDark, setIsDark] = useState(false);

    useEffect(() => {
        const loadTheme = async () => {
            try {
                const stored = await AsyncStorage.getItem("darkMode");
                if (stored !== null) {
                    setIsDark(JSON.parse(stored));
                }
            } catch (error) {
                throw new Error(error)
            }
        };
        loadTheme();
    }, []);

    const toggleDarkMode = async (value) => {
        setIsDark(value);
        try {
            await AsyncStorage.setItem("darkMode", JSON.stringify(value));
        } catch (error) {
            throw new Error(error)
        }
    };

    const colors = isDark ? darkColors : lightColors;

    return (
        <ThemeContext.Provider value={{ isDark, colors, toggleDarkMode }}>
            {children}
        </ThemeContext.Provider>
    );
};

export const useTheme = () => useContext(ThemeContext);