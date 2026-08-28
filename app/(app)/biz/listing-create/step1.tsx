import { Icon } from "@/components/ui/Icon";
import { useLocalSearchParams, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useState } from "react";
import {
    ScrollView,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { StepColors, useStepColors } from "@/theme/stepColors";

const AMENITIES = [
  "📶 WiFi",
  "🅿️ Parking",
  "🍽️ Breakfast",
  "❄️ AC",
  "♨️ Hot water",
  "🔥 Heater",
  "🏊 Pool",
  "🛁 Bathtub",
];

export default function ListingCreateStep1() {
  const C = useStepColors();
  const router = useRouter();
  const { category } = useLocalSearchParams<{ category?: string }>();
  const catLabel =
    category === "hotel"
      ? "🏨 Hotels & Homestays"
      : category === "trek"
        ? "🏕️ Trek Guides"
        : "New Listing";

  const [name, setName] = useState("");
  const [type, setType] = useState("Hotel");
  const [desc, setDesc] = useState("");
  const [rooms, setRooms] = useState("");
  const [maxGuests, setMaxGuests] = useState("");
  const [amenities, setAmenities] = useState<string[]>([
    "📶 WiFi",
    "🅿️ Parking",
    "🍽️ Breakfast",
  ]);
  const [checkin, setCheckin] = useState("12:00 PM");
  const [checkout, setCheckout] = useState("11:00 AM");

  function toggleAmenity(a: string) {
    setAmenities((p) => (p.includes(a) ? p.filter((x) => x !== a) : [...p, a]));
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.cream }} edges={["top", "bottom"]}>
      <StatusBar style="dark" backgroundColor={C.navy} />
      <ScrollView
        style={{ flex: 1 }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View
          style={{
            backgroundColor: C.ink,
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
                New Listing
              </Text>
              <Text style={{ fontSize: 10, color: "rgba(255,255,255,0.48)" }}>
                {catLabel} — Step 1 of 5
              </Text>
            </View>
          </View>
        </View>

        {/* Progress */}
        <View
          style={{ paddingHorizontal: 16, paddingTop: 10, paddingBottom: 4 }}
        >
          <View
            style={{
              height: 4,
              backgroundColor: C.border,
              borderRadius: 2,
              overflow: "hidden",
            }}
          >
            <View
              style={{
                height: "100%",
                width: "20%",
                backgroundColor: C.amber,
                borderRadius: 2,
              }}
            />
          </View>
          <Text
            style={{
              fontSize: 9,
              color: C.muted,
              textAlign: "right",
              marginTop: 3,
            }}
          >
            Step 1 of 5: Basic Details
          </Text>
        </View>

        <View style={{ paddingHorizontal: 16, paddingBottom: 24 }}>
          <View style={{ marginBottom: 11 }}>
            <Text style={lbl(C)}>
              Property Name <Text style={{ color: C.amber }}>*</Text>
            </Text>
            <TextInput
              value={name}
              onChangeText={setName}
              style={inp(C)}
              placeholder="e.g. The Ridge Boutique Stay"
              placeholderTextColor={C.muted}
            />
          </View>
          <View style={{ marginBottom: 11 }}>
            <Text style={lbl(C)}>
              Property Type <Text style={{ color: C.amber }}>*</Text>
            </Text>
            <TouchableOpacity
              style={[
                inp(C),
                {
                  justifyContent: "space-between",
                  flexDirection: "row",
                  alignItems: "center",
                },
              ]}
            >
              <Text style={{ fontSize: 12, color: C.text }}>{type}</Text>
              <Text style={{ fontSize: 12, color: C.faint }}>›</Text>
            </TouchableOpacity>
          </View>
          <View style={{ marginBottom: 11 }}>
            <Text style={lbl(C)}>
              Description <Text style={{ color: C.amber }}>*</Text>{" "}
              <Text
                style={{
                  color: C.faint,
                  fontWeight: "400",
                  textTransform: "none",
                }}
              >
                (min 100 words)
              </Text>
            </Text>
            <TextInput
              value={desc}
              onChangeText={setDesc}
              style={[inp(C), { minHeight: 80, textAlignVertical: "top" }]}
              multiline
              placeholder="Describe your property…"
              placeholderTextColor={C.muted}
            />
          </View>
          <View style={{ flexDirection: "row", gap: 8, marginBottom: 11 }}>
            <View style={{ flex: 1 }}>
              <Text style={lbl(C)}>Total Rooms</Text>
              <TextInput
                value={rooms}
                onChangeText={setRooms}
                style={inp(C)}
                placeholder="0"
                keyboardType="number-pad"
                placeholderTextColor={C.muted}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={lbl(C)}>Max Guests/Room</Text>
              <TextInput
                value={maxGuests}
                onChangeText={setMaxGuests}
                style={inp(C)}
                placeholder="0"
                keyboardType="number-pad"
                placeholderTextColor={C.muted}
              />
            </View>
          </View>

          {/* Amenities */}
          <View style={{ marginBottom: 11 }}>
            <Text style={lbl(C)}>Amenities</Text>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
              {AMENITIES.map((a) => {
                const on = amenities.includes(a);
                return (
                  <TouchableOpacity
                    key={a}
                    onPress={() => toggleAmenity(a)}
                    style={{
                      paddingHorizontal: 10,
                      paddingVertical: 5,
                      borderRadius: 20,
                      borderWidth: 1,
                      borderColor: on ? C.navy : C.border,
                      backgroundColor: on ? C.navy : C.surface,
                    }}
                  >
                    <Text style={{ fontSize: 10, color: on ? "#fff" : C.text }}>
                      {a}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* Check-in/out */}
          <View style={{ marginBottom: 11 }}>
            <Text style={lbl(C)}>Check-in / Check-out</Text>
            <View
              style={{ flexDirection: "row", alignItems: "center", gap: 8 }}
            >
              <TouchableOpacity
                style={[
                  inp(C),
                  {
                    flex: 1,
                    flexDirection: "row",
                    justifyContent: "space-between",
                    alignItems: "center",
                  },
                ]}
              >
                <Text style={{ fontSize: 12, color: C.text }}>{checkin}</Text>
                <Text style={{ fontSize: 12, color: C.faint }}>›</Text>
              </TouchableOpacity>
              <Icon name="forward" size={13} color={C.muted} weight="bold" />
              <TouchableOpacity
                style={[
                  inp(C),
                  {
                    flex: 1,
                    flexDirection: "row",
                    justifyContent: "space-between",
                    alignItems: "center",
                  },
                ]}
              >
                <Text style={{ fontSize: 12, color: C.text }}>{checkout}</Text>
                <Text style={{ fontSize: 12, color: C.faint }}>›</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* AI nudge */}
          <View
            style={{
              backgroundColor: C.tealBg,
              borderWidth: 1,
              borderColor: C.teal,
              borderRadius: 10,
              padding: 10,
              flexDirection: "row",
              alignItems: "center",
              gap: 8,
              marginBottom: 16,
            }}
          >
            <Text style={{ fontSize: 16 }}>✨</Text>
            <Text
              style={{ fontSize: 10, color: C.teal, flex: 1, lineHeight: 15 }}
            >
              AI Listing Assistant can improve your description and suggest
              tags. <Text style={{ fontWeight: "700" }}>Try it →</Text>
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
                Save Draft
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() =>
                router.push("/(app)/biz/listing-create/step2" as any)
              }
              style={{
                flex: 1,
                backgroundColor: C.amber,
                borderRadius: 10,
                padding: 12,
                alignItems: "center",
              }}
            >
              <Text style={{ fontSize: 12, fontWeight: "600", color: "#fff" }}>
                Continue
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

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
