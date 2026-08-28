import { StatusBar } from "expo-status-bar";
import React from "react";
import { ActivityIndicator, Alert, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useGetPremiumQuery, usePurchasePremiumPackMutation, useUpdateSubscriptionMutation } from "@/store/apiSlice";
import { FieldHeader } from "@/components/ui/FieldHeader";
import { Icon, IconName } from "@/components/ui/Icon";
import { PressableScale } from "@/components/ui/PressableScale";
import { Reveal } from "@/components/ui/Reveal";
import { font, motion, radius } from "@/theme";
import { useFieldColors } from "./tokens";

/** Reads a numeric field the API may not send at all. */
function num(v: any): number | null {
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

type Pack = { id: string; icon: IconName; title: string; sub: string; price: string; highlight?: boolean };

const AI_PACKS: Pack[] = [
  { id: "ai5", icon: "sparkle", title: "5 Itinerary Builds", sub: "Valid 30 days · One-time", price: "₹29" },
  { id: "ai_mo", icon: "bolt", title: "Unlimited · 1 Month", sub: "Unlimited AI builds + priority", price: "₹99", highlight: true },
  { id: "ai_yr", icon: "calendar", title: "Unlimited · 1 Year", sub: "Best value · Save 50%", price: "₹599" },
];

const PHOTO_PACKS: Pack[] = [
  { id: "ph5", icon: "image", title: "5 GB · 30 days", sub: "Share trip photos with followers", price: "₹49" },
  { id: "ph20", icon: "camera", title: "20 GB · 90 days", sub: "Most popular pack", price: "₹149", highlight: true },
  { id: "ph100", icon: "crown", title: "100 GB · 1 Year", sub: "1 year unlimited photo & video storage", price: "₹999" },
];

const GROUP_PACKS: Pack[] = [
  { id: "grp10", icon: "add", title: "+10 Group Slots · 30 days", sub: "Join up to 25 groups simultaneously", price: "₹29" },
  { id: "grp_ul", icon: "bolt", title: "Unlimited Groups · 3 months", sub: "No group limit for 90 days", price: "₹79", highlight: true },
];

function PackCard({ icon, title, sub, price, highlight, onBuy, busy }: Pack & { onBuy?: () => void; busy?: boolean }) {
  const C = useFieldColors();
  return (
    <TouchableOpacity
      activeOpacity={onBuy ? 0.8 : 1}
      disabled={!onBuy || busy}
      onPress={onBuy}
      style={{
      flexDirection: "row", alignItems: "center", gap: 11,
      backgroundColor: highlight ? C.coralBg : C.white,
      borderWidth: 1, borderColor: highlight ? C.coral : C.border,
      borderRadius: radius.lg, padding: 12, marginBottom: 8,
    }}>
      <View style={{
        width: 36, height: 36, borderRadius: radius.md,
        backgroundColor: highlight ? C.white : C.cream2,
        alignItems: "center", justifyContent: "center",
      }}>
        <Icon name={icon} size={17} color={highlight ? C.coralDark : C.muted} weight="fill" />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={{ fontSize: 12, fontFamily: font.bodyBold, color: C.text }}>{title}</Text>
        <Text style={{ fontSize: 10, fontFamily: font.bodyMedium, color: C.muted, marginTop: 1.5 }}>{sub}</Text>
      </View>
      {busy ? (
        <ActivityIndicator size="small" color={C.coralDark} />
      ) : (
        <Text style={{
          fontSize: 13, fontFamily: font.bodyBold,
          color: highlight ? C.coralDark : C.text, fontVariant: ["tabular-nums"],
        }}>{price}</Text>
      )}
    </TouchableOpacity>
  );
}

function SectionHead({ title, note, icon }: { title: string; note?: string; icon?: IconName }) {
  const C = useFieldColors();
  return (
    <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 16, paddingTop: 16, paddingBottom: 8 }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 7 }}>
        {icon && <Icon name={icon} size={13} color={C.coralDark} weight="fill" />}
        <Text style={{
          fontSize: 10.5, fontFamily: font.bodyBold, letterSpacing: 1.1,
          textTransform: "uppercase", color: C.navy,
        }}>{title}</Text>
      </View>
      {note && <Text style={{ fontSize: 9.5, fontFamily: font.bodyMedium, color: C.muted }}>{note}</Text>}
    </View>
  );
}

