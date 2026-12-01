import { useEffect, useRef } from "react";
import { useSelector } from "react-redux";
import { syncEngagement } from "../service/engagementApi";

const DEBOUNCE_MS = 4000;

const toCartItem = (item) => {
  const rawType = String(item?.type ?? "").toLowerCase();
  return {
    type: rawType.includes("service") ? "service" : "product",
    id: String(item?.id ?? ""),
    name: String(item?.name ?? item?.productName ?? ""),
    quantity: Number(item?.quantity) || 1,
  };
};

const toWishlistItem = (item) => ({
  type: String(item?.type ?? "").toLowerCase(),
  id: String(item?.id ?? item?.courseId ?? ""),
  name: String(
    item?.name ??
      item?.productName ??
      item?.courseName ??
      item?.title ??
      item?.service_name ??
      ""
  ),
  quantity: null,
});

export default function useEngagementSync(){
  const isLoggedIn = useSelector((state) => state.auth.isLoggedIn);
  const userId = useSelector((state) => state.auth.user?.id);
  const cartItems = useSelector((state) => state.cart.items);
  const wishlistItems = useSelector((state) => state.wishlist.items);
  const lastSyncedRef = useRef("");

   useEffect(() => {
    if (!isLoggedIn || !userId) {
      lastSyncedRef.current = "";
      return undefined;
    }

    const payload = {
      cart: cartItems.map(toCartItem),
      wishlist: wishlistItems.map(toWishlistItem),
    };
    const serialized = JSON.stringify(payload);
    if (serialized === lastSyncedRef.current) {
      return undefined;
    }

    const timer = setTimeout(async () => {
      try {
        await syncEngagement(payload);
        lastSyncedRef.current = serialized;
      } catch (error) {
        console.error(error);
      }
    }, DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [isLoggedIn, userId, cartItems, wishlistItems]);

} 