// Privacy & safety for the personal account.
//
// The toggles persist into `profile.settings.personalPrivacy`. There is no
// blocked-users endpoint yet, so this screen links to the report/block flow
// that does exist rather than showing a list it cannot load.

import { FieldHeader } from "@/components/ui/FieldHeader";
import { useGetProfileQuery, useUpdateProfileMutation } from "@/store/apiSlice";
import { StatusBar } from "expo-status-bar";
import React from "react";
import { ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Card, ChoiceRow, Note, Row, SectionTitle, Toggle, useSettingsBag } from "./components/SettingsKit";
import { useFieldColors } from "./tokens";

type Privacy = {
  profileVisibility: "everyone" | "followers" | "private";
  whoCanMessage: "everyone" | "followers" | "none";
  showTrips: boolean;
  showDiary: boolean;
  discoverable: boolean;
};

const DEFAULTS: Privacy = {
  profileVisibility: "everyone",
  whoCanMessage: "everyone",
  showTrips: true,
  showDiary: false,
  discoverable: true,
};

const VISIBILITY: { id: Privacy["profileVisibility"]; label: string; sub: string }[] = [
  { id: "everyone", label: "Everyone", sub: "Anyone on Get Set Travel can see your profile" },
  { id: "followers", label: "Followers only", sub: "Only people who follow you" },
  { id: "private", label: "Private", sub: "Only you" },
];

const MESSAGING: { id: Privacy["whoCanMessage"]; label: string; sub: string }[] = [
  { id: "everyone", label: "Everyone", sub: "Any traveller can start a chat" },
  { id: "followers", label: "People you follow", sub: "Others must request first" },
  { id: "none", label: "No one", sub: "Only businesses you have booked with" },
];

export default function PrivacySafetyScreen() {
  const C = useFieldColors();
  const { data: profileData } = useGetProfileQuery();
  const [updateProfile] = useUpdateProfileMutation();

  const [privacy, setPrivacy] = useSettingsBag<Privacy>(
    "personalPrivacy",
    DEFAULTS,
    profileData,
    updateProfile,
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.cream }} edges={["top", "bottom"]}>
      <StatusBar style="auto" />
      <FieldHeader title="Privacy & safety" sub="Who can see you and reach you" />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 16 }}>
        <SectionTitle>Profile visibility</SectionTitle>
        <Card>
          {VISIBILITY.map((v, i) => (
            <ChoiceRow
              key={v.id}
              label={v.label}
              sub={v.sub}
              selected={privacy.profileVisibility === v.id}
              onPress={() => setPrivacy({ profileVisibility: v.id })}
              last={i === VISIBILITY.length - 1}
            />
          ))}
        </Card>

        <SectionTitle>Who can message you</SectionTitle>
        <Card>
          {MESSAGING.map((m, i) => (
            <ChoiceRow
              key={m.id}
              label={m.label}
              sub={m.sub}
              selected={privacy.whoCanMessage === m.id}
              onPress={() => setPrivacy({ whoCanMessage: m.id })}
              last={i === MESSAGING.length - 1}
            />
          ))}
        </Card>

        <SectionTitle>What others see</SectionTitle>
        <Card>
          <Row
            icon="map"
            tint={C.sky}
            bg={C.skyBg}
            label="Show my trips"
            sub="Upcoming and past trips on your profile"
            right={<Toggle value={privacy.showTrips} onChange={(v) => setPrivacy({ showTrips: v })} />}
          />
          <Row
            icon="book"
            tint={C.coralDark}
            bg={C.coralBg}
            label="Show my travel diary"
            sub="Entries you have not marked private"
            right={<Toggle value={privacy.showDiary} onChange={(v) => setPrivacy({ showDiary: v })} />}
          />
          <Row
            icon="search"
            tint={C.green}
            bg={C.greenBg}
            label="Appear in search"
            sub="Let other travellers find you by name"
            last
            right={
              <Toggle value={privacy.discoverable} onChange={(v) => setPrivacy({ discoverable: v })} />
            }
          />
        </Card>

        <Note>
          Reporting and blocking happen from the person or group in question —
          open their profile and choose Report &amp; block. A single list of
          everyone you have blocked is not available yet.
        </Note>
      </ScrollView>
    </SafeAreaView>
  );
}
