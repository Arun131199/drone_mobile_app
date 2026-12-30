import { useCallback, useEffect, useRef } from "react";
import { useFocusEffect } from "@react-navigation/native";

// Longer than the tab animation, so new data never makes the switch stutter
const AFTER_SWITCH_MS = 350;
const JUST_LOADED_MS = 2000;

/**
 * Loads a tab's data when the page is built (even before it is opened), and again in the background when the customer comes back to the tab.
 * refresh(isFirst): isFirst is true only for the first load, the one that may show a loading state.
 * refresh may answer false when it failed: the next opening then loads again at once.
 * freshFor: data younger than this many milliseconds is not loaded again.
 */
export default function useRefreshOnFocus(refresh, freshFor = 0) {
    const lastRun = useRef(0); // 0: never, 1: long ago
    const run = useCallback(async (isFirst) => {
        lastRun.current = Date.now();
        if ((await refresh(isFirst)) === false) lastRun.current = 1;
    }, [refresh]);

    useEffect(() => {
        if (lastRun.current === 0) run(true);
    }, [run]);

    useFocusEffect(
        useCallback(() => {
            const age = Date.now() - lastRun.current;
            // 0: the first load above is about to start
            if (lastRun.current === 0 || age < Math.max(freshFor, JUST_LOADED_MS)) return undefined;
            const timer = setTimeout(() => run(false), AFTER_SWITCH_MS);
            return () => clearTimeout(timer);
        }, [run, freshFor])
    );
}
