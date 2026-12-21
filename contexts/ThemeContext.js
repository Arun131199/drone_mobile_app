import { createContext, useContext } from "react";

const lightColors = {
    background: "#F8FAFC",
    surface: "#FFFFFF",
    text: "#1F2937",
    textSecondary: "#6B7280",
    border: "#E5E7EB",
    card: "#FFFFFF",
};

const ThemeContext = createContext({
    isDark: false,
    colors: lightColors,
});

export const ThemeProvider = ({ children }) => {
    return (
        <ThemeContext.Provider value={{ isDark: false, colors: lightColors }}>
            {children}
        </ThemeContext.Provider>
    );
};

export const useTheme = () => useContext(ThemeContext);