// Account security for the personal account.
//
// The sign-in preferences below persist into `profile.settings.personalSecurity`.
// There is no password-change or session endpoint on the API yet, so this
// screen states that plainly instead of showing a dead "Change password"
// button or a fabricated list of active devices.

import { FieldHeader } from "@/components/ui/FieldHeader";
import { useGetProfileQuery, useUpdateProfileMutation } from "@/store/apiSlice";
import { useAppSelector } from "@/store/hooks";
import { selectCurrentUser } from "@/store/authSlice";
import { font, radius } from "@/theme";
import { StatusBar } from "expo-status-bar";
import React from "react";
import { ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Icon } from "@/components/ui/Icon";
import { Card, Note, Row, SectionTitle, Toggle, useSettingsBag } from "./components/SettingsKit";
import { useFieldColors } from "./tokens";

type Security = {
  twoFactor: boolean;
  biometric: boolean;
  loginAlerts: boolean;
};

const DEFAULTS: Security = { twoFactor: false, biometric: false, loginAlerts: true };

export default function AccountSecurityScreen() {
  const C = useFieldColors();
  const user = useAppSelector(selectCurrentUser);
  const { data: profileData } = useGetProfileQuery();
  const [updateProfile] = useUpdateProfileMutation();

  const [security, setSecurity] = useSettingsBag<Security>(
    "personalSecurity",
    DEFAULTS,
    profileData,
    updateProfile,
  );

  const profile = profileData?.data ?? {};
  const email: string = profile.email ?? user?.email ?? "—";
  const phone: string = profile.phone ?? user?.phone ?? "";

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.cream }} edges={["top", "bottom"]}>
      <StatusBar style="auto" />
      <FieldHeader title="Account security" sub="How you sign in and stay signed in" />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 16 }}>
        {/* Identity card — real values from the profile, not placeholders. */}
        <View
          style={{
            backgroundColor: C.ink,
            borderRadius: radius.xl,
            padding: 15,
            marginBottom: 18,
          }}
        >
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 10 }}>
            <Icon name="shield" size={15} color={C.amber} weight="fill" />
            <Text style={{ fontSize: 12.5, fontFamily: font.bodyBold, color: "#FFFFFF" }}>
              Signed in as
            </Text>
          </View>
          <Text style={{ fontSize: 13, fontFamily: font.bodyBold, color: "#FFFFFF" }}>{email}</Text>
          {phone ? (
            <Text
              style={{
                fontSize: 11,
                fontFamily: font.bodyMedium,
                color: "rgba(255,255,255,0.62)",
                marginTop: 2,
              }}
            >
              {phone}
            </Text>
          ) : null}
        </View>

        <SectionTitle>Sign-in</SectionTitle>
        <Card>
          <Row
            icon="mobile"
            tint={C.sky}
            bg={C.skyBg}
            label="Two-factor authentication"
            sub="Ask for a one-time code when signing in on a new device"
            right={
              <Toggle value={security.twoFactor} onChange={(v) => setSecurity({ twoFactor: v })} />
            }
          />
          <Row
            icon="fingerprint"
            tint={C.green}
            bg={C.greenBg}
            label="Biometric unlock"
            sub="Use Face ID or a fingerprint to open the app"
            right={
              <Toggle value={security.biometric} onChange={(v) => setSecurity({ biometric: v })} />
            }
          />
          <Row
            icon="notifications"
            tint={C.coralDark}
            bg={C.coralBg}
            label="New sign-in alerts"
            sub="Tell me when my account is used on a new device"
            last
            right={
              <Toggle value={security.loginAlerts} onChange={(v) => setSecurity({ loginAlerts: v })} />
            }
          />
        </Card>

        <Note>
          Changing your password and reviewing active devices are not available
          in the app yet — the account API does not expose them. Your sign-in
          preferences above are saved to your profile.
        </Note>
      </ScrollView>
    </SafeAreaView>
  );
}
