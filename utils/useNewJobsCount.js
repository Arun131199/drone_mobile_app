import { useCallback, useEffect, useRef, useState } from "react";
import { AppState } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Notifications from "expo-notifications";
import { getPublicJobsApi } from "../service/jobs";

// Highest job id this phone has seen in the Jobs tab. Ids only go up, so a higher id is a new job.
const LAST_SEEN_KEY = "lastSeenJobId";
const REFRESH_MS = 5 * 60 * 1000;

/**
 * Number of open jobs posted since the Jobs tab was last opened, for the badge on its icon.
 * On the first run the jobs already there count as seen. On a network error the count is kept.
 */
export function useNewJobsCount() {
    const [count, setCount] = useState(0);
    const jobsTabOpen = useRef(false);

    const refresh = useCallback(async () => {
        try {
            const ids = (await getPublicJobsApi()).map((job) => Number(job.id));
            const newest = Math.max(0, ...ids);
            const stored = await AsyncStorage.getItem(LAST_SEEN_KEY);

            if (stored === null || jobsTabOpen.current) {
                await AsyncStorage.setItem(LAST_SEEN_KEY, String(Math.max(newest, Number(stored) || 0)));
                setCount(0);
                return;
            }
            setCount(ids.filter((id) => id > Number(stored)).length);
        } catch {
            // keep the current count
        }
    }, []);

    useEffect(() => {
        refresh();
        const timer = setInterval(refresh, REFRESH_MS);
        const appState = AppState.addEventListener("change", (state) => {
            if (state === "active") refresh();
        });
        const push = Notifications.addNotificationReceivedListener((notification) => {
            if (notification?.request?.content?.data?.type === "JOB_POSTED") refresh();
        });
        return () => {
            clearInterval(timer);
            appState.remove();
            push.remove();
        };
    }, [refresh]);

    const onJobsFocus = useCallback(() => {
        jobsTabOpen.current = true;
        refresh();
    }, [refresh]);

    const onJobsBlur = useCallback(() => {
        jobsTabOpen.current = false;
    }, []);

    return { newJobsCount: count, onJobsFocus, onJobsBlur };
}
