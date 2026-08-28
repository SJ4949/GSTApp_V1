import AsyncStorage from "@react-native-async-storage/async-storage";
import { configureStore } from "@reduxjs/toolkit";
import { setupListeners } from "@reduxjs/toolkit/query/react";
import type { Middleware } from "redux";
import { apiSlice } from "./apiSlice";
import authReducer from "./authSlice";

// ── Queries whose results are persisted to AsyncStorage ────────────────────
// Each entry: { endpoint, args, ttl }
// `args` must exactly match what the hook passes (undefined for void queries).
const PERSISTED: Array<{ endpoint: string; args: any; ttl: number }> = [
  { endpoint: "getExploreListings",   args: undefined,    ttl: 10 * 60_000 },
  { endpoint: "getExploreListings",   args: { limit: 6 }, ttl: 10 * 60_000 },
  { endpoint: "getBusinessListings",  args: undefined,    ttl:  5 * 60_000 },
  { endpoint: "getMyBookings",        args: undefined,    ttl:  5 * 60_000 },
  { endpoint: "getBusinessBookings",  args: undefined,    ttl:  5 * 60_000 },
  { endpoint: "getNotifications",     args: undefined,    ttl:  2 * 60_000 },
  { endpoint: "getChatThreads",       args: undefined,    ttl:  2 * 60_000 },
  { endpoint: "getBusinessReviews",   args: undefined,    ttl: 10 * 60_000 },
  { endpoint: "getBusinessAnalytics", args: undefined,    ttl:  5 * 60_000 },
  { endpoint: "getProfile",           args: undefined,    ttl: 30 * 60_000 },
];

function cacheKey(endpoint: string, args: any) {
  return `gst_cache_${endpoint}_${args !== undefined ? JSON.stringify(args) : "void"}`;
}

// Middleware: whenever an RTK Query query succeeds, save the result to AsyncStorage.
const persistCacheMiddleware: Middleware = () => (next) => (action: any) => {
  const result = next(action);
  if (
    typeof action.type === "string" &&
    action.type.endsWith("/fulfilled") &&
    action.meta?.arg?.type === "query" &&
    action.meta?.arg?.endpointName
  ) {
    const { endpointName, originalArgs } = action.meta.arg;
    const key = cacheKey(endpointName, originalArgs);
    AsyncStorage.setItem(
      key,
      JSON.stringify({ data: action.payload, timestamp: Date.now() })
    ).catch(() => {});
  }
  return result;
};

export const store = configureStore({
  reducer: {
    [apiSlice.reducerPath]: apiSlice.reducer,
    auth: authReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(apiSlice.middleware, persistCacheMiddleware),
});

// Call from _layout.tsx after auth is rehydrated.
// Loads any still-fresh API cache from AsyncStorage so screens render
// instantly with cached data before the network re-fetch completes.
export async function rehydrateApiCache() {
  const now = Date.now();
  for (const { endpoint, args, ttl } of PERSISTED) {
    try {
      const raw = await AsyncStorage.getItem(cacheKey(endpoint, args));
      if (!raw) continue;
      const { data, timestamp } = JSON.parse(raw);
      if (now - timestamp > ttl) continue; // stale — skip, let the network fetch run
      store.dispatch(
        (apiSlice.util.upsertQueryData as any)(endpoint, args, data)
      );
    } catch (_) {}
  }
}

// required for refetchOnFocus / refetchOnReconnect to work
setupListeners(store.dispatch);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
