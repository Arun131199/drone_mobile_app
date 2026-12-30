/** A short trip out of the app (a payment app, the camera, a permission box, reading an SMS) does not lock it. */
export const LOCK_AFTER_MS = 60 * 1000;

/**
 * Decides when the app is locked.
 * The fingerprint box itself makes the phone report "background" and then "active". Those reports are ignored,
 * because locking on them asked for the fingerprint again and again.
 */
export function createLockController({ authenticate, onChange, now = Date.now }) {
    let enabled = false;
    let locked = false;
    let asking = false;
    let leftAt = null;

    const update = (changes) => {
        if ("locked" in changes) locked = changes.locked;
        if ("asking" in changes) asking = changes.asking;
        onChange({ locked, asking });
    };

    const unlock = async () => {
        if (!locked || asking) return;
        update({ asking: true });
        let passed = false;
        try {
            passed = await authenticate();
        } catch {
            passed = false;
        }
        leftAt = null;
        update({ asking: false, locked: !passed });
    };

    const lock = () => {
        update({ locked: true });
        return unlock();
    };

    return {
        /** App start with the saved setting: locks at once when it is on. */
        start: (isOn) => {
            enabled = isOn;
            return isOn ? lock() : undefined;
        },
        /** Changed in Settings. Switching it on has just asked for the fingerprint, so it does not lock now. */
        setEnabled: (isOn) => {
            enabled = isOn;
            leftAt = null;
            if (!isOn && locked) update({ locked: false });
        },
        appState: (state) => {
            if (asking) return undefined;
            if (state === "background") {
                leftAt = leftAt ?? now();
                return undefined;
            }
            if (state !== "active") return undefined;
            const away = leftAt === null ? 0 : now() - leftAt;
            leftAt = null;
            return enabled && !locked && away >= LOCK_AFTER_MS ? lock() : undefined;
        },
        unlock,
    };
}
