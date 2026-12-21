import { Linking } from "react-native";

export const rupees = (value) => `₹${Number(value ?? 0).toLocaleString("en-IN")}`;

/** Straight-line distance in km, or null when either side has no location. */
export const distanceKm = (from, to) => {
    if (!from || to?.latitude == null || to?.longitude == null) return null;
    const rad = (deg) => (deg * Math.PI) / 180;
    const dLat = rad(to.latitude - from.latitude);
    const dLng = rad(to.longitude - from.longitude);
    const h = Math.sin(dLat / 2) ** 2
        + Math.cos(rad(from.latitude)) * Math.cos(rad(to.latitude)) * Math.sin(dLng / 2) ** 2;
    return 2 * 6371 * Math.asin(Math.sqrt(h));
};

export const formatKm = (km) => (km < 1 ? "Less than 1 km away" : `About ${Math.round(km)} km away`);

export const rptoAddress = (rpto) =>
    [rpto?.address, rpto?.city, rpto?.postalCode].filter(Boolean).join(", ");

export const openRptoMap = (rpto) => {
    const query = rpto?.latitude != null && rpto?.longitude != null
        ? `${rpto.latitude},${rpto.longitude}`
        : `${rpto?.name || ""} ${rptoAddress(rpto)}`;
    return Linking.openURL(rpto?.mapUrl || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`).catch(() => {});
};

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export const formatDay = (value) => {
    const [y, m, d] = String(value || "").split("T")[0].split("-").map(Number);
    return y && m && d ? `${String(d).padStart(2, "0")} ${MONTHS[m - 1]} ${y}` : "";
};
