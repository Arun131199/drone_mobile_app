import AsyncStorage from "@react-native-async-storage/async-storage";
import { requireOptionalNativeModule } from "expo";

/**
 * Who is logged in, kept on the phone. The login tokens go to the phone's encrypted storage (Android Keystore,
 * iOS Keychain); the rest of the profile stays in AsyncStorage, because encrypted storage is for small values.
 */
const PROFILE_KEY = "authState";
const TOKENS_KEY = "auth_tokens";

// Missing on web and in a development build made before it was added: tokens then stay in AsyncStorage as before
const SecureStore = requireOptionalNativeModule("ExpoSecureStore") ? require("expo-secure-store") : null;

let cached; // undefined until the first read; every request needs the token
let lastWrite = Promise.resolve();

const splitTokens = (authState) => {
    if (!authState?.user) return { profile: authState, tokens: null };
    const { token, refreshToken, ...user } = authState.user;
    return { profile: { ...authState, user }, tokens: token || refreshToken ? { token, refreshToken } : null };
};

const write = async (authState) => {
    if (!SecureStore) {
        await AsyncStorage.setItem(PROFILE_KEY, JSON.stringify(authState));
        return;
    }
    const { profile, tokens } = splitTokens(authState);
    try {
        if (tokens) await SecureStore.setItemAsync(TOKENS_KEY, JSON.stringify(tokens));
        else await SecureStore.deleteItemAsync(TOKENS_KEY);
    } catch (e) {
        // Never falls back to plain storage: the login works until the app is closed, then asks again
        console.warn("Could not save the login securely", e?.message);
    }
    // Last, so that a login saved by an older version keeps its tokens until they are safely moved
    await AsyncStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
};

/** Saves in the order it was called, so a login and a logout close together cannot mix. */
export const saveAuth = (authState) => {
    cached = authState;
    const run = lastWrite.catch(() => {}).then(() => write(authState));
    lastWrite = run;
    return run;
};

export const loadAuth = async () => {
    if (cached !== undefined) return cached;
    const stored = await AsyncStorage.getItem(PROFILE_KEY);
    let authState = stored ? JSON.parse(stored) : null;

    if (SecureStore && authState?.user) {
        if (authState.user.token || authState.user.refreshToken) {
            // Saved by a version without encrypted storage: move the tokens, the customer stays logged in
            if (cached === undefined) await saveAuth(authState);
        } else {
            const tokens = await SecureStore.getItemAsync(TOKENS_KEY).catch(() => null);
            authState = { ...authState, user: { ...authState.user, ...(tokens ? JSON.parse(tokens) : {}) } };
        }
    }
    // A login may have been saved while this was reading
    if (cached === undefined) cached = authState;
    return cached;
};
