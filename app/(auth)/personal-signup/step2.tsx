import { useRegisterMutation } from "@/store/authApiSlice";
import { setCredentials } from "@/store/authSlice";
import { useAppDispatch } from "@/store/hooks";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { router, useLocalSearchParams } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useState } from "react";
import { Alert, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFieldColors } from "../../(app)/personal/tokens";

const INTERESTS = [
  "🏔️ Trekking", "🏖️ Beach", "🍜 Food Tourism", "🏛️ Heritage",
  "🌿 Nature", "🎒 Backpacking", "🏂 Snow Sports", "🚴 Cycling",
  "📸 Photography", "🌊 Water Sports", "🕌 Spiritual", "🌆 City Breaks",
  "🪂 Adventure", "🌍 International",
];

const TRAVEL_STYLE = ["Budget", "Mid-range", "Luxury", "Backpacker", "Road Tripper"];

const LANGUAGES = ["English", "Hindi", "Tamil", "Bengali", "Marathi"];

export default function PersonalSignupStep2() {
  const C = useFieldColors();
  const { name, email, password, phone } = useLocalSearchParams<{
    name: string; email: string; password: string; phone: string;
  }>();

  const [selectedInterests, setSelectedInterests] = useState<string[]>(["🏔️ Trekking", "🌿 Nature"]);
  const [selectedStyle, setSelectedStyle] = useState("Mid-range");
  const [selectedLang, setSelectedLang] = useState("English");

  const dispatch = useAppDispatch();
  const [register, { isLoading }] = useRegisterMutation();

  function toggleInterest(item: string) {
    setSelectedInterests((prev) =>
      prev.includes(item) ? prev.filter((i) => i !== item) : [...prev, item]
    );
  }

  async function handleFinish() {
    if (selectedInterests.length < 2) {
      Alert.alert("Interests", "Please pick at least 2 travel interests.");
      return;
    }
    try {
      const result = await register({
        name: name ?? "",
        email: email ?? "",
        password: password ?? "",
        phone: phone ?? "",
        type: "personal",
        deviceId: "app",
      }).unwrap();

      const payload = result?.data ?? result;
      const user = payload?.user ?? payload;
      const token = payload?.accessToken ?? payload?.token;
      const refreshToken = payload?.refreshToken ?? null;
      const auth = { user, token, userType: "personal" as const, refreshToken };

      dispatch(setCredentials(auth));
      await AsyncStorage.setItem("gst_auth_user", JSON.stringify(auth));
      router.replace("/(app)/(personal-tabs)/home");
    } catch (err: any) {
      const isFetchError = err?.status === "FETCH_ERROR";
      const msg = isFetchError
        ? "Cannot reach server. Make sure your phone is on the same Wi-Fi as your laptop and the backend is running."
        : (err?.data?.message ?? err?.data?.error ?? `Registration failed (${err?.status ?? "unknown error"}). Please try again.`);
      Alert.alert("Error", msg);
    }
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.cream }} edges={["top", "bottom"]}>
      <StatusBar style="dark" backgroundColor={C.lilac} />
      <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={{ backgroundColor: C.lilac, paddingTop: 12, paddingBottom: 20, paddingHorizontal: 18 }}>
          <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 12 }}>
            <TouchableOpacity onPress={() => router.back()} style={{ marginRight: 10 }}>
              <Text style={{ fontSize: 20, color: "#fff" }}>←</Text>
            </TouchableOpacity>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 14, fontWeight: "600", color: "#fff" }}>Your Travel DNA 🧬</Text>
              <Text style={{ fontSize: 10, color: "rgba(255,255,255,0.6)", marginTop: 2 }}>
                Step 2 of 2 · Personalise your experience
              </Text>
            </View>
          </View>
          <View style={{ flexDirection: "row", gap: 5 }}>
            <View style={{ flex: 1, height: 3, borderRadius: 2, backgroundColor: "rgba(255,255,255,0.4)" }} />
            <View style={{ flex: 1, height: 3, borderRadius: 2, backgroundColor: "#fff" }} />
          </View>
        </View>

        <View style={{ padding: 16 }}>
          {/* Profile preview */}
          <View style={{
            backgroundColor: "#fff", borderWidth: 1.5, borderColor: C.border, borderRadius: 12,
            padding: 12, marginBottom: 16, flexDirection: "row", alignItems: "center", gap: 10,
          }}>
            <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: C.coralBg, alignItems: "center", justifyContent: "center" }}>
              <Text style={{ fontSize: 22 }}>😊</Text>
            </View>
            <View>
              <Text style={{ fontSize: 14, fontWeight: "700", color: C.text }}>{name ?? "Traveller"}</Text>
              <Text style={{ fontSize: 11, color: C.coral }}>{email ?? ""}</Text>
              <Text style={{ fontSize: 9, color: C.muted }}>Your traveller account</Text>
            </View>
          </View>

          {/* Travel interests */}
          <SectionHead title="Travel Interests *" sub="Pick at least 2" />
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 7, marginBottom: 16 }}>
            {INTERESTS.map((item) => {
              const on = selectedInterests.includes(item);
              return (
                <TouchableOpacity
                  key={item}
                  onPress={() => toggleInterest(item)}
                  style={{
                    paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20, borderWidth: 1.5,
                    borderColor: on ? C.coral : C.border, backgroundColor: on ? C.coralBg : "#fff",
                  }}
                  activeOpacity={0.7}
                >
                  <Text style={{ fontSize: 10, color: on ? C.coral : C.muted, fontWeight: on ? "600" : "400" }}>
                    {item}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Travel style */}
          <SectionHead title="Travel Style" />
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 7, marginBottom: 16 }}>
            {TRAVEL_STYLE.map((s) => {
              const on = selectedStyle === s;
              return (
                <TouchableOpacity
                  key={s}
                  onPress={() => setSelectedStyle(s)}
                  style={{
                    paddingHorizontal: 12, paddingVertical: 5, borderRadius: 20, borderWidth: 1.5,
                    borderColor: on ? C.lilac : C.border, backgroundColor: on ? C.lilacBg : "#fff",
                  }}
                  activeOpacity={0.7}
                >
                  <Text style={{ fontSize: 10, color: on ? C.lilac : C.muted, fontWeight: on ? "600" : "400" }}>{s}</Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Language */}
          <SectionHead title="Primary Language" />
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 7, marginBottom: 20 }}>
            {LANGUAGES.map((lang) => {
              const on = selectedLang === lang;
              return (
                <TouchableOpacity
                  key={lang}
                  onPress={() => setSelectedLang(lang)}
                  style={{
                    paddingHorizontal: 12, paddingVertical: 5, borderRadius: 20, borderWidth: 1.5,
                    borderColor: on ? C.navy : C.border, backgroundColor: on ? C.navy : "#fff",
                  }}
                  activeOpacity={0.7}
                >
                  <Text style={{ fontSize: 10, color: on ? "#fff" : C.muted, fontWeight: on ? "600" : "400" }}>{lang}</Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Privacy banner */}
          <View style={{
            backgroundColor: C.amberLight, borderLeftWidth: 3, borderLeftColor: C.amber,
            borderRadius: 10, padding: 10, flexDirection: "row", gap: 8, alignItems: "flex-start", marginBottom: 16,
          }}>
            <Text style={{ fontSize: 13 }}>💡</Text>
            <Text style={{ fontSize: 10, color: "#8B6A3A", lineHeight: 15, flex: 1 }}>
              Your travel interests help Mango AI suggest better trips and connect you with the right businesses.
            </Text>
          </View>

          <TouchableOpacity
            onPress={handleFinish}
            disabled={isLoading}
            style={{ backgroundColor: isLoading ? C.border : C.coral, borderRadius: 12, padding: 13, alignItems: "center", marginBottom: 20 }}
            activeOpacity={0.85}
          >
            <Text style={{ fontSize: 13, fontWeight: "700", color: "#fff" }}>
              {isLoading ? "Creating account…" : "🚀 Start Exploring!"}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function SectionHead({ title, sub }: { title: string; sub?: string }) {
  const C = useFieldColors();
  return (
    <View style={{ marginBottom: 8 }}>
      <Text style={{ fontSize: 11, fontWeight: "700", color: C.navy }}>
        {title} {sub && <Text style={{ fontWeight: "400", color: C.muted }}>{sub}</Text>}
      </Text>
    </View>
  );
}
