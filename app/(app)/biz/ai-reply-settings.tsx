import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useState } from "react";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { C } from "../dashboard/tokens";

const LISTINGS = [
  {
    id: "hotel",
    icon: "🏨",
    name: "Hotel — The Ridge Stay",
    on: true,
    intents: ["Availability", "Pricing", "Directions"],
  },
  {
    id: "trek",
    icon: "🏕️",
    name: "Trek Guide — Spiti Expeditions",
    on: true,
    intents: ["Group size", "What to bring", "Safety"],
  },
  {
    id: "cab",
    icon: "🚕",
    name: "Cab Service — Shimla Transfers",
    on: false,
    intents: [],
  },
];

export default function AIReplySettingsScreen() {
  const router = useRouter();
  const [toggles, setToggles] = useState<Record<string, boolean>>(() => {
    const m: Record<string, boolean> = {};
    LISTINGS.forEach((l) => {
      m[l.id] = l.on;
    });
    return m;
  });

  function toggle(id: string) {
    setToggles((p) => ({ ...p, [id]: !p[id] }));
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.navy }} edges={["top", "bottom"]}>
      <StatusBar style="light" backgroundColor={C.navy} />
      <ScrollView
        style={{ flex: 1, backgroundColor: C.cream }}
        showsVerticalScrollIndicator={false}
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
                AI Reply Settings
              </Text>
              <Text style={{ fontSize: 10, color: "rgba(255,255,255,0.48)" }}>
                Auto-reply per listing · Intent categories
              </Text>
            </View>
          </View>
        </View>

        <View
          style={{ paddingHorizontal: 16, paddingBottom: 24, paddingTop: 14 }}
        >
          {/* Info banner */}
          <View
            style={{
              backgroundColor: C.amberLight,
              borderLeftWidth: 3,
              borderLeftColor: C.amber,
              borderRadius: 10,
              padding: 10,
              flexDirection: "row",
              gap: 8,
              marginBottom: 14,
            }}
          >
            <Text style={{ fontSize: 15 }}>🤖</Text>
            <Text
              style={{
                fontSize: 10,
                color: "#8B6A3A",
                flex: 1,
                lineHeight: 15,
              }}
            >
              AI auto-reply uses live listing data (calendar, prices) to answer
              guest queries. Responses are labelled "Sent by AI" in chat.
            </Text>
          </View>

          <Text style={secDiv}>Per-Listing AI Toggle</Text>

          {LISTINGS.map((l) => {
            const isOn = toggles[l.id];
            return (
              <View
                key={l.id}
                style={{
                  backgroundColor: "#fff",
                  borderWidth: 1.5,
                  borderColor: C.border,
                  borderRadius: 12,
                  overflow: "hidden",
                  marginBottom: 8,
                }}
              >
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 10,
                    padding: 10,
                    borderBottomWidth: 1,
                    borderBottomColor: C.border,
                  }}
                >
                  <Text style={{ fontSize: 18 }}>{l.icon}</Text>
                  <Text
                    style={{
                      fontSize: 12,
                      fontWeight: "500",
                      color: C.text,
                      flex: 1,
                    }}
                  >
                    {l.name}
                  </Text>
                  <TouchableOpacity
                    onPress={() => toggle(l.id)}
                    style={{
                      width: 38,
                      height: 22,
                      borderRadius: 11,
                      backgroundColor: isOn ? C.amber : "#D4C9BE",
                      position: "relative",
                    }}
                  >
                    <View
                      style={{
                        width: 18,
                        height: 18,
                        borderRadius: 9,
                        backgroundColor: "#fff",
                        position: "absolute",
                        top: 2,
                        left: isOn ? 18 : 2,
                      }}
                    />
                  </TouchableOpacity>
                </View>
                <View style={{ padding: 8, backgroundColor: C.cream }}>
                  {isOn && l.intents.length > 0 ? (
                    <View>
                      <Text
                        style={{
                          fontSize: 10,
                          color: C.muted,
                          marginBottom: 4,
                        }}
                      >
                        Responds to:
                      </Text>
                      <View
                        style={{
                          flexDirection: "row",
                          flexWrap: "wrap",
                          gap: 4,
                        }}
                      >
                        {l.intents.map((intent) => (
                          <View
                            key={intent}
                            style={{
                              backgroundColor: C.tealBg,
                              borderRadius: 20,
                              paddingHorizontal: 8,
                              paddingVertical: 3,
                            }}
                          >
                            <Text
                              style={{
                                fontSize: 9,
                                fontWeight: "500",
                                color: C.teal,
                              }}
                            >
                              {intent}
                            </Text>
                          </View>
                        ))}
                      </View>
                    </View>
                  ) : (
                    <Text style={{ fontSize: 10, color: "#B8AFA6" }}>
                      AI auto-reply is OFF for this listing.
                    </Text>
                  )}
                </View>
              </View>
            );
          })}

          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              marginTop: 8,
              marginBottom: 4,
            }}
          >
            <Text style={secDiv}>Quick Reply Templates</Text>
            <TouchableOpacity
              onPress={() => router.push("/(app)/biz/templates" as any)}
            >
              <Text style={{ fontSize: 10, color: C.amber, fontWeight: "600" }}>
                Manage templates →
              </Text>
            </TouchableOpacity>
          </View>

          <View
            style={{
              backgroundColor: "#fff",
              borderWidth: 1.5,
              borderColor: C.border,
              borderRadius: 10,
              padding: 10,
              marginBottom: 8,
            }}
          >
            <Text style={{ fontSize: 12, fontWeight: "500", color: C.text }}>
              5 templates saved
            </Text>
            <Text style={{ fontSize: 10, color: C.muted }}>
              Pricing enquiry · Availability · Directions · Safety info · Group
              size
            </Text>
          </View>

          <View
            style={{
              backgroundColor: C.greenBg,
              borderRadius: 10,
              padding: 10,
              flexDirection: "row",
              gap: 8,
            }}
          >
            <Text style={{ fontSize: 13 }}>💡</Text>
            <Text
              style={{ fontSize: 10, color: C.green, flex: 1, lineHeight: 15 }}
            >
              Add more intent-specific templates to improve AI response
              coverage.{" "}
              <Text style={{ fontWeight: "600" }}>Add template →</Text>
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const secDiv = {
  fontSize: 10,
  fontWeight: "600" as const,
  letterSpacing: 0.7,
  textTransform: "uppercase" as const,
  color: C.muted,
  marginBottom: 8,
  paddingBottom: 4,
  borderBottomWidth: 1,
  borderBottomColor: C.border,
} as any;
