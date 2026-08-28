import { StatusBar } from "expo-status-bar";
import React, { useMemo, useState } from "react";
import { ActivityIndicator, Alert, Clipboard, ScrollView, Share, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useGetReferralsQuery } from "@/store/apiSlice";
import { selectCurrentUser } from "@/store/authSlice";
import { useAppSelector } from "@/store/hooks";
import { FieldHeader } from "@/components/ui/FieldHeader";
import { Icon, IconName } from "@/components/ui/Icon";
import { PressableScale } from "@/components/ui/PressableScale";
import { font, radius, useTheme } from "@/theme";
import { useFieldColors } from "./tokens";


const SHARE_CHANNELS: { icon: IconName; label: string }[] = [
  { icon: "chats", label: "WhatsApp" },
  { icon: "send", label: "Telegram" },
  { icon: "camera", label: "Instagram" },
  { icon: "phone", label: "SMS" },
  { icon: "send", label: "More" },
];

const CREDIT_REWARDS: { icon: IconName; value: string; sub: string }[] = [
  { icon: "sparkle", value: "5 AI Builds", sub: "You earn" },
  { icon: "image", value: "2 GB Storage", sub: "You earn" },
  { icon: "users", value: "+5 Groups", sub: "You earn" },
];

/** Reads a numeric field the API may not send at all. */
function num(v: any): number | null {
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

function fmtDay(v?: string) {
  return v ? new Date(v).toLocaleDateString("en-IN", { day: "numeric", month: "short" }) : "";
}


export default function ReferFriendScreen() {
  const C = useFieldColors();
  const { t } = useTheme();

  // The code, the wallet and the referral list all came from /referrals; the
  // screen previously hardcoded one person's code and two invented friends.
  const me = useAppSelector(selectCurrentUser);
  const { data: referralData, isLoading } = useGetReferralsQuery();
  const payload: any = referralData?.data ?? referralData ?? {};

  const CODE: string =
    payload.code ?? payload.referralCode ?? me?.referralCode ?? (me?.username ? me.username.toUpperCase() : "");

  const credits: number | null = num(payload.credits ?? payload.totalCredits);
  const rewards: any = payload.wallet ?? payload.rewards ?? {};
  const WALLET_TILES = [
    { key: "ai", value: num(rewards.aiBuilds), label: "AI builds" },
    { key: "storage", value: num(rewards.storageGb), label: "GB storage" },
    { key: "groups", value: num(rewards.groupSlots), label: "group slots" },
  ].filter((tile) => tile.value != null);

  const AVATAR_BG = [C.lilacBg, C.coralBg, C.greenBg, C.amberMid, C.tealBg];
  const AVATAR_FG = [C.lilac, C.coral, C.green, C.amberDark, C.teal];

  const REFERRALS = useMemo(() => {
    const list: any[] = payload.referrals ?? payload.items ?? (Array.isArray(payload) ? payload : []);
    return (Array.isArray(list) ? list : []).map((r: any, i: number) => {
      const name: string = r.name ?? r.username ?? "Traveller";
      const complete = (r.status ?? "pending") === "complete" || !!r.completedAt;
      return {
        initials: name.split(" ").map((w: string) => w[0]).join("").toUpperCase().slice(0, 2),
        bg: AVATAR_BG[i % AVATAR_BG.length],
        color: AVATAR_FG[i % AVATAR_FG.length],
        name,
        sub: complete
          ? `Signed up ${fmtDay(r.completedAt ?? r.createdAt)} · Credits awarded`.replace(" · Credits", " · Credits")
          : "Link shared · Awaiting signup",
        status: complete ? "complete" : "pending",
      };
    });
  }, [payload]);

  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (!CODE) return;
    Clipboard.setString(CODE);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShare = async (channel?: string) => {
    try {
      await Share.share({
        message: `Join me on GST — India's travel app! Use my code ${CODE} when signing up and we both get free AI builds + storage.\nhttps://gst.app/join?ref=${CODE}`,
        title: "Join GST with my referral code",
      });
    } catch {
      Alert.alert("Unable to share right now.");
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.cream }} edges={["top", "bottom"]}>
      <StatusBar style="auto" />
      <FieldHeader title="Refer a friend" sub="Earn GST Credits for every referral" />

      <ScrollView style={{ flex: 1, backgroundColor: C.cream }} showsVerticalScrollIndicator={false}>

        {/* ── Refer card (coral gradient) ── */}
        <View style={{ margin: 14, backgroundColor: C.ink, borderRadius: radius.xl, padding: 16, alignItems: "center" }}>
          <View style={{
            width: 54, height: 54, borderRadius: 27, backgroundColor: "rgba(227,154,18,0.16)",
            alignItems: "center", justifyContent: "center", marginBottom: 10,
          }}>
            <Icon name="gift" size={26} color={C.amber} weight="fill" />
          </View>
          <Text style={{ fontSize: 15.5, fontFamily: font.bodyBold, color: "#FFFFFF", marginBottom: 5, letterSpacing: -0.2 }}>
            Share the adventure
          </Text>
          <Text style={{ fontSize: 10.5, fontFamily: font.bodyMedium, color: "rgba(255,255,255,0.82)", textAlign: "center", lineHeight: 16, marginBottom: 13 }}>
            Invite friends to GST. When they sign up using your code, you both earn GST Credits — spend them on AI itinerary builds, extra storage, or more group slots!
          </Text>

          {/* Referral code box */}
          <View style={{ width: "100%", backgroundColor: "rgba(255,255,255,0.06)", borderWidth: 1, borderColor: "rgba(227,154,18,0.35)",
            borderRadius: radius.md, padding: 11, flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 13 }}>
            <Text style={{ fontSize: 22, fontFamily: font.bodyBold, color: CODE ? C.amber : "rgba(255,255,255,0.35)", letterSpacing: 3 }}>
              {CODE || "—"}
            </Text>
            <TouchableOpacity onPress={handleCopy}
              style={{ flexDirection: "row", alignItems: "center", gap: 5, backgroundColor: C.amber, borderRadius: radius.pill, paddingHorizontal: 12, paddingVertical: 6.5 }}>
              <Icon name={copied ? "check" : "copy"} size={11} color={C.ink} weight="bold" />
              <Text style={{ fontSize: 11, fontFamily: font.bodyBold, color: C.ink }}>{copied ? "Copied" : "Copy"}</Text>
            </TouchableOpacity>
          </View>

          {/* Share channel icons */}
          <View style={{ flexDirection: "row", gap: 10, marginBottom: 14 }}>
            {SHARE_CHANNELS.map((ch) => (
              <TouchableOpacity key={ch.label} onPress={() => handleShare(ch.label)}
                style={{ alignItems: "center", gap: 3 }}>
                <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: "rgba(255,255,255,0.09)",
                  borderWidth: 1, borderColor: "rgba(255,255,255,0.12)",
                  alignItems: "center", justifyContent: "center" }}>
                  <Icon name={ch.icon} size={17} color="#FFFFFF" weight="fill" />
                </View>
                <Text style={{ fontSize: 8.5, fontFamily: font.bodySemi, color: "rgba(255,255,255,0.75)" }}>{ch.label}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Credits breakdown */}
          <View style={{ width: "100%", backgroundColor: "rgba(255,255,255,0.05)", borderRadius: radius.lg, padding: 11 }}>
            <Text style={{ fontSize: 9.5, fontFamily: font.bodyBold, letterSpacing: 0.8, textTransform: "uppercase", color: "rgba(255,255,255,0.55)", textAlign: "center", marginBottom: 9 }}>
              Credits you earn per referral
            </Text>
            <View style={{ flexDirection: "row", gap: 6 }}>
              {CREDIT_REWARDS.map((r) => (
                <View key={r.value} style={{ flex: 1, backgroundColor: "rgba(255,255,255,0.07)", borderRadius: radius.md, padding: 9, alignItems: "center" }}>
                  <Icon name={r.icon} size={15} color={C.amber} weight="fill" />
                  <Text style={{ fontSize: 10, fontFamily: font.bodyBold, color: "#FFFFFF", marginTop: 4 }}>{r.value}</Text>
                  <Text style={{ fontSize: 8, fontFamily: font.bodyMedium, color: "rgba(255,255,255,0.62)", marginTop: 1 }}>{r.sub}</Text>
                </View>
              ))}
            </View>
            <Text style={{ fontSize: 9, fontFamily: font.bodyMedium, color: "rgba(255,255,255,0.45)", textAlign: "center", marginTop: 7 }}>
              Friend gets 2 AI Builds + 1 GB on signup · Credits valid 6 months
            </Text>
          </View>
        </View>

        {/* ── How it works ── */}
        <View style={{ paddingHorizontal: 16 }}>
          <View style={{ borderBottomWidth: 1, borderBottomColor: C.border, paddingBottom: 4, marginBottom: 10 }}>
            <Text style={{ fontSize: 10.5, fontFamily: font.bodyBold, letterSpacing: 1.1, textTransform: "uppercase", color: C.navy }}>
              How it works
            </Text>
          </View>

          <View style={{ gap: 10, marginBottom: 12 }}>
            {[
              `Share your code ${CODE} with a friend via any platform.`,
              "Friend signs up using your code — referral is instantly marked complete.",
              "GST Credits are added to your account instantly. Redeem for AI builds, storage, or group slots!",
            ].map((text, i) => (
              <View key={i} style={{ flexDirection: "row", gap: 10, alignItems: "flex-start" }}>
                <View style={{ width: 24, height: 24, borderRadius: 12, backgroundColor: C.coral,
                  alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  <Text style={{ fontSize: 11, fontFamily: font.bodyBold, color: t.onAccent }}>{i + 1}</Text>
                </View>
                <Text style={{ fontSize: 11.5, fontFamily: font.bodyMedium, color: C.text, flex: 1, lineHeight: 17 }}>{text}</Text>
              </View>
            ))}
          </View>

          {/* Green tip */}
          <View style={{ backgroundColor: C.greenBg, borderRadius: 10, padding: 11, flexDirection: "row", gap: 8, marginBottom: 14 }}>
            <Icon name="bulb" size={14} color={C.green} weight="fill" />
            <Text style={{ fontSize: 10.5, fontFamily: font.bodyMedium, color: C.green, lineHeight: 16, flex: 1 }}>
              Referral is marked complete the moment your friend creates a GST account — no booking required!
            </Text>
          </View>

          {/* ── Credits wallet ── */}
          <View style={{ backgroundColor: C.ink, borderRadius: 14, padding: 14, marginBottom: 14 }}>
            <Text style={{ fontSize: 9.5, fontFamily: font.bodyBold, letterSpacing: 1.2, textTransform: "uppercase", color: "rgba(255,255,255,0.55)", marginBottom: 5 }}>
              Your GST Credits wallet
            </Text>
            <View style={{ flexDirection: "row", alignItems: "baseline", justifyContent: "space-between", marginBottom: 11 }}>
              <Text style={{ fontSize: 24, fontFamily: font.bodyBold, color: C.amber, fontVariant: ["tabular-nums"], letterSpacing: -0.5 }}>
                {credits != null ? `${credits} Credits` : "—"}
              </Text>
              <Text style={{ fontSize: 9.5, fontFamily: font.bodyMedium, color: "rgba(255,255,255,0.45)" }}>
                from {REFERRALS.length} {REFERRALS.length === 1 ? "referral" : "referrals"}
              </Text>
            </View>
            <View style={{ flexDirection: "row", gap: 6 }}>
              {WALLET_TILES.length === 0 ? (
                <Text style={{ fontSize: 9.5, fontFamily: font.bodyMedium, color: "rgba(255,255,255,0.4)" }}>
                  Refer a friend to start earning credits.
                </Text>
              ) : (
                WALLET_TILES.map((tile) => (
                  <View key={tile.key} style={{ flex: 1, backgroundColor: "rgba(255,255,255,0.08)", borderRadius: radius.sm, padding: 8, alignItems: "center" }}>
                    <Text style={{ fontSize: 10, fontFamily: font.bodyBold, color: "#FFFFFF", fontVariant: ["tabular-nums"] }}>{tile.value}</Text>
                    <Text style={{ fontSize: 8, fontFamily: font.bodyMedium, color: "rgba(255,255,255,0.45)", marginTop: 1.5 }}>{tile.label}</Text>
                  </View>
                ))
              )}
            </View>
          </View>

          {/* ── Referral history ── */}
          <View style={{ borderBottomWidth: 1, borderBottomColor: C.border, paddingBottom: 4, marginBottom: 10 }}>
            <Text style={{ fontSize: 10, fontWeight: "600", letterSpacing: 0.7, textTransform: "uppercase", color: C.muted }}>
              Your referrals ({REFERRALS.length})
            </Text>
          </View>
          <View style={{ backgroundColor: "#fff", borderWidth: 1.5, borderColor: C.border, borderRadius: 12, overflow: "hidden", marginBottom: 20 }}>
            {isLoading ? (
              <ActivityIndicator color={C.coral} style={{ paddingVertical: 18 }} />
            ) : REFERRALS.length === 0 ? (
              <Text style={{ fontSize: 11, fontFamily: font.bodyMedium, color: C.muted, textAlign: "center", paddingVertical: 18 }}>
                No referrals yet — share your code to get started.
              </Text>
            ) : (
              REFERRALS.map((r, i) => (
              <View key={r.name} style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between",
                padding: 10, borderBottomWidth: i < REFERRALS.length - 1 ? 1 : 0, borderBottomColor: C.cream2 }}>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                  <View style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: r.bg,
                    alignItems: "center", justifyContent: "center" }}>
                    <Text style={{ fontSize: 10, fontWeight: "600", color: r.color }}>{r.initials}</Text>
                  </View>
                  <View>
                    <Text style={{ fontSize: 11, fontWeight: "500", color: C.text }}>{r.name}</Text>
                    <Text style={{ fontSize: 9, color: C.muted }}>{r.sub}</Text>
                  </View>
                </View>
                <View style={{
                  backgroundColor: r.status === "complete" ? C.greenBg : C.amberMid,
                  borderRadius: 20, paddingHorizontal: 8, paddingVertical: 3,
                }}>
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
                    <Icon
                      name={r.status === "complete" ? "check" : "clock"}
                      size={8}
                      color={r.status === "complete" ? C.green : C.amberDark}
                      weight="bold"
                    />
                    <Text style={{ fontSize: 8.5, fontFamily: font.bodyBold, color: r.status === "complete" ? C.green : C.amberDark }}>
                      {r.status === "complete" ? "Complete" : "Pending"}
                    </Text>
                  </View>
                </View>
              </View>
              ))
            )}
          </View>
        </View>

      </ScrollView>

      {/* Sticky CTA */}
      <View style={{ padding: 12, backgroundColor: "#fff", borderTopWidth: 1, borderTopColor: C.border }}>
        <PressableScale onPress={() => handleShare()}
          style={{
            flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8,
            backgroundColor: C.coral, borderRadius: radius.md, padding: 14,
          }}>
          <Icon name="send" size={15} color={t.onAccent} weight="fill" />
          <Text style={{ fontSize: 13, fontFamily: font.bodyBold, color: t.onAccent }}>Share your referral code</Text>
        </PressableScale>
      </View>
    </SafeAreaView>
  );
}
