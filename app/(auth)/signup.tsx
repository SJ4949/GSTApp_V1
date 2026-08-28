import { Feather, Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useState } from "react";
import { Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import SignUpForm from "../../components/SignUpForm";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "../../components/ui/tabs";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useAppDispatch } from "../../store/hooks";
import { setCredentials } from "../../store/authSlice";

export default function SignUp() {
  const [activeTab, setActiveTab] = useState("personal");
  const router = useRouter();
  const dispatch = useAppDispatch();

  const handlePersonalSignUp = async (data: any) => {
    if (data?.token) {
      const refreshToken = data?.refreshToken ?? null;
      dispatch(setCredentials({ user: data.user, token: data.token, userType: "personal", refreshToken }));
      await AsyncStorage.setItem("gst_auth_user", JSON.stringify({ user: data.user, token: data.token, userType: "personal", refreshToken }));
      router.replace("/(app)/(tabs)/home" as any);
    }
  };

  const handleBusinessSignUp = async (data: any) => {
    if (data?.token) {
      const refreshToken = data?.refreshToken ?? null;
      dispatch(setCredentials({ user: data.user, token: data.token, userType: "business", refreshToken }));
      await AsyncStorage.setItem("gst_auth_user", JSON.stringify({ user: data.user, token: data.token, userType: "business", refreshToken }));
      // RouteGuard will handle the redirect to /(app)/(tabs)/biz
    }
  };

  return (
    <>
      <StatusBar style="dark" backgroundColor="#fff" />
      <SafeAreaView className="flex-1 bg-slate-100">
        <View className="absolute bottom-0 left-0 right-0 bg-amber-50 h-screen" />

        <View className="flex-1 px-[22px] pt-[34px] mt-[40px] pb-[32px]">
          {/* Logo */}
          <View className="w-[84px] h-[84px] rounded-[28px] bg-teal-400 self-center justify-center items-center mb-[20px] shadow-lg">
            <Ionicons name="location-outline" size={34} color="#ffffff" />
          </View>

          <Text className="text-center text-[24px] font-extrabold text-slate-900">
            Create an Account
          </Text>

          <Text className="text-center mt-[8px] text-slate-500 italic text-[14px] mb-[34px]">
            "Join us to explore the world, your way."
          </Text>

          {/* Tabs */}
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="flex-row bg-slate-200 rounded-[14px] p-1 h-13 w-full">
              <TabsTrigger
                value="personal"
                className={`flex-1 h-[42px] rounded-[11px] flex-row justify-center items-center ${
                  activeTab === "personal" ? "bg-white shadow-md" : ""
                }`}
              >
                <Feather
                  name="user"
                  size={16}
                  color={activeTab === "personal" ? "#0d9488" : "#64748b"}
                />
                <Text
                  className={`ml-[6px] font-bold text-[13px] ${
                    activeTab === "personal"
                      ? "text-teal-600"
                      : "text-slate-500"
                  }`}
                >
                  Personal
                </Text>
              </TabsTrigger>

              <TabsTrigger
                value="business"
                className={`flex-1 h-11 rounded-[11px] flex-row justify-center items-center ${
                  activeTab === "business" ? "bg-white shadow-md" : ""
                }`}
              >
                <Feather
                  name="briefcase"
                  size={16}
                  color={activeTab === "business" ? "#ea580c" : "#64748b"}
                />
                <Text
                  className={`ml-[6px] font-bold text-[13px] ${
                    activeTab === "business"
                      ? "text-orange-600"
                      : "text-slate-500"
                  }`}
                >
                  Business
                </Text>
              </TabsTrigger>
            </TabsList>

            <TabsContent value="personal" className="mt-5">
              <SignUpForm type="personal" onSuccess={handlePersonalSignUp} />
            </TabsContent>

            <TabsContent value="business" className="mt-5">
              <SignUpForm type="business" onSuccess={handleBusinessSignUp} />
            </TabsContent>
          </Tabs>
        </View>
      </SafeAreaView>
    </>
  );
}
