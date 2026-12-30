import AsyncStorage from "@react-native-async-storage/async-storage";
import { getUserOrders } from "../service/productApi";
import { getMyCourseEnrollments } from "../service/courseApi";
import { getMyAppointments } from "../service/appointmentApi";
import { getPushedNotifications } from "../service/notificationApi";

const NOTIFICATIONS_KEY = "notificationList";
const SNAPSHOT_KEY = "notificationSnapshots";
// { owner: userId, users: { [userId]: { readId, clearedId } } }: what each customer has read / cleared
const PUSH_STATE_KEY = "pushInboxState";
const MAX_NOTIFICATIONS = 50;

const isPush = (n) => n.pushId != null;
const newestFirst = (a, b) => new Date(b.timestamp) - new Date(a.timestamp);

// the list is read, changed and saved again, so changes must run one after another
let queue = Promise.resolve();
const oneAtATime = (task) => {
    const run = queue.then(task, task);
    queue = run.catch(() => { });
    return run;
};

const getPushState = async () => {
    const stored = await AsyncStorage.getItem(PUSH_STATE_KEY);
    return stored ? JSON.parse(stored) : { owner: null, users: {} };
};

// remembers the newest pushed notification as read ("readId") or cleared ("clearedId")
const rememberNewestPush = async (field, notifications) => {
    const newest = Math.max(0, ...notifications.filter(isPush).map((n) => n.pushId));
    const state = await getPushState();
    if (!newest || !state.owner) return;
    state.users[state.owner] = { ...state.users[state.owner], [field]: newest };
    await AsyncStorage.setItem(PUSH_STATE_KEY, JSON.stringify(state));
};

// another customer logged in on this phone: don't show them the previous customer's list
const switchOwner = async (userId) => {
    const state = await getPushState();
    if (String(state.owner) === String(userId)) return;
    if (state.owner) await AsyncStorage.multiRemove([NOTIFICATIONS_KEY, SNAPSHOT_KEY]);
    await AsyncStorage.setItem(PUSH_STATE_KEY, JSON.stringify({ ...state, owner: userId }));
};

const loadPushes = async (userId) => {
    let rows;
    try {
        rows = await getPushedNotifications();
    } catch {
        return; // offline or older server: keep what is already in the list
    }
    const { readId = 0, clearedId = 0 } = (await getPushState()).users[userId] ?? {};
    const pushes = rows
        .filter((row) => row.id > clearedId)
        .map((row) => ({
            id: `push-${row.id}`,
            pushId: row.id,
            type: "OFFER",
            icon: "megaphone",
            title: row.title,
            message: row.body,
            imageUrl: row.imageUrl,
            target: row.target,
            timestamp: row.sentAt,
            read: row.id <= readId,
        }));
    const others = (await getStoredNotifications()).filter((n) => !isPush(n));
    const list = [...pushes, ...others].sort(newestFirst).slice(0, MAX_NOTIFICATIONS);
    await AsyncStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(list));
};

// only the notifications pushed from the admin dashboard (one light request)
export const syncPushedNotifications = (userId) => oneAtATime(async () => {
    if (!userId) return;
    await switchOwner(userId);
    await loadPushes(userId);
});

const statusLabel = (status) => (status || "").toString().replace(/_/g, " ");

const getSnapshots = async () => {
    const stored = await AsyncStorage.getItem(SNAPSHOT_KEY);
    return stored ? JSON.parse(stored) : { orders: {}, courses: {}, appointments: {} };
};

const saveSnapshots = async (snapshots) => {
    await AsyncStorage.setItem(SNAPSHOT_KEY, JSON.stringify(snapshots));
};

const getStoredNotifications = async () => {
    const stored = await AsyncStorage.getItem(NOTIFICATIONS_KEY);
    return stored ? JSON.parse(stored) : [];
};

const addNotifications = async (newEntries) => {
    if (newEntries.length === 0) return;
    const existing = await getStoredNotifications();
    const combined = [...newEntries, ...existing].slice(0, MAX_NOTIFICATIONS);
    await AsyncStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(combined));
};

export const syncNotifications = (userId) => oneAtATime(async () => {
    if (!userId) return [];
    await switchOwner(userId);

    const snapshots = await getSnapshots();
    const newEntries = [];

    // Orders
    try {
        const orders = await getUserOrders(userId);
        orders.forEach((order) => {
            const prevStatus = snapshots.orders[order.orderId];
            if (prevStatus && prevStatus !== order.orderStatus) {
                newEntries.push({
                    id: `order-${order.orderId}-${order.orderStatus}-${Date.now()}`,
                    type: "ORDER",
                    icon: "cube",
                    title: `Order ${order.orderId}`,
                    message: `Status updated to ${statusLabel(order.orderStatus)}`,
                    timestamp: new Date().toISOString(),
                    read: false,
                });
            }
            snapshots.orders[order.orderId] = order.orderStatus;
        });
    } catch {
    }

    // Courses
    try {
        const courses = await getMyCourseEnrollments(userId);
        courses.forEach((course) => {
            const prevStatus = snapshots.courses[course.enrollmentId];
            if (prevStatus && prevStatus !== course.status) {
                newEntries.push({
                    id: `course-${course.enrollmentId}-${course.status}-${Date.now()}`,
                    type: "COURSE",
                    icon: "book",
                    title: course.courseName,
                    message: `Status updated to ${statusLabel(course.status)}`,
                    timestamp: new Date().toISOString(),
                    read: false,
                });
            }
            snapshots.courses[course.enrollmentId] = course.status;
        });
    } catch {
    }

    // Appointments
    try {
        const appointments = await getMyAppointments(userId);
        appointments.forEach((appt) => {
            const prevStatus = snapshots.appointments[appt.appointmentId];
            if (prevStatus && prevStatus !== appt.status) {
                newEntries.push({
                    id: `appt-${appt.appointmentId}-${appt.status}-${Date.now()}`,
                    type: "APPOINTMENT",
                    icon: "calendar",
                    title: `Appointment · ${appt.service}`,
                    message: `Status updated to ${statusLabel(appt.status)}`,
                    timestamp: new Date().toISOString(),
                    read: false,
                });
            }
            snapshots.appointments[appt.appointmentId] = appt.status;
        });
    } catch {
    }

    await saveSnapshots(snapshots);
    await addNotifications(newEntries);
    await loadPushes(userId);

    return newEntries;
});

export const getNotifications = async () => {
    return await getStoredNotifications();
};

export const getUnreadCount = async () => {
    const notifications = await getStoredNotifications();
    return notifications.filter((n) => !n.read).length;
};

export const markAllAsRead = () => oneAtATime(async () => {
    const notifications = await getStoredNotifications();
    await rememberNewestPush("readId", notifications);
    const updated = notifications.map((n) => ({ ...n, read: true }));
    await AsyncStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(updated));
});

export const clearNotifications = () => oneAtATime(async () => {
    await rememberNewestPush("clearedId", await getStoredNotifications());
    await AsyncStorage.removeItem(NOTIFICATIONS_KEY);
});
