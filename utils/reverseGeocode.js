import * as Location from "expo-location";

export const requestLocationPermission = async () => {
  const { status } = await Location.requestForegroundPermissionsAsync();
  return status === "granted";
};

export const getCurrentLocation = async () => {
  const location = await Location.getCurrentPositionAsync({});
  return { latitude: location.coords.latitude, longitude: location.coords.longitude };
};

export const reverseGeocode = async (latitude, longitude) => {
  const results = await Location.reverseGeocodeAsync({ latitude, longitude });
  if (!results || results.length === 0) return null;

  const place = results[0];
  return {
    address: [place.streetNumber, place.street, place.district].filter(Boolean).join(", "),
    city: place.city || place.subregion || "",
    state: place.region || "",
    postalCode: place.postalCode || "",
    country: place.country || "India",
  };
};