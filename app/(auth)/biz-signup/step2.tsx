import { useLocalSearchParams, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useState } from "react";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useStepColors } from "@/theme/stepColors";

const CATEGORIES = [
  {
    id: "hotel",
    icon: "🏨",
    name: "Hotels & Homestays",
    sub: "Rooms · Amenities",
  },
  { id: "travel", icon: "✈️", name: "Travel Agents", sub: "Tour packages" },
  { id: "trek", icon: "🏕️", name: "Trek Guides", sub: "Routes · Groups" },
  {
    id: "adventure",
    icon: "🪂",
    name: "Adventure Activities",
    sub: "Safety · Duration",
  },
  { id: "cab", icon: "🚕", name: "Cab / Taxi", sub: "Per-day rates" },
  { id: "ride", icon: "🛵", name: "Ride Rentals", sub: "Self-drive · Fleet" },
  { id: "gear", icon: "🎒", name: "Gear & Apparel", sub: "Shop · Rentals" },
];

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

export default function BizSignupStep2() {
  const C = useStepColors();
  const router = useRouter();
  const { bizName } = useLocalSearchParams<{ bizName: string }>();
  const [selected, setSelected] = useState<string[]>([]);

  function toggle(id: string) {
    setSelected((p) =>
      p.includes(id) ? p.filter((s) => s !== id) : [...p, id],
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.surface }} edges={["top", "bottom"]}>
      <StatusBar style="dark" backgroundColor={C.navy} />
      <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
        <View
          style={{
            backgroundColor: C.ink,
            paddingHorizontal: 20,
            paddingTop: 30,
            paddingBottom: 24,
            alignItems: "center",
          }}
        >
          <Text style={{ fontSize: 32, marginBottom: 8 }}>🏢</Text>
          <Text
            style={{
              fontSize: 22,
              fontWeight: "700",
              color: "#fff",
              marginBottom: 4,
            }}
          >
            Your Business Type
          </Text>
          <Text style={{ fontSize: 11, color: "rgba(255,255,255,0.5)" }}>
            Select all categories you offer
          </Text>
        </View>

        <StepDots current={1} total={5} />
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
          Step 2 of 5 — Category Selection
        </Text>

        <View style={{ paddingHorizontal: 16, paddingBottom: 24 }}>
          <View
            style={{
              backgroundColor: C.blueBg,
              borderRadius: 10,
              padding: 10,
              flexDirection: "row",
              gap: 8,
              marginBottom: 14,
            }}
          >
            <Text style={{ fontSize: 13 }}>ℹ️</Text>
            <Text
              style={{ fontSize: 10, color: C.blue, flex: 1, lineHeight: 15 }}
            >
              You can add more categories later. Select all that apply to your
              business.
            </Text>
          </View>

          <View
            style={{
              flexDirection: "row",
              flexWrap: "wrap",
              gap: 8,
              marginBottom: 12,
            }}
          >
            {CATEGORIES.map((cat) => {
              const on = selected.includes(cat.id);
              return (
                <TouchableOpacity
                  key={cat.id}
                  onPress={() => toggle(cat.id)}
                  style={{
                    width: "47%",
                    backgroundColor: on ? C.navy : C.surface,
                    borderWidth: on ? 2 : 1.5,
                    borderColor: on ? C.amber : C.border,
                    borderRadius: 12,
                    padding: 11,
                    gap: 6,
                  }}
                >
                  <Text style={{ fontSize: 22 }}>{cat.icon}</Text>
                  <Text
                    style={{
                      fontSize: 11,
                      fontWeight: "600",
                      color: on ? "#fff" : C.text,
                    }}
                  >
                    {cat.name}
                  </Text>
                  <Text
                    style={{
                      fontSize: 9,
                      color: on ? "rgba(255,255,255,0.5)" : C.muted,
                    }}
                  >
                    {cat.sub}
                  </Text>
                  {on && (
                    <View
                      style={{
                        backgroundColor: C.greenBg,
                        borderRadius: 20,
                        paddingHorizontal: 7,
                        paddingVertical: 2,
                        alignSelf: "flex-start",
                      }}
                    >
                      <Text
                        style={{
                          fontSize: 8,
                          fontWeight: "600",
                          color: C.green,
                        }}
                      >
                        ✓ Selected
                      </Text>
                    </View>
                  )}
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Gear wide row */}
          <TouchableOpacity
            style={{
              backgroundColor: C.surface,
              borderWidth: 1.5,
              borderColor: C.border,
              borderRadius: 12,
              padding: 11,
              flexDirection: "row",
              alignItems: "center",
              gap: 10,
              marginBottom: 16,
            }}
          >
            <Text style={{ fontSize: 22 }}>👕</Text>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 11, fontWeight: "600", color: C.text }}>
                Gear & Clothing
              </Text>
              <Text style={{ fontSize: 9, color: C.muted }}>
                Affiliate links · CPC model
              </Text>
            </View>
          </TouchableOpacity>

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
              disabled={selected.length === 0}
              onPress={() => router.push({
                pathname: "/(auth)/biz-signup/step3" as any,
                params: { bizName: bizName ?? "", categories: JSON.stringify(selected) },
              })}
              style={{
                flex: 1,
                backgroundColor: C.amber,
                borderRadius: 10,
                padding: 12,
                alignItems: "center",
                opacity: selected.length > 0 ? 1 : 0.5,
              }}
            >
              <Text style={{ fontSize: 12, fontWeight: "600", color: "#fff" }}>
                Continue ({selected.length} selected)
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
