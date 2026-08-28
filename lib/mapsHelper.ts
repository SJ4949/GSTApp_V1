import { Alert, Linking } from "react-native";

/**
 * Utility to launch Google Maps App or browser fallback with search query,
 * or full turn-by-turn route navigation with origin, destination, and waypoints.
 */
export async function openInGoogleMaps(options: {
  destination?: string;
  origin?: string;
  waypoints?: string[];
  query?: string;
}) {
  let url = "";

  if (options.destination) {
    const destParam = encodeURIComponent(options.destination);
    const originParam = options.origin ? `&origin=${encodeURIComponent(options.origin)}` : "";
    const waypointsParam =
      options.waypoints && options.waypoints.length > 0
        ? `&waypoints=${encodeURIComponent(options.waypoints.join("|"))}`
        : "";
    url = `https://www.google.com/maps/dir/?api=1&destination=${destParam}${originParam}${waypointsParam}`;
  } else if (options.query) {
    url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(options.query)}`;
  } else {
    url = "https://www.google.com/maps";
  }

  try {
    await Linking.openURL(url);
  } catch (error) {
    Alert.alert("Unable to open Google Maps", "Please ensure Google Maps is installed on your device.");
  }
}
