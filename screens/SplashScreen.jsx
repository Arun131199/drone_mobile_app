import Background from "../components/splash-screen/Background";
import Drone from "../components/splash-screen/Drone";

import LogoScreen from "../components/splash-screen/LogoScreen";
import MovingClouds from "../components/splash-screen/MovingClouds";


export default function SplashScreen() {
    return (
        <Background>
            <MovingClouds />
            <LogoScreen />
            <Drone />
        </Background>
    );
}