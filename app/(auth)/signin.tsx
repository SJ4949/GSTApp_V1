import { Feather, Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useRef, useState } from "react";
import { Alert, Animated, Image, Platform, Text, TouchableOpacity, View, type ViewStyle } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import BusinessForm from "../../components/BusinessForm";
import PersonalForm from "../../components/PersonalForm";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "../../components/ui/tabs";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useAppDispatch } from "../../store/hooks";
import { setCredentials } from "../../store/authSlice";
import { ResponsiveFontSizes } from "@/lib/responsiveFontSize";
import { useGoogleSignInMutation, useAppleSignInMutation } from "../../store/apiSlice";
import * as WebBrowser from "expo-web-browser";
import * as Google from "expo-auth-session/providers/google";
import * as AppleAuthentication from "expo-apple-authentication";
import { getDeviceId } from "../../lib/deviceId";

WebBrowser.maybeCompleteAuthSession();

// Explotoe brand palette — matches the launch screen
const NAVY = "#2C4A63";
const ORANGE = "#C4702F";
const CREAM = "#FFF9F1";
const MASCOT = require("../../assets/images/explotoe-mascot.png");

// Rise-and-fade entrance used to stagger the screen in after the launch
// screen's warm exit — the login should feel like the story continuing.
function Rise({ delay, dy = 18, style, children }: { delay: number; dy?: number; style?: ViewStyle; children: React.ReactNode }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.spring(v, { toValue: 1, friction: 9, tension: 60, delay, useNativeDriver: true }).start();
  }, [v, delay]);
  return (
    <Animated.View
      style={[
        style,
        {
          opacity: v.interpolate({ inputRange: [0, 1], outputRange: [0, 1], extrapolate: "clamp" }),
          transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [dy, 0] }) }],
        },
      ]}
    >
      {children}
    </Animated.View>
  );
}

