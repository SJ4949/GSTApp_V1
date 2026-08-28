import { useLocalSearchParams, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useState } from "react";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useStepColors } from "@/theme/stepColors";

const PLANS = [
  {
    id: "free",
    icon: "🆓",
    name: "Free",
    price: "₹0/month",
    features: [
      { yes: true, text: "1 listing" },
      { yes: true, text: "5 photos/listing" },
      { yes: false, text: "Analytics dashboard" },
      { yes: false, text: "AI Auto-Reply" },
      { yes: true, text: "5 chats/day" },
    ],
  },
  {
    id: "standard",
    icon: "🏅",
    name: "Standard",
    price: "₹TBD/month",
    features: [
      { yes: true, text: "5 listings" },
      { yes: true, text: "10 photos/listing" },
      { yes: true, text: "Full analytics" },
      { yes: true, text: "AI Auto-Reply (basic)" },
      { yes: true, text: "Unlimited chats" },
    ],
  },
  {
    id: "premium",
    icon: "🌟",
    name: "Premium",
    price: "₹TBD/month",
    features: [
      { yes: true, text: "Unlimited listings" },
      { yes: true, text: "20 photos/listing" },
      { yes: true, text: "Revenue + AI analytics" },
      { yes: true, text: "AI Conversation mode" },
      { yes: true, text: "National featured placement" },
    ],
  },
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

export default function BizSignupStep3() {
  const C = useStepColors();
  const router = useRouter();
  const { bizName, categories } = useLocalSearchParams<{ bizName: string; categories: string }>();
  const [selectedPlan, setSelectedPlan] = useState("free");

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
          <Text style={{ fontSize: 32, marginBottom: 8 }}>⭐</Text>
          <Text
            style={{
              fontSize: 22,
              fontWeight: "700",
              color: "#fff",
              marginBottom: 4,
            }}
          >
            Choose Your Plan
          </Text>
          <Text style={{ fontSize: 11, color: "rgba(255,255,255,0.5)" }}>
            You can upgrade or change anytime
          </Text>
        </View>

        <StepDots current={2} total={5} />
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
          Step 3 of 5 — Plan Selection
        </Text>

        <View style={{ paddingHorizontal: 16, paddingBottom: 24 }}>
          {PLANS.map((plan) => {
            const sel = selectedPlan === plan.id;
            return (
              <TouchableOpacity
                key={plan.id}
                onPress={() => setSelectedPlan(plan.id)}
                style={{
                  backgroundColor: C.surface,
                  borderRadius: 14,
                  borderWidth: sel ? 2 : 1.5,
                  borderColor: sel ? C.amber : C.border,
                  overflow: "hidden",
                  marginBottom: 10,
                }}
              >
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: 12,
                    borderBottomWidth: 1,
                    borderBottomColor: C.border,
                    backgroundColor: sel ? C.amberLight : C.surface,
                  }}
                >
                  <Text
                    style={{ fontSize: 13, fontWeight: "600", color: C.navy }}
                  >
                    {plan.icon} {plan.name}
                  </Text>
                  <Text
                    style={{ fontSize: 11, fontWeight: "500", color: C.muted }}
                  >
                    {plan.price}
                  </Text>
                </View>
                <View style={{ padding: 12 }}>
                  {plan.features.map((f) => (
                    <Text
                      key={f.text}
                      style={{
                        fontSize: 10,
                        color: C.text,
                        marginBottom: 4,
                        paddingLeft: 4,
                      }}
                    >
                      <Text
                        style={{
                          color: f.yes ? C.green : C.faint,
                          fontWeight: "700",
                        }}
                      >
                        {f.yes ? "✓  " : "✕  "}
                      </Text>
                      {f.text}
                    </Text>
                  ))}
                  {sel && (
                    <Text
                      style={{
                        fontSize: 9,
                        textAlign: "center",
                        color: C.amber,
                        fontWeight: "700",
                        marginTop: 4,
                      }}
                    >
                      ✓ CURRENTLY SELECTED
                    </Text>
                  )}
                </View>
              </TouchableOpacity>
            );
          })}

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
                pathname: "/(auth)/biz-signup/step4" as any,
                params: { bizName: bizName ?? "", categories: categories ?? "[]", plan: selectedPlan },
              })}
              style={{ flex: 1, backgroundColor: C.amber, borderRadius: 10, padding: 12, alignItems: "center" }}
            >
              <Text style={{ fontSize: 12, fontWeight: "600", color: "#fff" }}>
                Continue with {PLANS.find((p) => p.id === selectedPlan)?.name} →
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
