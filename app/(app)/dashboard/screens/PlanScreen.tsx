import { GlassCard } from "@/components/ui/GlassCard";
import { GradientHeader } from "@/components/ui/GradientHeader";
import { Icon } from "@/components/ui/Icon";
import { Reveal } from "@/components/ui/Reveal";
import {
  useGetPayoutsQuery,
  useGetSubscriptionQuery,
  useRequestPayoutMutation,
  useUpdateSubscriptionMutation,
} from "@/store/apiSlice";
import { font, headerGradient, motion, radius, space, useTheme } from "@/theme";
import React, { useState } from "react";
import { ActivityIndicator, Alert, ScrollView, Text, TouchableOpacity, View } from "react-native";

const inr = (n: number) =>
  "₹" + Math.round(n).toLocaleString("en-IN");

const PLANS: {
  id: string;
  name: string;
  price: string;
  dark: boolean;
  current?: boolean;
  highlight?: boolean;
  priceSub?: string;
  cta?: string;
  features: { label: string; ok?: boolean; val?: string }[];
}[] = [
  {
    id: "free",
    name: "Free",
    price: "₹0/month",
    dark: false,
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
    dark: true,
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
    dark: true,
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
  const { t } = useTheme();
  const [annual, setAnnual] = useState(true);

  const { data: subData } = useGetSubscriptionQuery();
  const currentPlan: string = subData?.data?.plan ?? "free";
  const [updateSubscription, { isLoading: switching }] = useUpdateSubscriptionMutation();
  const [pendingPlan, setPendingPlan] = useState<string | null>(null);

  const { data: payoutData } = useGetPayoutsQuery();
  const balance: number = payoutData?.data?.balance ?? 0;
  const [requestPayout, { isLoading: requestingPayout }] = useRequestPayoutMutation();

  async function switchPlan(plan: (typeof PLANS)[number]) {
    if (plan.id === currentPlan) return;
    setPendingPlan(plan.id);
    try {
      await updateSubscription({ plan: plan.id, price: plan.price }).unwrap();
      Alert.alert("Plan updated", `You're now on the ${plan.name} plan.`);
    } catch (err: any) {
      Alert.alert("Could not update plan", err?.data?.message ?? "Please try again.");
    } finally {
      setPendingPlan(null);
    }
  }

  async function handleRequestPayout() {
    if (balance <= 0) {
      Alert.alert("No balance", "You have no settled balance available for payout yet.");
      return;
    }
    try {
      const res = await requestPayout({ amount: balance }).unwrap();
      Alert.alert("Payout requested", res?.message ?? "Settlement within 2–3 business days.");
    } catch (err: any) {
      Alert.alert("Could not request payout", err?.data?.message ?? "Please try again.");
    }
  }

  return (
    <ScrollView style={{ flex: 1, backgroundColor: t.ground }} showsVerticalScrollIndicator={false}>
      <GradientHeader safeTop={false}>
        <TouchableOpacity onPress={onBack} style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
          <View
            style={{
              width: 30, height: 30, borderRadius: 15,
              backgroundColor: "rgba(151,178,255,0.14)",
              alignItems: "center", justifyContent: "center",
            }}
          >
            <Icon name="back" size={15} color={headerGradient.text} />
          </View>
          <View>
            <Text style={{ fontSize: 18, fontFamily: font.display, color: headerGradient.text }}>
              Choose Your Plan
            </Text>
            <Text style={{ fontSize: 10, fontFamily: font.bodyMedium, color: headerGradient.subText }}>
              Unlock the right tools for your business
            </Text>
          </View>
        </TouchableOpacity>
      </GradientHeader>

      {/* ── Payout balance ── */}
      <Reveal>
        <GlassCard
          padded={false}
          style={{
            marginHorizontal: space.lg, marginTop: 12,
            padding: 12, flexDirection: "row", alignItems: "center", gap: 12,
          }}
        >
          <View
            style={{
              width: 40, height: 40, borderRadius: 20, backgroundColor: t.okDim,
              alignItems: "center", justifyContent: "center",
            }}
          >
            <Icon name="card" size={18} color={t.ok} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 10, fontFamily: font.bodyMedium, color: t.muted }}>
              Available for payout
            </Text>
            <Text style={{ fontSize: 17, fontFamily: font.display, color: t.text, fontVariant: ["tabular-nums"] }}>
              {inr(balance)}
            </Text>
          </View>
          <TouchableOpacity
            onPress={handleRequestPayout}
            disabled={requestingPayout || balance <= 0}
            style={{
              backgroundColor: balance > 0 ? t.accent : t.line,
              borderRadius: radius.sm, paddingHorizontal: 14, paddingVertical: 9,
              opacity: requestingPayout ? 0.6 : 1,
            }}
          >
            {requestingPayout ? (
              <ActivityIndicator size="small" color={t.onAccent} />
            ) : (
              <Text style={{ fontSize: 11, fontFamily: font.bodyBold, color: balance > 0 ? t.onAccent : t.muted }}>
                Request payout
              </Text>
            )}
          </TouchableOpacity>
        </GlassCard>
      </Reveal>

      {/* ── Billing toggle ── */}
      <Reveal>
        <View
          style={{
            flexDirection: "row", alignItems: "center", justifyContent: "center",
            gap: 10, paddingVertical: 12,
          }}
        >
          <Text style={{ fontSize: 11, fontFamily: font.bodyMedium, color: t.muted }}>Monthly</Text>
          <TouchableOpacity
            onPress={() => setAnnual(!annual)}
            style={{
              width: 38, height: 22, borderRadius: 11,
              backgroundColor: annual ? t.accent : t.line,
              justifyContent: "center",
            }}
          >
            <View
              style={{
                width: 18, height: 18, borderRadius: 9, backgroundColor: "#fff",
                position: "absolute", left: annual ? 18 : 2,
              }}
            />
          </TouchableOpacity>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 5 }}>
            <Text style={{ fontSize: 11, fontFamily: font.bodyBold, color: t.text }}>Annual</Text>
            <View
              style={{
                backgroundColor: t.okDim, borderRadius: 4,
                paddingHorizontal: 5, paddingVertical: 1,
              }}
            >
              <Text style={{ fontSize: 9, fontFamily: font.bodyBold, color: t.ok }}>Save 20%</Text>
            </View>
          </View>
        </View>
      </Reveal>

      {/* ── Plan cards ── */}
      {PLANS.map((plan, pi) => (
        <Reveal key={plan.id} delay={motion.stagger * (0.5 + pi * 0.5)}>
          <View
            style={{
              marginHorizontal: space.lg,
              marginBottom: 10,
              borderRadius: radius.lg,
              borderWidth: 1.5,
              borderColor: plan.highlight || plan.id === currentPlan ? t.accent : t.line,
              overflow: "hidden",
            }}
          >
            {/* header band — paid plans wear the slate ink, free stays quiet */}
            <View
              style={{
                backgroundColor: plan.dark ? "#121A2E" : t.glass,
                paddingVertical: plan.id === currentPlan ? 18 : 12,
                padding: 12,
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <Text
                style={{
                  fontSize: 15, fontFamily: font.display,
                  color: plan.dark ? "#E9EEF9" : t.text,
                }}
              >
                {plan.name}
              </Text>
              <View style={{ alignItems: "flex-end" }}>
                <Text
                  style={{
                    fontSize: 13, fontFamily: font.displaySemi,
                    color: plan.dark ? "#4FD9E8" : t.accent,
                    fontVariant: ["tabular-nums"],
                  }}
                >
                  {plan.price}
                </Text>
                {plan.priceSub && (
                  <Text style={{ fontSize: 9, fontFamily: font.bodyMedium, color: "#8EA0BE" }}>
                    {plan.priceSub}
                  </Text>
                )}
              </View>
              {plan.id === currentPlan && (
                <View
                  style={{
                    position: "absolute", top: 0, right: 0,
                    backgroundColor: t.accent, borderBottomLeftRadius: 6,
                    paddingHorizontal: 8, paddingVertical: 2,
                  }}
                >
                  <Text style={{ fontSize: 8, fontFamily: font.bodyBold, color: t.onAccent }}>
                    CURRENT
                  </Text>
                </View>
              )}
            </View>
            <View style={{ backgroundColor: t.surface, padding: 12 }}>
              {plan.features.map((f, i) => (
                <View
                  key={f.label}
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "space-between",
                    paddingVertical: 4,
                    borderBottomWidth: i < plan.features.length - 1 ? 1 : 0,
                    borderBottomColor: t.lineSoft,
                  }}
                >
                  <Text style={{ fontSize: 10, fontFamily: font.bodyMedium, color: t.muted }}>
                    {f.label}
                  </Text>
                  {f.val ? (
                    <Text style={{ fontSize: 10, fontFamily: font.bodySemi, color: t.muted }}>
                      {f.val}
                    </Text>
                  ) : (
                    <Icon
                      name={f.ok ? "check" : "close"}
                      size={11}
                      color={f.ok ? t.ok : t.faint}
                      weight="bold"
                    />
                  )}
                </View>
              ))}
              {plan.id === currentPlan ? (
                <View
                  style={{
                    marginTop: 10, alignItems: "center", paddingVertical: 9,
                    borderRadius: radius.sm, backgroundColor: t.okDim,
                  }}
                >
                  <Text style={{ fontSize: 11, fontFamily: font.bodyBold, color: t.ok }}>
                    Current plan
                  </Text>
                </View>
              ) : (
                <TouchableOpacity
                  onPress={() => switchPlan(plan)}
                  disabled={switching}
                  style={{
                    marginTop: 10, alignItems: "center", paddingVertical: 11,
                    borderRadius: radius.sm,
                    backgroundColor: plan.highlight ? "#7159C8" : t.accent,
                    opacity: switching ? 0.6 : 1,
                  }}
                >
                  {pendingPlan === plan.id ? (
                    <ActivityIndicator size="small" color="#fff" />
                  ) : (
                    <Text
                      style={{
                        fontSize: 11, fontFamily: font.bodyBold,
                        color: plan.highlight ? "#fff" : t.onAccent,
                      }}
                    >
                      {plan.cta ?? `Switch to ${plan.name}`}
                    </Text>
                  )}
                </TouchableOpacity>
              )}
            </View>
          </View>
        </Reveal>
      ))}

      {/* ── FAQ ── */}
      <Reveal delay={motion.stagger * 2.5}>
        <View style={{ paddingHorizontal: space.lg, paddingBottom: 24 }}>
          <Text
            style={{
              fontSize: 10, fontFamily: font.bodyBold, letterSpacing: 1.4,
              textTransform: "uppercase", color: t.heading,
              marginBottom: 8, paddingBottom: 4,
              borderBottomWidth: 1, borderBottomColor: t.lineSoft,
            }}
          >
            FAQ
          </Text>
          {[
            "What happens to listings if I downgrade?",
            "Is there a free trial for Premium?",
          ].map((q) => (
            <TouchableOpacity key={q}>
              <GlassCard
                padded={false}
                style={{
                  flexDirection: "row", alignItems: "center",
                  justifyContent: "space-between", padding: 11, marginBottom: 7,
                }}
              >
                <Text style={{ fontSize: 11, fontFamily: font.bodyMedium, color: t.text, flex: 1 }}>
                  {q}
                </Text>
                <Icon name="forward" size={13} color={t.faint} />
              </GlassCard>
            </TouchableOpacity>
          ))}
        </View>
      </Reveal>
    </ScrollView>
  );
}
