import { useLocalSearchParams, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useState } from "react";
import {
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { StepColors, useStepColors } from "@/theme/stepColors";

function StepDots({ current, total }: { current: number; total: number }) {
  const C = useStepColors();
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 6,
        paddingVertical: 10,
      }}
    >
      {Array.from({ length: total }).map((_, i) => (
        <View
          key={i}
          style={{
            height: 8,
            borderRadius: 4,
            backgroundColor:
              i < current ? C.green : i === current ? C.amber : C.border,
            width: i === current ? 24 : 8,
          }}
        />
      ))}
    </View>
  );
}

export default function BizSignupStep4() {
  const C = useStepColors();
  const router = useRouter();
  const { bizName, categories, plan } = useLocalSearchParams<{ bizName: string; categories: string; plan: string }>();
  const [street, setStreet] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [pin, setPin] = useState("");
  const [search, setSearch] = useState("");
  const [regions, setRegions] = useState<string[]>([]);

  const SUGGESTIONS = [
    "Shimla",
    "Manali",
    "Dharamshala",
    "Kufri",
    "Kasauli",
    "Spiti Valley",
  ];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.surface }} edges={["top", "bottom"]}>
      <StatusBar style="dark" backgroundColor={C.navy} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <ScrollView
        style={{ flex: 1 }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View
          style={{
            backgroundColor: C.ink,
            paddingHorizontal: 20,
            paddingTop: 30,
            paddingBottom: 24,
            alignItems: "center",
          }}
        >
          <Text style={{ fontSize: 32, marginBottom: 8 }}>📍</Text>
          <Text
            style={{
              fontSize: 22,
              fontWeight: "700",
              color: "#fff",
              marginBottom: 4,
            }}
          >
            Business Location
          </Text>
          <Text style={{ fontSize: 11, color: "rgba(255,255,255,0.5)" }}>
            Address & areas you operate in
          </Text>
        </View>

        <StepDots current={3} total={5} />
        <Text
          style={{
            fontSize: 10,
            fontWeight: "600",
            color: C.muted,
            textAlign: "center",
            textTransform: "uppercase",
            letterSpacing: 0.8,
            marginBottom: 12,
          }}
        >
          Step 4 of 5 — Address & Area
        </Text>

        <View style={{ paddingHorizontal: 16, paddingBottom: 24 }}>
          <Text style={secDiv(C)}>Registered Address</Text>

          <View style={{ marginBottom: 10 }}>
            <Text style={lbl(C)}>
              Street / Area <Text style={{ color: C.amber }}>*</Text>
            </Text>
            <TextInput
              value={street}
              onChangeText={setStreet}
              style={inp(C)}
              placeholder="e.g. The Ridge, Cart Road"
              placeholderTextColor={C.muted}
            />
          </View>
          <View style={{ flexDirection: "row", gap: 8, marginBottom: 10 }}>
            <View style={{ flex: 1 }}>
              <Text style={lbl(C)}>
                City <Text style={{ color: C.amber }}>*</Text>
              </Text>
              <TextInput
                value={city}
                onChangeText={setCity}
                style={inp(C)}
                placeholder="City"
                placeholderTextColor={C.muted}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={lbl(C)}>
                State <Text style={{ color: C.amber }}>*</Text>
              </Text>
              <TextInput
                value={state}
                onChangeText={setState}
                style={inp(C)}
                placeholder="State"
                placeholderTextColor={C.muted}
              />
            </View>
          </View>
          <View style={{ flexDirection: "row", gap: 8, marginBottom: 14 }}>
            <View style={{ flex: 1 }}>
              <Text style={lbl(C)}>
                PIN Code <Text style={{ color: C.amber }}>*</Text>
              </Text>
              <TextInput
                value={pin}
                onChangeText={setPin}
                style={inp(C)}
                placeholder="6 digits"
                keyboardType="number-pad"
                maxLength={6}
                placeholderTextColor={C.muted}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={lbl(C)}>Country</Text>
              <View style={[inp(C), { justifyContent: "center" }]}>
                <Text style={{ fontSize: 12, color: C.text }}>India 🇮🇳 ›</Text>
              </View>
            </View>
          </View>

          <Text style={secDiv(C)}>Areas of Operation (up to 20)</Text>
          <TextInput
            value={search}
            onChangeText={setSearch}
            style={[inp(C), { marginBottom: 8 }]}
            placeholder="🔍  Search city or district…"
            placeholderTextColor={C.muted}
          />

          {search.length > 0 && (
            <View
              style={{
                backgroundColor: C.surface,
                borderWidth: 1.5,
                borderColor: C.border,
                borderRadius: 10,
                marginBottom: 8,
                overflow: "hidden",
              }}
            >
              {SUGGESTIONS.filter(
                (s) =>
                  s.toLowerCase().includes(search.toLowerCase()) &&
                  !regions.includes(s),
              )
                .slice(0, 4)
                .map((s) => (
                  <TouchableOpacity
                    key={s}
                    onPress={() => {
                      setRegions((p) => [...p, s]);
                      setSearch("");
                    }}
                    style={{
                      padding: 10,
                      borderBottomWidth: 1,
                      borderBottomColor: C.border,
                    }}
                  >
                    <Text style={{ fontSize: 12, color: C.text }}>+ {s}</Text>
                  </TouchableOpacity>
                ))}
            </View>
          )}

          <View
            style={{
              height: 100,
              backgroundColor: "#E8F4E8",
              borderRadius: 12,
              alignItems: "center",
              justifyContent: "center",
              gap: 4,
              marginBottom: 8,
            }}
          >
            <Text style={{ fontSize: 24 }}>🗺️</Text>
            <Text style={{ fontSize: 11, color: "#4A7A5A" }}>
              Search to add regions
            </Text>
          </View>

          {regions.length > 0 && (
            <View
              style={{
                flexDirection: "row",
                flexWrap: "wrap",
                gap: 6,
                marginBottom: 8,
              }}
            >
              {regions.map((r) => (
                <View
                  key={r}
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 6,
                    paddingHorizontal: 10,
                    paddingVertical: 5,
                    borderRadius: 20,
                    backgroundColor: C.ink,
                  }}
                >
                  <Text style={{ fontSize: 10, color: "#fff" }}>{r}</Text>
                  <TouchableOpacity
                    onPress={() => setRegions((p) => p.filter((x) => x !== r))}
                  >
                    <Text
                      style={{ fontSize: 12, color: "rgba(255,255,255,0.5)" }}
                    >
                      ×
                    </Text>
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          )}

          <View
            style={{
              backgroundColor: C.blueBg,
              borderRadius: 10,
              padding: 10,
              flexDirection: "row",
              gap: 8,
              marginBottom: 16,
            }}
          >
            <Text style={{ fontSize: 13 }}>ℹ️</Text>
            <Text
              style={{ fontSize: 10, color: C.blue, flex: 1, lineHeight: 15 }}
            >
              You can update areas of operation anytime in Profile → Areas of
              Operation.
            </Text>
          </View>

          <View style={{ flexDirection: "row", gap: 8 }}>
            <TouchableOpacity
              onPress={() => router.back()}
              style={{
                flex: 1,
                borderWidth: 1.5,
                borderColor: C.border,
                borderRadius: 10,
                padding: 12,
                alignItems: "center",
              }}
            >
              <Text
                style={{ fontSize: 12, fontWeight: "500", color: C.muted }}
              >
                Back
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => router.push({
                pathname: "/(auth)/biz-signup/step5" as any,
                params: {
                  bizName: bizName ?? "",
                  categories: categories ?? "[]",
                  plan: plan ?? "free",
                  street: street.trim(),
                  city: city.trim(),
                  state: state.trim(),
                  pin: pin.trim(),
                  areas: JSON.stringify(regions),
                },
              })}
              style={{ flex: 1, backgroundColor: C.amber, borderRadius: 10, padding: 12, alignItems: "center" }}
            >
              <Text style={{ fontSize: 12, fontWeight: "600", color: "#fff" }}>Continue</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const secDiv = (C: StepColors) => ({
  fontSize: 10,
  fontWeight: "600" as const,
  letterSpacing: 0.7,
  textTransform: "uppercase" as const,
  color: C.muted,
  marginBottom: 8,
  paddingBottom: 4,
  borderBottomWidth: 1,
  borderBottomColor: C.border,
});
const lbl = (C: StepColors) => ({
  fontSize: 10,
  fontWeight: "600" as const,
  letterSpacing: 0.7,
  textTransform: "uppercase" as const,
  color: C.muted,
  marginBottom: 4,
});
const inp = (C: StepColors) => ({
  backgroundColor: C.surface,
  borderWidth: 1.5,
  borderColor: C.border,
  borderRadius: 10,
  paddingHorizontal: 12,
  paddingVertical: 9,
  fontSize: 12,
  color: C.text,
  minHeight: 36,
});
