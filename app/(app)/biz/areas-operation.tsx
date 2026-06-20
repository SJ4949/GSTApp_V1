import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useState } from "react";
import {
  Alert,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { C } from "../dashboard/tokens";

const ALL_REGIONS = [
  "Shimla",
  "Manali",
  "Spiti Valley",
  "Kufri",
  "Kasauli",
  "Dharamshala",
  "Dalhousie",
  "Chail",
  "Narkanda",
  "Rampur",
  "Sangla",
  "Kinnaur",
  "Lahaul",
  "Keylong",
  "Kalpa",
  "Sarahan",
  "Chitkul",
  "Chopal",
  "Dodra Kwar",
  "Pooh",
];

export default function AreasOperationScreen() {
  const router = useRouter();
  const [selected, setSelected] = useState<string[]>([
    "Shimla",
    "Manali",
    "Spiti Valley",
    "Kufri",
    "Kasauli",
    "Dharamshala",
    "Dalhousie",
    "Chail",
  ]);
  const [search, setSearch] = useState("");
  const MAX = 20;
  const filtered = ALL_REGIONS.filter(
    (r) =>
      !selected.includes(r) && r.toLowerCase().includes(search.toLowerCase()),
  );

  function removeRegion(r: string) {
    setSelected((p) => p.filter((s) => s !== r));
  }
  function addRegion(r: string) {
    if (selected.length >= MAX) {
      Alert.alert("Limit reached", `Max ${MAX} regions.`);
      return;
    }
    setSelected((p) => [...p, r]);
    setSearch("");
  }
  function handleSave() {
    Alert.alert("Saved", "Areas of operation updated.", [
      { text: "OK", onPress: () => router.back() },
    ]);
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.navy }} edges={["top", "bottom"]}>
      <StatusBar style="light" backgroundColor={C.navy} />
      <ScrollView
        style={{ flex: 1, backgroundColor: C.cream }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View
          style={{
            backgroundColor: C.navy,
            paddingHorizontal: 16,
            paddingTop: 12,
            paddingBottom: 18,
          }}
        >
          <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
            <TouchableOpacity
              onPress={() => router.back()}
              style={{
                width: 30,
                height: 30,
                borderRadius: 15,
                backgroundColor: "rgba(255,255,255,0.12)",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Text style={{ fontSize: 16, color: "#fff" }}>←</Text>
            </TouchableOpacity>
            <View>
              <Text style={{ fontSize: 17, fontWeight: "700", color: "#fff" }}>
                Areas of Operation
              </Text>
              <Text style={{ fontSize: 10, color: "rgba(255,255,255,0.48)" }}>
                {selected.length} of {MAX} regions selected
              </Text>
            </View>
          </View>
        </View>

        <View
          style={{ paddingHorizontal: 16, paddingBottom: 24, paddingTop: 14 }}
        >
          <View
            style={{
              backgroundColor: C.blueBg,
              borderRadius: 10,
              padding: 10,
              flexDirection: "row",
              gap: 8,
              marginBottom: 12,
            }}
          >
            <Text style={{ fontSize: 13 }}>📍</Text>
            <Text
              style={{ fontSize: 10, color: C.blue, lineHeight: 15, flex: 1 }}
            >
              Your listings are discoverable only in selected regions. Max {MAX}{" "}
              regions.
            </Text>
          </View>

          <Text style={lblStyle}>Search City or District</Text>
          <TextInput
            value={search}
            onChangeText={setSearch}
            style={[inpStyle, { marginBottom: 10 }]}
            placeholder="🔍  e.g. Manali, Leh, Kufri…"
            placeholderTextColor={C.muted}
          />

          {search.length > 0 && filtered.length > 0 && (
            <View
              style={{
                backgroundColor: "#fff",
                borderWidth: 1.5,
                borderColor: C.border,
                borderRadius: 10,
                marginBottom: 10,
                overflow: "hidden",
              }}
            >
              {filtered.slice(0, 6).map((r) => (
                <TouchableOpacity
                  key={r}
                  onPress={() => addRegion(r)}
                  style={{
                    padding: 10,
                    borderBottomWidth: 1,
                    borderBottomColor: C.border,
                  }}
                >
                  <Text style={{ fontSize: 12, color: C.text }}>+ {r}</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}

          <View
            style={{
              height: 140,
              backgroundColor: "#E8F4E8",
              borderWidth: 1.5,
              borderColor: "#B8D4C0",
              borderRadius: 12,
              alignItems: "center",
              justifyContent: "center",
              gap: 6,
              marginBottom: 12,
            }}
          >
            <Text style={{ fontSize: 28 }}>📍🗺️📍</Text>
            <Text style={{ fontSize: 11, color: "#4A7A5A", fontWeight: "500" }}>
              Tap map or search to add regions
            </Text>
            <Text style={{ fontSize: 9, color: "#6A9A7A" }}>
              Powered by Google Maps SDK
            </Text>
          </View>

          <Text style={[lblStyle, { marginBottom: 8 }]}>
            Selected Regions ({selected.length}/{MAX})
          </Text>
          <View
            style={{
              flexDirection: "row",
              flexWrap: "wrap",
              gap: 6,
              marginBottom: 10,
            }}
          >
            {selected.map((r) => (
              <View
                key={r}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 6,
                  paddingHorizontal: 10,
                  paddingVertical: 5,
                  borderRadius: 20,
                  backgroundColor: C.navy,
                }}
              >
                <Text
                  style={{ fontSize: 10, color: "#fff", fontWeight: "500" }}
                >
                  {r}
                </Text>
                <TouchableOpacity onPress={() => removeRegion(r)}>
                  <Text
                    style={{ fontSize: 12, color: "rgba(255,255,255,0.5)" }}
                  >
                    ×
                  </Text>
                </TouchableOpacity>
              </View>
            ))}
          </View>

          <View style={{ flexDirection: "row", gap: 8 }}>
            <TouchableOpacity onPress={() => router.back()} style={ghostBtn}>
              <Text
                style={{ fontSize: 12, fontWeight: "500", color: "#5A5050" }}
              >
                Cancel
              </Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={handleSave} style={amberBtn}>
              <Text style={{ fontSize: 12, fontWeight: "600", color: "#fff" }}>
                Save Regions
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const lblStyle = {
  fontSize: 10,
  fontWeight: "600" as const,
  letterSpacing: 0.7,
  textTransform: "uppercase" as const,
  color: C.muted,
  marginBottom: 4,
};
const inpStyle = {
  backgroundColor: "#fff",
  borderWidth: 1.5,
  borderColor: C.border,
  borderRadius: 10,
  paddingHorizontal: 12,
  paddingVertical: 9,
  fontSize: 12,
  color: C.text,
  minHeight: 36,
};
const ghostBtn = {
  flex: 1,
  borderWidth: 1.5,
  borderColor: C.border,
  borderRadius: 10,
  padding: 12,
  alignItems: "center" as const,
};
const amberBtn = {
  flex: 1,
  backgroundColor: C.amber,
  borderRadius: 10,
  padding: 12,
  alignItems: "center" as const,
};
