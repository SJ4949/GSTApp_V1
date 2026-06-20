import { Feather, Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { ImageBackground, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import "../global.css";

export default function LandingScreen() {
  const router = useRouter();

  return (
    <SafeAreaView className="flex-1 bg-teal-400 px-[22px] pt-[12px] pb-[28px] w-full">
      {/* Brand */}
      <View className="mt-[26px] h-[120px] relative">
        <View className="absolute left-[-6px] top-[130px] flex-row items-center translate-x-[18px] z-10">
          <Feather name="briefcase" size={44} color="#ecfeff" />
          <Text className="text-[18px] font-extrabold text-cyan-50 ml-[6px]">
            Get
          </Text>
        </View>

        <View className="absolute left-[35%] top-[88px] flex-row items-center -translate-x-[30px] z-10">
          <Feather name="send" size={54} color="#ecfeff" />
          <Text className="text-[23px] leading-[28px] font-extrabold text-cyan-50 ml-[6px]">
            Set
          </Text>
        </View>

        <View className="absolute right-0 top-[18px] flex-row items-center z-10">
          <Ionicons name="location" size={74} color="#ef4444" />
          <Text className="text-[36px] font-black text-cyan-50 ml-[8px]">
            Travel
          </Text>
        </View>
      </View>

      {/* Hero */}
      <View className="flex-1 mt-[-16px] relative">
        <View className="absolute top-[120px] left-[4px] w-[240px] h-[280px] rounded-[50px] rotate-[-14deg] bg-white/40" />
        <View className="absolute top-[190px] right-[4px] w-[220px] h-[280px] rounded-[50px] rotate-[12deg] bg-white/30" />

        <View className="absolute left-[8px] top-[150px] w-[205px] h-[265px] rounded-[22px] border-[10px] border-white bg-sky-400 overflow-hidden rotate-[-14deg] shadow-lg">
          <ImageBackground
            source={require("../assets/images/Mountains.jpg")}
            className="flex-1 justify-end items-center pb-[16px]"
            imageStyle={{ borderRadius: 12 }}
          >
            <Text className="text-cyan-50 font-bold text-[15px] bg-black/25 px-[10px] py-[4px] rounded-full">
              Hiking Trail
            </Text>
          </ImageBackground>
        </View>

        <View className="absolute right-[10px] top-[220px] w-[205px] h-[265px] rounded-[22px] border-[10px] border-white bg-sky-400 overflow-hidden rotate-[12deg] shadow-lg">
          <ImageBackground
            source={require("../assets/images/Coast.webp")}
            className="flex-1"
            imageStyle={{ borderRadius: 12 }}
          />
        </View>
      </View>

      <TouchableOpacity
        className="h-[56px] rounded-[38px] bg-white justify-center items-center shadow-lg"
        activeOpacity={0.9}
        onPress={() => router.push("/signin")}
      >
        <Text className="text-sky-500 text-[18px] font-semibold">
          Get Started
        </Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}
