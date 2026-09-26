import AsyncStorage from "@react-native-async-storage/async-storage";
import { getUserOrders } from "../service/productApi";
import { getMyCourseEnrollments } from "../service/courseApi";
import { getMyAppointments } from "../service/appointmentApi";

const NOTIFICATIONS_KEY = "notificationList";
const SNAPSHOT_KEY = "notificationSnapshots";
const MAX_NOTIFICATIONS = 50;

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

export const syncNotifications = async (userId) => {
    if (!userId) return [];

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

    return newEntries;
};

export const getNotifications = async () => {
    return await getStoredNotifications();
};

export const getUnreadCount = async () => {
    const notifications = await getStoredNotifications();
    return notifications.filter((n) => !n.read).length;
};

export const markAllAsRead = async () => {
    const notifications = await getStoredNotifications();
    const updated = notifications.map((n) => ({ ...n, read: true }));
    await AsyncStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(updated));
};

export const clearNotifications = async () => {
    await AsyncStorage.removeItem(NOTIFICATIONS_KEY);
};
