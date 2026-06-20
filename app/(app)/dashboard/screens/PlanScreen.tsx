import React, { useState } from "react";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { C } from "../tokens";

const PLANS = [
  {
    id: "free",
    name: "Free",
    price: "₹0/month",
    bg: C.cream2,
    nameDark: false,
    features: [
      { label: "1 listing", ok: true },
      { label: "Featured placement", ok: false },
      { label: "AI auto-reply", ok: false },
      { label: "Chat limit", val: "5/day" },
      { label: "Verified badge", ok: false },
    ],
  },
  {
    id: "standard",
    name: "Standard",
    price: "₹639/month",
    bg: C.navy,
    nameDark: true,
    current: true,
    priceSub: "billed annually",
    features: [
      { label: "5 listings", ok: true },
      { label: "City featured placement", ok: true },
      { label: "AI auto-reply (basic)", ok: true },
      { label: "Verified badge", ok: true },
      { label: "Competitor benchmarking", ok: true },
    ],
  },
  {
    id: "premium",
    name: "Premium",
    price: "₹1,199/month",
    bg: C.navy,
    nameDark: true,
    highlight: true,
    priceSub: "billed annually",
    features: [
      { label: "Unlimited listings", ok: true },
      { label: "National featured placement", ok: true },
      { label: "Full AI conversation", ok: true },
      { label: "Unlimited templates", ok: true },
      { label: "Full funnel analytics", ok: true },
    ],
    cta: "Upgrade to Premium →",
  },
];

export default function PlanScreen({ onBack }: { onBack: () => void }) {
  const [annual, setAnnual] = useState(true);
  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: C.cream }}
      showsVerticalScrollIndicator={false}
    >
      <View
        style={{
          backgroundColor: C.navy,
          paddingHorizontal: 16,
          paddingTop: 48,
          paddingBottom: 14,
        }}
      >
        <TouchableOpacity
          onPress={onBack}
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 10,
            marginBottom: 10,
          }}
        >
          <View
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
          </View>
          <View>
            <Text style={{ fontSize: 18, fontWeight: "700", color: "#fff" }}>
              Choose Your Plan
            </Text>
            <Text style={{ fontSize: 10, color: "rgba(255,255,255,0.48)" }}>
              Unlock the right tools for your business
            </Text>
          </View>
        </TouchableOpacity>
      </View>

      {/* Billing toggle */}
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          gap: 10,
          paddingVertical: 12,
        }}
      >
        <Text style={{ fontSize: 11, color: C.muted }}>Monthly</Text>
        <TouchableOpacity
          onPress={() => setAnnual(!annual)}
          style={{
            width: 38,
            height: 22,
            borderRadius: 11,
            backgroundColor: annual ? C.amber : "#D4C9BE",
            justifyContent: "center",
          }}
        >
          <View
            style={{
              width: 18,
              height: 18,
              borderRadius: 9,
              backgroundColor: "#fff",
              position: "absolute",
              left: annual ? 18 : 2,
            }}
          />
        </TouchableOpacity>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 5 }}>
          <Text style={{ fontSize: 11, color: C.navy, fontWeight: "600" }}>
            Annual
          </Text>
          <View
            style={{
              backgroundColor: C.greenBg,
              borderRadius: 4,
              paddingHorizontal: 5,
              paddingVertical: 1,
            }}
          >
            <Text style={{ fontSize: 9, color: C.green, fontWeight: "700" }}>
              Save 20%
            </Text>
          </View>
        </View>
      </View>

      {/* Plan cards */}
      {PLANS.map((plan) => (
        <View
          key={plan.id}
          style={{
            marginHorizontal: 16,
            marginBottom: 10,
            borderRadius: 14,
            borderWidth: 1.5,
            borderColor: plan.highlight
              ? C.amber
              : plan.current
                ? C.amber
                : C.border,
            overflow: "hidden",
          }}
        >
          <View
            style={{
              backgroundColor: plan.bg,
              paddingVertical: plan.current ? 18 : 12,
              padding: 12,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <Text
              style={{
                fontSize: 15,
                fontWeight: "700",
                color: plan.nameDark ? "#fff" : C.navy,
              }}
            >
              {plan.name}
            </Text>
            <View style={{ alignItems: "flex-end" }}>
              <Text
                style={{
                  fontSize: 13,
                  fontWeight: "600",
                  color: plan.nameDark ? C.amber : C.amber,
                }}
              >
                {plan.price}
              </Text>
              {plan.priceSub && (
                <Text style={{ fontSize: 9, color: "rgba(255,255,255,0.5)" }}>
                  {plan.priceSub}
                </Text>
              )}
            </View>
            {plan.current && (
              <View
                style={{
                  position: "absolute",
                  top: 0,
                  right: 0,
                  backgroundColor: C.amber,
                  borderRadius: 4,
                  paddingHorizontal: 8,
                  paddingVertical: 2,
                }}
              >
                <Text style={{ fontSize: 8, fontWeight: "700", color: "#fff" }}>
                  CURRENT
                </Text>
              </View>
            )}
          </View>
          <View style={{ backgroundColor: "#fff", padding: 12 }}>
            {plan.features.map((f, i) => (
              <View
                key={f.label}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                  paddingVertical: 4,
                  borderBottomWidth: i < plan.features.length - 1 ? 1 : 0,
                  borderBottomColor: C.cream2,
                }}
              >
                <Text style={{ fontSize: 10, color: C.muted }}>{f.label}</Text>
                {f.val ? (
                  <Text style={{ fontSize: 10, color: C.muted }}>{f.val}</Text>
                ) : (
                  <Text
                    style={{ fontSize: 10, color: f.ok ? C.green : C.muted }}
                  >
                    {f.ok ? "✓" : "✗"}
                  </Text>
                )}
              </View>
            ))}
            {plan.cta && (
              <TouchableOpacity
                style={{
                  marginTop: 10,
                  backgroundColor: C.amber,
                  borderRadius: 10,
                  padding: 10,
                  alignItems: "center",
                }}
              >
                <Text
                  style={{ fontSize: 11, fontWeight: "600", color: "#fff" }}
                >
                  {plan.cta}
                </Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      ))}

      {/* FAQ */}
      <View style={{ paddingHorizontal: 16, paddingBottom: 24 }}>
        <Text
          style={{
            fontSize: 10,
            fontWeight: "600",
            letterSpacing: 0.7,
            textTransform: "uppercase",
            color: C.muted,
            marginBottom: 8,
            paddingBottom: 4,
            borderBottomWidth: 1,
            borderBottomColor: C.border,
          }}
        >
          FAQ
        </Text>
        {[
          "What happens to listings if I downgrade?",
          "Is there a free trial for Premium?",
        ].map((q) => (
          <TouchableOpacity
            key={q}
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              backgroundColor: "#fff",
              borderWidth: 1.5,
              borderColor: C.border,
              borderRadius: 12,
              padding: 11,
              marginBottom: 7,
            }}
          >
            <Text style={{ fontSize: 11, color: C.text, flex: 1 }}>{q}</Text>
            <Text style={{ fontSize: 14, color: C.muted }}>›</Text>
          </TouchableOpacity>
        ))}
      </View>
    </ScrollView>
  );
}
