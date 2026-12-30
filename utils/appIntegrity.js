import { requireOptionalNativeModule } from "expo";
import { Platform } from "react-native";

/**
 * Play Integrity: Google confirms that this is our own app from Google Play on a real phone. Sent with logins, OTPs
 * and payments; the server decides what to do with it (PLAY_INTEGRITY_MODE). Never stops a request here.
 */
const CLOUD_PROJECT = "18960779982"; // Google Cloud project "ionn-935b6", also linked in Play Console > App integrity
const PACKAGE = "com.arun1311.vayurathaecom";
const WAIT_MS = 5000; // a slow Google Play must not keep the customer waiting

// The same list is on the server, in WebMvcSecurityConfig
const PROTECTED = [
    /^\/auth\/(login|google|register|reset-password)$/,
    /^\/otp\/send$/,
    /^\/v1\/payment\/create-order$/,
    /^\/v1\/service-enrollments\/payment\/create-order$/,
    /^\/v1\/courses\/enrollments\/[^/]+\/payment\/create$/,
    /^\/v1\/rpce-enroll\/[^/]+\/payment\/create$/,
];

// Not in a development build made before it was added, and useless in one: Google only knows the app from Play
const Integrity = !__DEV__ && Platform.OS === "android" ? requireOptionalNativeModule("ExpoAppIntegrity") : null;

let preparing = null;
const prepare = () => {
    preparing ??= Integrity.prepareIntegrityTokenProviderAsync(CLOUD_PROJECT).catch((e) => {
        preparing = null; // try again with the next request
        throw e;
    });
    return preparing;
};

const requestToken = async (hash) => {
    await prepare();
    try {
        return await Integrity.requestIntegrityCheckAsync(hash);
    } catch {
        // What was prepared expires after some hours
        preparing = null;
        await prepare();
        return Integrity.requestIntegrityCheckAsync(hash);
    }
};

/** The headers for this request; empty when it is not a protected one. */
export async function integrityHeaders(method, url) {
    const path = String(url || "").split("?")[0];
    if (!Integrity || String(method).toUpperCase() !== "POST" || !PROTECTED.some((p) => p.test(path))) return {};

    const nonce = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}${Math.random().toString(36).slice(2)}`;
    let timer;
    try {
        const token = await Promise.race([
            requestToken(`POST ${path}|${nonce}`),
            new Promise((_, reject) => {
                timer = setTimeout(() => reject({ code: "TIMEOUT" }), WAIT_MS);
            }),
        ]);
        return { "X-App-Integrity": token, "X-App-Integrity-Nonce": nonce, "X-App-Package": PACKAGE };
    } catch (e) {
        return { "X-App-Package": PACKAGE, "X-App-Integrity-Error": String(e?.code || "FAILED").slice(0, 60) };
    } finally {
        clearTimeout(timer);
    }
}