export default function PremiumScreen() {
  const C = useFieldColors();

  // These figures used to be written into the markup ("2 of 3", "11 of 15",
  // "147 Credits") while /premium sat unused. They now come from the API, and
  // anything it doesn't report is left out rather than invented.
  const { data: premiumData, isLoading } = useGetPremiumQuery();
  const [purchasePack, { isLoading: purchasing }] = usePurchasePremiumPackMutation();
  const [updateSubscription, { isLoading: subscribing }] = useUpdateSubscriptionMutation();
  const [buyingId, setBuyingId] = React.useState<string | null>(null);

  const plan: any = premiumData?.data ?? premiumData ?? {};
  const planName: string = plan.plan ?? plan.planName ?? "Free";
  const aiUsed: number | null = num(plan.aiBuildsUsed ?? plan.aiUsed);
  const aiLimit: number | null = num(plan.aiBuildsLimit ?? plan.aiLimit);
  const groupsJoined: number | null = num(plan.groupsJoined);
  const groupsLimit: number | null = num(plan.groupsLimit);

  const aiPct = aiUsed != null && aiLimit ? Math.min(1, aiUsed / aiLimit) : 0;
  const groupPct = groupsJoined != null && groupsLimit ? Math.min(1, groupsJoined / groupsLimit) : 0;

  // The banner's CTA had no handler; /subscription was already available.
  const subscribe = async () => {
    if (subscribing) return;
    try {
      await updateSubscription({ plan: "premium", price: "₹199/month" }).unwrap();
      Alert.alert("You're on Premium", "Everything is unlocked — enjoy the trip.");
    } catch (e: any) {
      Alert.alert("Couldn't upgrade", e?.data?.error ?? "Please try again.");
    }
  };

  const buy = async (pack: Pack) => {
    setBuyingId(pack.id);
    try {
      await purchasePack({ packId: pack.id }).unwrap();
      Alert.alert("Pack added", `${pack.title} is now active on your account.`);
    } catch (e: any) {
      Alert.alert("Purchase failed", e?.data?.error ?? "Please try again.");
    } finally {
      setBuyingId(null);
    }
  };
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#fff" }} edges={["top", "bottom"]}>
      <StatusBar style="auto" />
      <FieldHeader title="Premium features" sub="Unlock more of Get Set Travel" />

      <ScrollView style={{ flex: 1, backgroundColor: C.cream }} showsVerticalScrollIndicator={false}>
        {/* AI usage bar */}
        <View style={{ margin: 14, backgroundColor: C.ink, borderRadius: 14, padding: 13 }}>
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 7 }}>
              <Icon name="sparkle" size={13} color={C.amber} weight="fill" />
              <Text style={{ fontSize: 12.5, fontFamily: font.bodyBold, color: "#FFFFFF" }}>AI itinerary usage</Text>
            </View>
            <Text style={{ fontSize: 9.5, fontFamily: font.bodyBold, letterSpacing: 0.5, color: C.amber }}>
              {planName.toUpperCase()} PLAN
            </Text>
          </View>
          <View style={{ height: 8, backgroundColor: "rgba(255,255,255,0.1)", borderRadius: 20, marginBottom: 6, overflow: "hidden" }}>
            <View style={{ height: "100%", width: `${Math.round(aiPct * 100)}%`, backgroundColor: C.coral, borderRadius: 20 }} />
          </View>
          <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
            <Text style={{ fontSize: 10.5, fontFamily: font.bodyMedium, color: "rgba(255,255,255,0.62)" }}>
              {isLoading
                ? "Loading usage…"
                : aiUsed != null && aiLimit != null
                  ? `${aiUsed} of ${aiLimit} builds used this month`
                  : "Usage unavailable"}
            </Text>
            {aiUsed != null && aiLimit != null && (
              <Text style={{ fontSize: 10.5, fontFamily: font.bodyBold, color: C.amber }}>
                {Math.max(0, aiLimit - aiUsed)} remaining
              </Text>
            )}
          </View>
        </View>

        {/* AI packs */}
        <SectionHead title="AI itinerary packs" icon="sparkle" />
        <View style={{ paddingHorizontal: 16 }}>
          {AI_PACKS.map((p) => <PackCard key={p.id} {...p} onBuy={() => buy(p)} busy={purchasing && buyingId === p.id} />)}
        </View>

        {/* Photo storage packs */}
        <SectionHead title="Photo storage packs" icon="camera" />
        <View style={{ paddingHorizontal: 16 }}>
          {PHOTO_PACKS.map((p) => <PackCard key={p.id} {...p} onBuy={() => buy(p)} busy={purchasing && buyingId === p.id} />)}
        </View>

        {/* Group join packs */}
        <SectionHead title="Group join packs" icon="users" note="Free: up to 15 groups" />
        {groupsJoined != null && groupsLimit != null && (
          <>
            <View style={{ marginHorizontal: 16, marginBottom: 6, backgroundColor: C.amberLight, borderWidth: 1, borderColor: C.amberMid, borderRadius: radius.md, padding: 10, flexDirection: "row", alignItems: "flex-start", gap: 8 }}>
              <Icon name="users" size={14} color={C.amberDark} weight="fill" />
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 10.5, fontFamily: font.bodyBold, color: C.amberDark }}>
                  You are in {groupsJoined} of {groupsLimit} free groups
                </Text>
                <Text style={{ fontSize: 9.5, fontFamily: font.bodyMedium, color: C.muted, marginTop: 1 }}>Purchase a pack to join more groups simultaneously</Text>
              </View>
            </View>
            <View style={{ marginHorizontal: 16, marginBottom: 4 }}>
              <View style={{ height: 5, backgroundColor: C.cream2, borderRadius: 3, overflow: "hidden" }}>
                <View style={{ height: "100%", width: `${Math.round(groupPct * 100)}%`, backgroundColor: C.amber, borderRadius: 3 }} />
              </View>
            </View>
          </>
        )}
        <View style={{ paddingHorizontal: 16 }}>
          {GROUP_PACKS.map((p) => <PackCard key={p.id} {...p} onBuy={() => buy(p)} busy={purchasing && buyingId === p.id} />)}
        </View>

        {/* Full premium banner */}
        <Reveal>
          <View style={{ margin: 16, marginBottom: 14, backgroundColor: C.ink, borderRadius: radius.xl, padding: 16 }}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 5 }}>
              <Icon name="crown" size={17} color={C.amber} weight="fill" />
              <Text style={{ fontSize: 17, fontFamily: font.bodyBold, color: "#FFFFFF", letterSpacing: -0.3 }}>
                Get Set Travel Premium
              </Text>
            </View>
            <Text style={{ fontSize: 10.5, fontFamily: font.bodyMedium, color: "rgba(255,255,255,0.62)", marginBottom: 12 }}>
              Everything unlimited — AI, photos, groups, and more
            </Text>
            {[
              "Unlimited AI itinerary builds",
              "50 GB photo storage",
              "Priority group matching",
              "Unlimited group joins (no 15-group cap)",
              "Offline itinerary access",
              "Mango AI — unlimited chat",
            ].map((f, i) => (
              <Reveal key={f} delay={motion.stagger * Math.min(i, 6) * 0.4}>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 6 }}>
                  <Icon name="check" size={11} color={C.amber} weight="bold" />
                  <Text style={{ fontSize: 10.5, fontFamily: font.bodyMedium, color: "rgba(255,255,255,0.82)", flex: 1 }}>{f}</Text>
                </View>
              </Reveal>
            ))}
            <PressableScale
              onPress={subscribe}
              disabled={subscribing}
              style={{
                marginTop: 12, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8,
                backgroundColor: C.amber, borderRadius: radius.md, padding: 13, opacity: subscribing ? 0.6 : 1,
              }}>
              {subscribing
                ? <ActivityIndicator size="small" color={C.ink} />
                : <Icon name="crown" size={14} color={C.ink} weight="fill" />}
              <Text style={{ fontSize: 12.5, fontFamily: font.bodyBold, color: C.ink }}>
                {subscribing ? "Upgrading…" : "Get Premium · ₹199/month"}
              </Text>
            </PressableScale>
          </View>
        </Reveal>

        <View style={{ height: 20 }} />
      </ScrollView>
    </SafeAreaView>
  );
}
