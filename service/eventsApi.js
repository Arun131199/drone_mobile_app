import api from "./api";

const unwrap = (response, fallbackMessage) => {
    const result = response?.data;
    if (!result?.success) {
        throw new Error(result?.message || fallbackMessage);
    }
    return result.data;
};

/** Whether the admin turned the Events tab on, and how many events are live. No login needed. */
export const getEventsTabConfig = async () => {
    const response = await api.get("/v1/app-config");
    const data = unwrap(response, "Could not load app settings") || {};
    return {
        eventsTabEnabled: Boolean(data.eventsTabEnabled),
        activeEventsCount: Number(data.activeEventsCount) || 0,
    };
};

/** Published events whose date has not passed. No login needed. */
export const getPublishedEvents = async () => {
    const response = await api.get("/v1/events/published");
    const list = unwrap(response, "Could not load events");
    return Array.isArray(list) ? list : [];
};

/** Needs login. Name and email come from the logged-in account. */
export const bookSpecialEvent = async ({ eventId, mobileNumber, venue, notes }) => {
    const response = await api.post("/v1/events/bookings", { eventId, mobileNumber, venue, notes });
    return unwrap(response, "Could not submit booking");
};

export const getMyEventBookings = async () => {
    const response = await api.get("/v1/events/bookings/my");
    const list = unwrap(response, "Could not load your event bookings");
    return Array.isArray(list) ? list : [];
};
