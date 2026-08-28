import { Field, NoteCard, SaveBar, SectionLabel } from "@/components/ui/FormKit";
import { GlassCard } from "@/components/ui/GlassCard";
import { Icon } from "@/components/ui/Icon";
import { Reveal } from "@/components/ui/Reveal";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { useGetProfileQuery, useUpdateProfileMutation } from "@/store/apiSlice";
import { font, motion, radius, space, useTheme } from "@/theme";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useEffect, useState } from "react";
import { Alert, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const ALL_REGIONS = [
  "Shimla",
  "Manali",
  "Spiti Valley",
  "Kufri",
  "Kasauli",
  "Dharamshala",
  "Dalhousie",
  "Chail",
  "Narkanda",
  "Rampur",
  "Sangla",
  "Kinnaur",
  "Lahaul",
  "Keylong",
  "Kalpa",
  "Sarahan",
  "Chitkul",
  "Chopal",
  "Dodra Kwar",
  "Pooh",
];

export default function AreasOperationScreen() {
  const router = useRouter();
  const { t } = useTheme();
  const [selected, setSelected] = useState<string[]>([]);
  const [search, setSearch] = useState("");
  const { data: profileData } = useGetProfileQuery();
  const [updateProfile] = useUpdateProfileMutation();

  // Hydrate saved regions from settings.operatingAreas.
  useEffect(() => {
    const areas = profileData?.data?.settings?.operatingAreas;
    if (Array.isArray(areas)) setSelected(areas);
  }, [profileData]);

  const MAX = 20;
  const filtered = ALL_REGIONS.filter(
    (r) =>
      !selected.includes(r) && r.toLowerCase().includes(search.toLowerCase()),
  );

  function removeRegion(r: string) {
    setSelected((p) => p.filter((s) => s !== r));
  }
  function addRegion(r: string) {
    if (selected.length >= MAX) {
      Alert.alert("Limit reached", `Max ${MAX} regions.`);
      return;
    }
    setSelected((p) => [...p, r]);
    setSearch("");
  }
  async function handleSave() {
    try {
      await updateProfile({ settings: { operatingAreas: selected } }).unwrap();
      Alert.alert("Saved", "Areas of operation updated.", [
        { text: "OK", onPress: () => router.back() },
      ]);
    } catch (err: any) {
      Alert.alert("Save failed", err?.data?.message ?? "Please try again.");
    }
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
          title="Areas of Operation"
          subtitle="Where travellers can find your listings"
          onBack={() => router.back()}
        />

        <View style={{ paddingHorizontal: space.lg, paddingBottom: 24, paddingTop: 14 }}>
          <Reveal>
            <NoteCard tone="accent" icon="mappin">
              Your listings are discoverable only in selected regions. Max {MAX} regions.
            </NoteCard>

            <Field
              label="Search City or District"
              value={search}
              onChangeText={setSearch}
              placeholder="e.g. Manali, Leh, Kufri…"
            />
          </Reveal>

          {search.length > 0 && filtered.length > 0 && (
            <GlassCard padded={false} style={{ marginBottom: 10, overflow: "hidden" }}>
              {filtered.slice(0, 6).map((r, i) => (
                <TouchableOpacity
                  key={r}
                  onPress={() => addRegion(r)}
                  style={{
                    padding: 11,
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 7,
                    borderBottomWidth: i < Math.min(filtered.length, 6) - 1 ? 1 : 0,
                    borderBottomColor: t.lineSoft,
                  }}
                >
                  <Icon name="add" size={13} color={t.accent} />
                  <Text style={{ fontSize: 12, fontFamily: font.bodyMedium, color: t.text }}>
                    {r}
                  </Text>
                </TouchableOpacity>
              ))}
            </GlassCard>
          )}

          {/* Map placeholder */}
          <Reveal delay={motion.stagger}>
            <GlassCard
              padded={false}
              style={{
                height: 140,
                alignItems: "center",
                justifyContent: "center",
                gap: 6,
                marginBottom: 12,
              }}
            >
              <View
                style={{
                  width: 46,
                  height: 46,
                  borderRadius: radius.pill,
                  backgroundColor: t.accentDim,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Icon name="mappin" size={22} color={t.accent} />
              </View>
              <Text style={{ fontSize: 11, fontFamily: font.bodySemi, color: t.text }}>
                Tap map or search to add regions
              </Text>
              <Text style={{ fontSize: 9, fontFamily: font.bodyMedium, color: t.faint }}>
                Powered by Google Maps SDK
              </Text>
            </GlassCard>

            <SectionLabel>
              Selected Regions ({selected.length}/{MAX})
            </SectionLabel>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6, marginBottom: 14 }}>
              {selected.map((r) => (
                <View
                  key={r}
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 6,
                    paddingHorizontal: 10,
                    paddingVertical: 5,
                    borderRadius: radius.pill,
                    backgroundColor: t.accent,
                  }}
                >
                  <Text style={{ fontSize: 10.5, fontFamily: font.bodyBold, color: t.onAccent }}>
                    {r}
                  </Text>
                  <TouchableOpacity onPress={() => removeRegion(r)} hitSlop={6}>
                    <Icon name="close" size={11} color={t.onAccent} weight="bold" />
                  </TouchableOpacity>
                </View>
              ))}
            </View>

            <SaveBar onCancel={() => router.back()} onSave={handleSave} saveLabel="Save Regions" />
          </Reveal>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
