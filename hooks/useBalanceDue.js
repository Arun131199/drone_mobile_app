import { useCallback, useEffect, useRef, useState } from "react";
import useRefreshOnFocus from "./useRefreshOnFocus";
import { getMyCourseEnrollments } from "../service/courseApi";
import { getMyRpcBookings } from "../service/rpcApi";
import { mapEnrollmentToUI } from "../utils/courseMapper";

const CLOSED = ["REJECTED", "DROPPED", "CANCELLED"];
const NONE = { items: [], paid: 0, fee: 0, balance: 0 };

/** What the customer still has to pay for courses and RPC, the batch that starts first on top. Loads again each time the page is opened. */
export default function useBalanceDue(userId, refreshing = false) {
    const [due, setDue] = useState(NONE);

    const load = useCallback(async () => {
        if (!userId) {
            setDue(NONE);
            return;
        }
        // One of the two failing must not hide the other
        const [courses, rpcs] = await Promise.all([
            getMyCourseEnrollments(userId).catch(() => []),
            getMyRpcBookings().catch(() => []),
        ]);
        const items = [
            ...courses.map((e) => ({
                key: e.enrollmentId, name: e.courseName?.trim(), image: e.courseImage, status: e.status, batchDate: e.batchStartDate,
                fee: Number(e.totalFee), paid: Number(e.amountPaid), balance: Number(e.balance), enrollment: mapEnrollmentToUI(e),
            })),
            ...rpcs.map((r) => ({
                key: r.enrollmentId, name: "RPC Training", rpc: true, status: r.status, batchDate: r.batchDate,
                fee: Number(r.totalFee), paid: Number(r.amountPaid), balance: Number(r.balance),
            })),
        ].filter((i) => i.balance > 0 && !CLOSED.includes(i.status))
            .sort((a, b) => String(a.batchDate || "9999").localeCompare(String(b.batchDate || "9999")));
        const sum = (field) => items.reduce((total, i) => total + i[field], 0);
        setDue({ items, paid: sum("paid"), fee: sum("fee"), balance: sum("balance") });
    }, [userId]);

    useRefreshOnFocus(load);
    const loadedFor = useRef(userId);
    useEffect(() => {
        // pulled down, or someone else logged in
        if (refreshing || loadedFor.current !== userId) {
            loadedFor.current = userId;
            load();
        }
    }, [refreshing, userId, load]);

    return due;
}
