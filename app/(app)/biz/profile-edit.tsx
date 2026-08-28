import CachedImage from "@/components/CachedImage";
import { Chip, Field, NoteCard, SaveBar, SectionLabel } from "@/components/ui/FormKit";
import { Icon, IconName } from "@/components/ui/Icon";
import { PressableScale } from "@/components/ui/PressableScale";
import { Reveal } from "@/components/ui/Reveal";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { useImageUpload } from "@/hooks/useImageUpload";
import { useGetProfileQuery, useUpdateProfileMutation } from "@/store/apiSlice";
import { selectCurrentUser } from "@/store/authSlice";
import { useAppSelector } from "@/store/hooks";
import { font, motion, radius, space, useTheme } from "@/theme";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useEffect, useState } from "react";
import { ActivityIndicator, Alert, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const CATEGORY_TAGS: { id: string; label: string; icon: IconName }[] = [
  { id: "hotel", label: "Hotel", icon: "hotel" },
  { id: "trek", label: "Trek Guide", icon: "trek_guide" },
  { id: "cab", label: "Cab / Taxi", icon: "taxi_driver" },
  { id: "adventure", label: "Adventure", icon: "adventure_activity" },
  { id: "travel", label: "Travel Agent", icon: "travel_agent" },
];

export default function ProfileEditScreen() {
  const router = useRouter();
  const { t } = useTheme();
  const user = useAppSelector(selectCurrentUser);
  const { data: profileData, refetch } = useGetProfileQuery();
  const [updateProfile] = useUpdateProfileMutation();
  const { pickAndUpload, uploading } = useImageUpload();

  const [avatarUrl, setAvatarUrl] = useState<string | null>(user?.avatarUrl ?? null);
  const [coverUrl, setCoverUrl] = useState<string | null>(user?.coverUrl ?? null);
  const [businessName, setBusinessName] = useState(user?.businessName ?? "My Business");
  const [tagline, setTagline] = useState("");
  const [bio, setBio] = useState("");
  const [gst, setGst] = useState("");
  const [selectedTags, setSelectedTags] = useState<string[]>(["hotel", "trek", "cab"]);

  // Hydrate the settings-backed fields once the profile loads.
  useEffect(() => {
    const bp = profileData?.data?.settings?.businessProfile;
    if (!bp) return;
    if (bp.tagline != null) setTagline(bp.tagline);
    if (bp.bio != null) setBio(bp.bio);
    if (bp.gst != null) setGst(bp.gst);
    if (Array.isArray(bp.categories)) setSelectedTags(bp.categories);
  }, [profileData]);

  function toggleTag(id: string) {
    setSelectedTags((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  }

  /**
   * Persist the new image. Goes through the RTK mutation rather than a raw
   * fetch so the Profile tab's cached user updates too — the old raw call
   * saved the image but left the rest of the app showing the previous one,
   * and its `catch {}` hid every failure.
   */
  async function saveImage(field: "avatarUrl" | "coverUrl", url: string) {
    try {
      await updateProfile({ [field]: url }).unwrap();
      refetch();
    } catch (err: any) {
      Alert.alert(
        "Could not save image",
        err?.data?.error ?? err?.data?.message ?? "The image uploaded but could not be saved to your profile.",
      );
    }
  }

  async function handlePickAvatar() {
    const url = await pickAndUpload();
    if (!url) return; // cancelled, or the hook already explained the failure
    setAvatarUrl(url);
    await saveImage("avatarUrl", url);
  }

  async function handlePickCover() {
    const url = await pickAndUpload();
    if (!url) return;
    setCoverUrl(url);
    await saveImage("coverUrl", url);
  }

  async function handleSave() {
    try {
      await updateProfile({
        businessName,
        settings: {
          businessProfile: { tagline, bio, gst, categories: selectedTags },
        },
      }).unwrap();
      Alert.alert("Saved", "Business profile updated successfully.", [
        { text: "OK", onPress: () => router.back() },
      ]);
    } catch (err: any) {
      Alert.alert("Save failed", err?.data?.message ?? "Please try again.");
    }
  }

  const initials = businessName
    .split(" ")
    .map((w: string) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#101A30" }} edges={["top", "bottom"]}>
      <StatusBar style="light" />
      <ScrollView
        style={{ flex: 1, backgroundColor: t.ground }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <ScreenHeader
          title="Business Profile"
          subtitle="Name, bio, logo & cover photo"
          onBack={() => router.back()}
        />

        {/* ── Cover image strip ── */}
        <View style={{ paddingHorizontal: space.lg, paddingTop: 12 }}>
          <PressableScale
            onPress={handlePickCover}
            disabled={uploading}
            style={{
              // Tall enough that the avatar overlapping its bottom edge does
              // not reach the controls: the CTA sat dead-centre and the avatar
              // was pulled up onto it, so the two ran into each other.
              height: 132,
              backgroundColor: t.imagePlaceholder,
              borderWidth: 1,
              borderColor: t.line,
              borderRadius: radius.md,
              overflow: "hidden",
            }}
          >
            {coverUrl ? (
              <CachedImage
                uri={coverUrl}
                style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, width: "100%", height: "100%" }}
              />
            ) : null}

            {/* Empty-state hint, kept clear of the avatar's overlap zone */}
            {!coverUrl && !uploading ? (
              <View style={{ position: "absolute", top: 26, left: 0, right: 0, alignItems: "center", gap: 4 }}>
                <Icon name="image" size={22} color={t.faint} />
                <Text style={{ fontSize: 10, fontFamily: font.bodyMedium, color: t.faint }}>
                  1280×480px or larger
                </Text>
              </View>
            ) : null}

            {/* Action chip — top right, out of the avatar's way */}
            <View
              style={{
                position: "absolute",
                top: 8,
                right: 8,
                backgroundColor: "rgba(10,15,29,0.62)",
                borderRadius: 6,
                paddingHorizontal: 10,
                paddingVertical: 5,
                flexDirection: "row",
                alignItems: "center",
                gap: 5,
              }}
            >
              {uploading ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <>
                  <Icon name="camera" size={13} color="#fff" />
                  <Text style={{ fontSize: 11.5, fontFamily: font.bodySemi, color: "#fff" }}>
                    {coverUrl ? "Change cover" : "Add cover"}
                  </Text>
                </>
              )}
            </View>
          </PressableScale>
        </View>

        {/* ── Avatar — overlaps the cover's bottom-left, clear of the chip ── */}
        <View
          style={{
            alignItems: "flex-start",
            paddingHorizontal: space.lg + 12,
            marginTop: -28,
            marginBottom: 10,
            zIndex: 2,
          }}
        >
          <View style={{ position: "relative" }}>
            <PressableScale
              onPress={handlePickAvatar}
              disabled={uploading}
              style={{
                width: 64,
                height: 64,
                borderRadius: 32,
                backgroundColor: t.surface,
                // ring in the page colour, so the avatar reads as sitting on
                // top of the cover rather than being part of it
                borderWidth: 3,
                borderColor: t.ground,
                alignItems: "center",
                justifyContent: "center",
                overflow: "hidden",
              }}
            >
              {avatarUrl ? (
                <CachedImage uri={avatarUrl} style={{ width: 58, height: 58, borderRadius: 29 }} />
              ) : (
                <Text style={{ fontSize: 17, fontFamily: font.display, color: t.accent }}>
                  {initials}
                </Text>
              )}
            </PressableScale>
            <View
              style={{
                position: "absolute",
                bottom: 0,
                right: 0,
                width: 20,
                height: 20,
                borderRadius: 10,
                backgroundColor: t.accent,
                alignItems: "center",
                justifyContent: "center",
                borderWidth: 2,
                borderColor: t.ground,
              }}
            >
              <Icon name="edit" size={9} color={t.onAccent} weight="bold" />
            </View>
          </View>
        </View>

        <View style={{ paddingHorizontal: space.lg, paddingBottom: 24 }}>
          <Reveal>
            <Field
              label="Business Name"
              required
              value={businessName}
              onChangeText={setBusinessName}
              placeholder="e.g. Himalayan Ventures"
            />
            <Field
              label="Tagline"
              hint="Optional — shown under your name on the public profile"
              value={tagline}
              onChangeText={setTagline}
              placeholder="Your business in one line…"
            />
            <Field
              label="About / Bio"
              required
              value={bio}
              onChangeText={setBio}
              multiline
              placeholder="Describe your business…"
            />
          </Reveal>

          <Reveal delay={motion.stagger}>
            <SectionLabel>Category Tags</SectionLabel>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6, marginBottom: 14 }}>
              {CATEGORY_TAGS.map((tag) => (
                <Chip
                  key={tag.id}
                  label={tag.label}
                  icon={tag.icon}
                  selected={selectedTags.includes(tag.id)}
                  onPress={() => toggleTag(tag.id)}
                />
              ))}
            </View>

            <Field
              label="GST Number"
              hint="Optional — only if your business is GST-registered"
              value={gst}
              onChangeText={setGst}
              placeholder="29XXXXX1234Z1XX"
              autoCapitalize="characters"
            />

            <NoteCard tone="accent" icon="shield">
              Changes to business name require re-verification. Admin will review within 24–48h.
            </NoteCard>

            <SaveBar onCancel={() => router.back()} onSave={handleSave} saveLabel="Save Changes" />
          </Reveal>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
