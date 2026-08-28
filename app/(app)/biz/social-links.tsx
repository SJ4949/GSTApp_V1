import { IconName } from "@/components/ui/Icon";
import { LinkRow, NoteCard, SaveBar } from "@/components/ui/FormKit";
import { Reveal } from "@/components/ui/Reveal";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { useGetProfileQuery, useUpdateProfileMutation } from "@/store/apiSlice";
import { motion, space, useTheme } from "@/theme";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useEffect, useState } from "react";
import { Alert, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const SOCIAL: { id: string; icon: IconName; label: string; value: string; added: boolean }[] = [
  { id: "website", icon: "website", label: "Website", value: "", added: false },
  { id: "instagram", icon: "instagram", label: "Instagram", value: "", added: false },
  { id: "facebook", icon: "facebook", label: "Facebook", value: "", added: false },
  { id: "youtube", icon: "youtube", label: "YouTube Channel", value: "", added: false },
  { id: "linkedin", icon: "linkedin", label: "LinkedIn Page", value: "", added: false },
];

export default function SocialLinksScreen() {
  const router = useRouter();
  const { t } = useTheme();
  const [social, setSocial] = useState(SOCIAL);
  const { data: profileData } = useGetProfileQuery();
  const [updateProfile] = useUpdateProfileMutation();
  const added = social.filter((s) => s.added).length;

  // Hydrate saved links from settings.socialLinks.
  useEffect(() => {
    const links = profileData?.data?.settings?.socialLinks;
    if (!links) return;
    setSocial((prev) =>
      prev.map((s) =>
        links[s.id] != null
          ? { ...s, value: links[s.id], added: links[s.id] !== "" }
          : s
      )
    );
  }, [profileData]);

  function handleEdit(id: string) {
    Alert.alert("Edit Link", "Enter the new URL for this social link.", [
      { text: "OK" },
    ]);
  }
  async function handleSave() {
    const links = Object.fromEntries(social.map((s) => [s.id, s.value]));
    try {
      await updateProfile({ settings: { socialLinks: links } }).unwrap();
      Alert.alert("Saved", "Social links updated.", [
        { text: "OK", onPress: () => router.back() },
      ]);
    } catch (err: any) {
      Alert.alert("Save failed", err?.data?.message ?? "Please try again.");
    }
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#101A30" }} edges={["top", "bottom"]}>
      <StatusBar style="light" />
      <ScrollView style={{ flex: 1, backgroundColor: t.ground }} showsVerticalScrollIndicator={false}>
        <ScreenHeader
          title="Social Links"
          subtitle="Website, Instagram, Facebook & more"
          onBack={() => router.back()}
        />

        <View style={{ paddingHorizontal: space.lg, paddingBottom: 24, paddingTop: 14 }}>
          <Reveal>
            <NoteCard tone="ok" icon="check">
              {added} of 5 social links added. These appear on your public listing profile.
            </NoteCard>
          </Reveal>

          {social.map((s, i) => (
            <Reveal key={s.id} delay={motion.stagger * (0.5 + i * 0.4)}>
              <LinkRow
                icon={s.icon}
                label={s.label}
                value={s.added ? s.value : "Not added"}
                muted={!s.added}
                actionLabel={s.added ? "Edit" : "+ Add"}
                onPress={() => handleEdit(s.id)}
              />
            </Reveal>
          ))}

          <Reveal delay={motion.stagger * 3}>
            <NoteCard tone="warm" icon="sparkle">
              Businesses with Instagram links get 28% more profile visits on average.
            </NoteCard>

            <SaveBar onCancel={() => router.back()} onSave={handleSave} />
          </Reveal>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
