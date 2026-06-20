import {
  selectCurrentUser,
  selectUserType,
  setCredentials,
} from "@/store/authSlice";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { store } from "@/store/store";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Slot, useRouter, useSegments } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, View } from "react-native";
import { Provider } from "react-redux";

function RouteGuard() {
  const [isReady, setIsReady] = useState(false);
  const user = useAppSelector(selectCurrentUser);
  const userType = useAppSelector(selectUserType);
  const dispatch = useAppDispatch();
  const segments = useSegments() as string[];
  const router = useRouter();

  useEffect(() => {
    const hydrate = async () => {
      try {
        const stored = await AsyncStorage.getItem("gst_auth_user");
        if (stored) {
          const { user, token, userType } = JSON.parse(stored);
          dispatch(setCredentials({ user, token, userType }));
        }
      } catch (_) {
        // corrupted storage — ignore and proceed unauthenticated
      } finally {
        setIsReady(true);
      }
    };
    hydrate();
  }, []); // runs once on mount

  // ── 2. Route guard — runs after hydration is complete ───────────────────
  useEffect(() => {
    if (!isReady) return;

    const inAuthGroup = segments[0] === "(auth)";
    const inAppGroup = segments[0] === "(app)";
    // Allow authenticated users to finish multi-step business onboarding
    const inBizOnboarding = segments.some((s) => s === "biz-signup");

    if (user && inAuthGroup && !inBizOnboarding) {
      const destination =
        userType === "business"
          ? "/(app)/(tabs)/home"
          : "/(app)/(personal-tabs)/home";
      router.replace(destination as any);
    } else if (!user && inAppGroup) {
      router.replace("/" as any);
    }
  }, [user, userType, isReady, segments]);

  if (!isReady) {
    return (
      <View className="flex-1 items-center justify-center bg-amber-50">
        <ActivityIndicator size="large" color="#0d9488" />
      </View>
    );
  }

  return <Slot />;
}

export default function RootLayout() {
  return (
    <Provider store={store}>
      <RouteGuard />
    </Provider>
  );
}