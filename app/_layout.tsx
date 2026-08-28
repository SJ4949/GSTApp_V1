import {
  selectCurrentUser,
  selectUserType,
  setCredentials,
} from "@/store/authSlice";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { rehydrateApiCache, store } from "@/store/store";
import { PersonaGate } from "@/components/PersonaGate";
import { ThemeProvider } from "@/theme";
import {
  Manrope_400Regular,
  Manrope_500Medium,
  Manrope_600SemiBold,
  Manrope_700Bold,
} from "@expo-google-fonts/manrope";
import { Sora_600SemiBold, Sora_700Bold } from "@expo-google-fonts/sora";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFonts } from "expo-font";
import { Slot, useRouter, useSegments } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect, useState } from "react";
import { Provider } from "react-redux";

// The native splash is a plain white frame (no image) held only while the
// app boots and auth hydrates — it drops instantly once the first screen
// mounts, so launch reads as "the animation just starts".
SplashScreen.preventAutoHideAsync().catch(() => {});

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
          const { user, token, userType, refreshToken } = JSON.parse(stored);
          dispatch(setCredentials({ user, token, userType, refreshToken: refreshToken ?? null }));
          // Pre-populate RTK Query cache from AsyncStorage so screens render
          // instantly with the last-known data while the network refetch runs.
          await rehydrateApiCache();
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
    // The root landing screen sits outside both groups (segments is empty
    // or the first segment is undefined).
    const onLandingScreen = segments.length === 0 || segments[0] === undefined;
    // Allow authenticated users to finish multi-step business onboarding
    const inBizOnboarding = segments.some((s) => s === "biz-signup");

    if (user && (inAuthGroup || onLandingScreen) && !inBizOnboarding) {
      // User already logged in — skip landing / sign-in and go straight home
      const destination =
        userType === "business"
          ? "/(app)/(tabs)/home"
          : "/(app)/(personal-tabs)/home";
      router.replace(destination as any);
    } else if (!user && inAppGroup) {
      router.replace("/" as any);
    }
  }, [user, userType, isReady, segments]);

  // Safety net: if the destination screen doesn't hide the splash itself
  // (e.g. authenticated users who skip the landing screen), release it here.
  useEffect(() => {
    if (!isReady) return;
    const t = setTimeout(() => SplashScreen.hideAsync().catch(() => {}), 400);
    return () => clearTimeout(t);
  }, [isReady]);

  // Native splash stays up while hydrating — no loader flash.
  if (!isReady) return null;

  return <Slot />;
}

export default function RootLayout() {
  // Alpenglow typefaces load behind the native splash, alongside auth
  // hydration — no flash of system fonts. fontError falls through so a
  // font CDN hiccup can never brick the app (system fonts render instead).
  const [fontsLoaded, fontError] = useFonts({
    Sora_600SemiBold,
    Sora_700Bold,
    Manrope_400Regular,
    Manrope_500Medium,
    Manrope_600SemiBold,
    Manrope_700Bold,
  });

  if (!fontsLoaded && !fontError) return null;

  return (
    <Provider store={store}>
      <ThemeProvider>
        {/* Personal routes render in Fieldnotes, business routes in Alpenglow */}
        <PersonaGate>
          <RouteGuard />
        </PersonaGate>
      </ThemeProvider>
    </Provider>
  );
}