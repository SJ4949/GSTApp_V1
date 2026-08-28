import { Field, LinkRow, NoteCard, SectionLabel } from "@/components/ui/FormKit";
import { GlassCard } from "@/components/ui/GlassCard";
import { Icon } from "@/components/ui/Icon";
import { NeonButton } from "@/components/ui/NeonButton";
import { PressableScale } from "@/components/ui/PressableScale";
import { Reveal } from "@/components/ui/Reveal";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { useGetProfileQuery, useUpdateProfileMutation } from "@/store/apiSlice";
import { font, motion, radius, space, useTheme } from "@/theme";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useEffect, useState } from "react";
import { Alert, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function PaymentDetailsScreen() {
  const router = useRouter();
  const { t } = useTheme();
  const [gst, setGst] = useState("");
  const [pan, setPan] = useState("");
  const [upi, setUpi] = useState("");
  const { data: profileData } = useGetProfileQuery();
  const [updateProfile] = useUpdateProfileMutation();

  // Hydrate saved values from settings.paymentDetails.
  useEffect(() => {
    const pd = profileData?.data?.settings?.paymentDetails;
    if (!pd) return;
    if (pd.gst != null) setGst(pd.gst);
    if (pd.pan != null) setPan(pd.pan);
    if (pd.upi != null) setUpi(pd.upi);
  }, [profileData]);

  // The GST/PAN inputs have no Save button — persist when editing ends.
  function persist() {
    updateProfile({ settings: { paymentDetails: { gst, pan, upi } } });
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#101A30" }} edges={["top", "bottom"]}>
      <StatusBar style="light" />
      <ScrollView
        style={{ flex: 1, backgroundColor: t.ground }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <ScreenHeader
          title="Payment Details"
          subtitle="UPI, bank account & GST"
          onBack={() => router.back()}
        />

        <View style={{ paddingHorizontal: space.lg, paddingBottom: 24, paddingTop: 14 }}>
          {/* ── Bank account card — stays slate in both modes, like a real card ── */}
          <Reveal>
            <SectionLabel>Bank Account</SectionLabel>
            <View
              style={{
                backgroundColor: "#121A2E",
                borderWidth: 1,
                borderColor: "rgba(151,178,255,0.14)",
                borderRadius: radius.xl,
                padding: 16,
                marginBottom: 12,
                overflow: "hidden",
              }}
            >
              <View
                style={{
                  position: "absolute",
                  top: -20,
                  right: -20,
                  width: 90,
                  height: 90,
                  borderRadius: 45,
                  backgroundColor: "rgba(79,217,232,0.1)",
                }}
              />
              <Text style={{ fontSize: 10, fontFamily: font.bodySemi, color: "#8EA0BE", marginBottom: 4 }}>
                {profileData?.data?.settings?.paymentDetails?.bankName || "Bank Account"}
              </Text>
              <Text style={{ fontSize: 14, fontFamily: font.displaySemi, color: "#E9EEF9", marginBottom: 8 }}>
                {profileData?.data?.businessName || profileData?.data?.name || "Add bank account"}
              </Text>
              <Text
                style={{
                  fontSize: 12,
                  fontFamily: font.bodyMedium,
                  color: "rgba(233,238,249,0.75)",
                  letterSpacing: 2,
                  marginBottom: 8,
                  fontVariant: ["tabular-nums"],
                }}
              >
                {profileData?.data?.settings?.paymentDetails?.accountLast4 ? `•••• •••• •••• ${profileData.data.settings.paymentDetails.accountLast4}` : "•••• •••• •••• ••••"}
              </Text>
              <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                <View>
                  <Text style={{ fontSize: 9, fontFamily: font.bodyMedium, color: "#5C6B88" }}>IFSC</Text>
                  <Text style={{ fontSize: 11, fontFamily: font.bodySemi, color: "#E9EEF9" }}>
                    {profileData?.data?.settings?.paymentDetails?.ifsc || "—"}
                  </Text>
                </View>
                <View>
                  <Text style={{ fontSize: 9, fontFamily: font.bodyMedium, color: "#5C6B88" }}>
                    Account Type
                  </Text>
                  <Text style={{ fontSize: 11, fontFamily: font.bodySemi, color: "#E9EEF9" }}>
                    Current
                  </Text>
                </View>
              </View>
            </View>

            <View style={{ flexDirection: "row", gap: 8, marginBottom: 12 }}>
              <TouchableOpacity
                onPress={() => Alert.alert("OTP Required", "Enter OTP to edit bank details.")}
                style={{
                  flex: 1,
                  borderWidth: 1.5,
                  borderColor: t.line,
                  borderRadius: radius.md,
                  padding: 10,
                  alignItems: "center",
                }}
              >
                <Text style={{ fontSize: 10.5, fontFamily: font.bodySemi, color: t.muted }}>
                  Edit Account
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() =>
                  Alert.alert("Remove", "Are you sure you want to remove this account?", [
                    { text: "Cancel" },
                    { text: "Remove", style: "destructive" },
                  ])
                }
                style={{
                  flex: 1,
                  backgroundColor: t.badDim,
                  borderWidth: 1,
                  borderColor: t.bad,
                  borderRadius: radius.md,
                  padding: 10,
                  alignItems: "center",
                }}
              >
                <Text style={{ fontSize: 10.5, fontFamily: font.bodyBold, color: t.bad }}>
                  Remove
                </Text>
              </TouchableOpacity>
            </View>

            <NoteCard tone="warm" icon="lock">
              Editing bank details requires OTP verification. Changes apply to future payouts only.
            </NoteCard>
          </Reveal>

          {/* ── UPI ── */}
          <Reveal delay={motion.stagger}>
            <SectionLabel>UPI</SectionLabel>
            <LinkRow
              icon="phone"
              label="Primary UPI ID"
              value={upi}
              actionLabel="Edit"
              onPress={() => Alert.alert("Edit UPI", "Enter your new UPI ID.", [{ text: "OK" }])}
            />
          </Reveal>

          {/* ── GST / Tax ── */}
          <Reveal delay={motion.stagger * 1.5}>
            <SectionLabel>GST / Tax Info</SectionLabel>
            <Field
              label="GST Number"
              hint="Optional — only if your business is GST-registered"
              value={gst}
              onChangeText={setGst}
              onEndEditing={persist}
              autoCapitalize="characters"
            />
            <Field
              label="PAN Number"
              required
              value={pan}
              onChangeText={setPan}
              onEndEditing={persist}
              autoCapitalize="characters"
            />

            <PressableScale
              onPress={() =>
                Alert.alert("Download", "TDS Certificate for FY 2025–26 will be downloaded.")
              }
            >
              <GlassCard
                padded={false}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 8,
                  padding: 12,
                  marginTop: 4,
                }}
              >
                <Icon name="file" size={15} color={t.accent} />
                <Text style={{ fontSize: 11, fontFamily: font.bodyBold, color: t.accent }}>
                  Download TDS Certificate (FY 2025–26)
                </Text>
              </GlassCard>
            </PressableScale>
          </Reveal>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
