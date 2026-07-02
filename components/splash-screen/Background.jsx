import { Dimensions } from "react-native";
import { ImageBackground } from "react-native";
import background from "../../assets/splash_screen/background.png"

const { width, height } = Dimensions.get("window");

export default function Background({ children }) {
    return (
        <ImageBackground
            source={background}
            style={{
                width,
                height,
                justifyContent: "center",
                alignItems: "center",
            }}
            resizeMode="cover"
        >
            {children}
        </ImageBackground>
    );
}