export default function SignIn() {
  // Allow callers to preselect a tab, e.g. account-switch → business sign-in.
  const { tab } = useLocalSearchParams<{ tab?: string }>();
  const [activeTab, setActiveTab] = useState(tab === "business" ? "business" : "personal");
  const router = useRouter();
  const dispatch = useAppDispatch();
  const [googleSignIn] = useGoogleSignInMutation();
  const [appleSignIn] = useAppleSignInMutation();

  // expo-auth-session Google provider — replace EXPO_PUBLIC_GOOGLE_CLIENT_ID in .env
  const [_request, googleResponse, promptGoogleLogin] = Google.useAuthRequest({
    clientId: process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID ?? "",
    iosClientId: process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID ?? "",
    androidClientId: process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID ?? "",
  });

  const handleSocialAuthResponse = async (data: any, userType: string) => {
    const d = data?.data ?? data;
    const token: string = d?.accessToken ?? d?.token;
    const refreshToken: string = d?.refreshToken ?? "";
    if (!token) return;
    dispatch(setCredentials({ user: d.user, token, userType: userType as "personal" | "business", refreshToken }));
    await AsyncStorage.setItem("gst_auth_user", JSON.stringify({ user: d.user, token, userType, refreshToken }));
    if (userType === "personal") {
      router.replace("/(app)/(personal-tabs)/home" as any);
    } else {
      router.replace("/(app)/(tabs)/home" as any);
    }
  };

  const handleGoogleSignIn = async () => {
    const result = await promptGoogleLogin();
    if (result?.type !== "success") return;
    const idToken = result.authentication?.idToken;
    if (!idToken) { Alert.alert("Google Sign-In", "Could not retrieve ID token."); return; }
    try {
      const deviceId = await getDeviceId();
      const res = await googleSignIn({ idToken, type: activeTab, deviceId }).unwrap();
      await handleSocialAuthResponse(res, activeTab);
    } catch (err: any) {
      Alert.alert("Google Sign-In failed", err?.data?.error ?? "Please try again.");
    }
  };

  const handleAppleSignIn = async () => {
    try {
      const credential = await AppleAuthentication.signInAsync({
        requestedScopes: [
          AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
          AppleAuthentication.AppleAuthenticationScope.EMAIL,
        ],
      });
      const name = [credential.fullName?.givenName, credential.fullName?.familyName].filter(Boolean).join(" ") || "Apple User";
      const deviceId = await getDeviceId();
      const res = await appleSignIn({
        identityToken: credential.identityToken ?? "",
        type: activeTab,
        deviceId,
        name,
      }).unwrap();
      await handleSocialAuthResponse(res, activeTab);
    } catch (err: any) {
      if (err?.code === "ERR_CANCELED") return; // user dismissed
      Alert.alert("Apple Sign-In failed", err?.data?.error ?? "Please try again.");
    }
  };

  const handlePersonalSignIn = async (data: any) => {
    if (data?.token) {
      const refreshToken = data?.refreshToken ?? null;
      dispatch(setCredentials({ user: data.user, token: data.token, userType: "personal", refreshToken }));
      await AsyncStorage.setItem("gst_auth_user", JSON.stringify({ user: data.user, token: data.token, userType: "personal", refreshToken }));
      router.replace("/(app)/(personal-tabs)/home" as any);
    }
  };

  const handleBusinessSignIn = async (data: any) => {
    const token = data?.accessToken ?? data?.token;
    if (token) {
      const refreshToken = data?.refreshToken ?? null;
      dispatch(setCredentials({ user: data.user, token, userType: "business", refreshToken }));
      await AsyncStorage.setItem("gst_auth_user", JSON.stringify({ user: data.user, token, userType: "business", refreshToken }));
      router.replace("/(app)/(tabs)/home" as any);
    }
  };

  const socialButtons = (
    <>
      {/* Social login divider */}
      <View style={{ flexDirection: "row", alignItems: "center", marginVertical: 16, gap: 10 }}>
        <View style={{ flex: 1, height: 1, backgroundColor: "#eadfd0" }} />
        <Text style={{ fontSize: 11, color: "#a89f92" }}>or sign in with</Text>
        <View style={{ flex: 1, height: 1, backgroundColor: "#eadfd0" }} />
      </View>

      {/* Google button */}
      <TouchableOpacity
        onPress={handleGoogleSignIn}
        activeOpacity={0.8}
        style={{ flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10,
          borderWidth: 1.5, borderColor: "#eadfd0", borderRadius: 12, paddingVertical: 12,
          backgroundColor: "#fff", marginBottom: 10 }}>
        <Ionicons name="logo-google" size={17} color="#DB4437" />
        <Text style={{ fontSize: 13, fontWeight: "600", color: "#1e293b" }}>Continue with Google</Text>
      </TouchableOpacity>

      {/* Apple button — iOS only */}
      {Platform.OS === "ios" && (
        <TouchableOpacity
          onPress={handleAppleSignIn}
          activeOpacity={0.8}
          style={{ flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10,
            borderRadius: 12, paddingVertical: 12, backgroundColor: "#000", marginBottom: 10 }}>
          <Ionicons name="logo-apple" size={18} color="#fff" />
          <Text style={{ fontSize: 13, fontWeight: "600", color: "#fff" }}>Continue with Apple</Text>
        </TouchableOpacity>
      )}
    </>
  );

  return (
    <>
      <StatusBar style="dark" backgroundColor={CREAM} />
      <SafeAreaView className="flex-1" style={{ backgroundColor: CREAM }}>
        {/* soft warm glow, echoing the launch screen's halo */}
        <View
          pointerEvents="none"
          style={{ position: "absolute", top: -120, right: -100, width: 280, height: 280, borderRadius: 140, backgroundColor: "rgba(224,138,60,0.08)" }}
        />
        <View
          pointerEvents="none"
          style={{ position: "absolute", bottom: -140, left: -110, width: 300, height: 300, borderRadius: 150, backgroundColor: "rgba(44,74,99,0.05)" }}
        />

        <View className="flex-1 px-[22px] pt-[34px] mt-[40px] pb-[32px]">
          {/* Logo — the mascot carries over from the launch screen */}
          <Rise delay={0} dy={26}>
            <View
              className="self-center justify-center items-center mb-[18px]"
              style={{
                width: 98, height: 98, borderRadius: 30, backgroundColor: "#fff",
                shadowColor: NAVY, shadowOpacity: 0.18, shadowRadius: 14, shadowOffset: { width: 0, height: 8 }, elevation: 7,
              }}
            >
              <Image source={MASCOT} style={{ width: 76, height: 80 }} resizeMode="contain" />
            </View>
          </Rise>

          <Rise delay={90} dy={16}>
            <Text className="text-center text-[26px] font-extrabold" style={{ color: NAVY, letterSpacing: 0.3 }}>
              Explotoe
            </Text>
          </Rise>

          <Rise delay={160} dy={14}>
            <Text className="text-center mt-[6px] text-[13px] mb-[30px]" style={{ color: "#8a8177" }}>
              Sign in to continue the journey.
            </Text>
          </Rise>

          {/* Tabs */}
          <Rise delay={240} dy={14}>
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="flex-row bg-white/80 rounded-[14px] p-1 h-13 w-full" style={{ borderWidth: 1, borderColor: "#f0e6d8" }}>
                <TabsTrigger
                  value="personal"
                  className={`flex-1 h-[42px] rounded-[11px] flex-row justify-center items-center ${activeTab === "personal" ? "bg-white shadow-md" : ""
                    }`}
                >
                  <Feather
                    name="user"
                    size={16}
                    color={activeTab === "personal" ? "#0d9488" : "#64748b"}
                  />
                  <Text
                    className={`ml-[6px] font-bold text-[13px] ${activeTab === "personal"
                      ? "text-teal-600"
                      : "text-slate-500"
                      }`}
                  >
                    Personal
                  </Text>
                </TabsTrigger>

                <TabsTrigger
                  value="business"
                  className={`flex-1 h-11 rounded-[11px] flex-row justify-center items-center ${activeTab === "business" ? "bg-white shadow-md" : ""
                    }`}
                >
                  <Feather
                    name="briefcase"
                    size={16}
                    color={activeTab === "business" ? "#ea580c" : "#64748b"}
                  />
                  <Text
                    className={`ml-[6px] font-bold text-[13px] ${activeTab === "business"
                      ? "text-orange-600"
                      : "text-slate-500"
                      }`}
                  >
                    Business
                  </Text>
                </TabsTrigger>
              </TabsList>

              <TabsContent value="personal" className="mt-5">
                <Rise delay={320} dy={12}>
                  <PersonalForm onSuccess={handlePersonalSignIn} />

                  {socialButtons}

                  <TouchableOpacity
                    onPress={() => router.push("/(auth)/personal-signup/step1" as any)}
                    style={{ marginTop: 4, alignItems: "center" }}
                  >
                    <Text style={{ fontSize: ResponsiveFontSizes.sm, color: ORANGE, fontWeight: "600" }}>
                      Don&apos;t have an account?{" "}
                      <Text style={{ textDecorationLine: "underline" }}>Register as Traveller →</Text>
                    </Text>
                  </TouchableOpacity>
                </Rise>
              </TabsContent>

              <TabsContent value="business" className="mt-5">
                <Rise delay={0} dy={12}>
                  <BusinessForm onSuccess={handleBusinessSignIn} />

                  {socialButtons}

                  <TouchableOpacity
                    onPress={() => router.push("/(auth)/biz-signup/step1" as any)}
                    style={{ marginTop: 4, alignItems: "center" }}
                  >
                    <Text style={{ fontSize: ResponsiveFontSizes.sm, color: "#ea580c", fontWeight: "600" }}>
                      Don&apos;t have an account?{" "}
                      <Text style={{ textDecorationLine: "underline" }}>Register as Business →</Text>
                    </Text>
                  </TouchableOpacity>
                </Rise>
              </TabsContent>
            </Tabs>
          </Rise>
        </View>
      </SafeAreaView>
    </>
  );
}
