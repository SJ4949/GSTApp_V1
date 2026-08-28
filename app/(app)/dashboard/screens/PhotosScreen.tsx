import CachedImage from "@/components/CachedImage";
import { GlassCard } from "@/components/ui/GlassCard";
import { GradientHeader } from "@/components/ui/GradientHeader";
import { Icon } from "@/components/ui/Icon";
import { PressableScale } from "@/components/ui/PressableScale";
import { Reveal } from "@/components/ui/Reveal";
import { useImageUpload } from "@/hooks/useImageUpload";
import {
  useAddBusinessPhotoMutation,
  useDeleteBusinessPhotoMutation,
  useGetBusinessPhotosQuery,
} from "@/store/apiSlice";
import { font, headerGradient, motion, radius, space, useTheme } from "@/theme";
import React, { useState } from "react";
import { ActivityIndicator, Alert, ScrollView, Text, TouchableOpacity, View } from "react-native";

const PHOTO_TABS = ["Exterior", "Interior", "Rooms", "Dining", "Facilities"];

function PhotoGrid({
  photos,
  onAdd,
  onDelete,
  uploading,
}: {
  photos: any[];
  onAdd: () => void;
  onDelete: (p: any) => void;
  uploading: boolean;
}) {
  const { t } = useTheme();
  return (
    <View
      style={{
        flexDirection: "row",
        flexWrap: "wrap",
        paddingHorizontal: space.lg,
        gap: 6,
        marginBottom: 4,
      }}
    >
      {photos.map((p) => (
        <View
          key={p.id}
          style={{
            width: "30%",
            aspectRatio: 1,
            borderRadius: radius.sm,
            overflow: "hidden",
            borderWidth: 1.5,
            borderColor: p.isCover ? t.accent : t.line,
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: t.imagePlaceholder,
          }}
        >
          <CachedImage
            uri={p.url}
            style={{ width: "100%", height: "100%" }}
            fallback={
              <Text style={{ fontSize: 26 }}>{p.emoji || "🏞️"}</Text>
            }
          />
          {p.isCover && (
            <View
              style={{
                position: "absolute", bottom: 4, left: 4,
                backgroundColor: t.accent, borderRadius: 4,
                paddingHorizontal: 5, paddingVertical: 2,
              }}
            >
              <Text style={{ fontSize: 7, fontFamily: font.bodyBold, color: t.onAccent }}>COVER</Text>
            </View>
          )}
          {p.aiTagged && (
            <View
              style={{
                position: "absolute", top: 4, right: 4,
                backgroundColor: "#7159C8", borderRadius: 4,
                paddingHorizontal: 5, paddingVertical: 2,
              }}
            >
              <Text style={{ fontSize: 7, fontFamily: font.bodyBold, color: "#fff" }}>AI ✦</Text>
            </View>
          )}
          <TouchableOpacity
            onPress={() => onDelete(p)}
            hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
            style={{
              position: "absolute", top: 4, left: 4,
              backgroundColor: "rgba(0,0,0,0.5)", borderRadius: 10,
              width: 20, height: 20, alignItems: "center", justifyContent: "center",
            }}
          >
            <Icon name="trash" size={10} color="#fff" />
          </TouchableOpacity>
        </View>
      ))}
      <PressableScale
        onPress={onAdd}
        style={{
          width: "30%",
          aspectRatio: 1,
          borderRadius: radius.sm,
          borderWidth: 1.5,
          borderStyle: "dashed",
          borderColor: t.accent,
          backgroundColor: t.accentDim,
          alignItems: "center",
          justifyContent: "center",
          gap: 3,
        }}
      >
        {uploading ? (
          <ActivityIndicator color={t.accent} />
        ) : (
          <>
            <Icon name="add" size={18} color={t.accent} />
            <Text style={{ fontSize: 9, fontFamily: font.bodyMedium, color: t.muted }}>Add photo</Text>
          </>
        )}
      </PressableScale>
    </View>
  );
}

export default function PhotosScreen({ onBack }: { onBack: () => void }) {
  const { t } = useTheme();
  const [activeTab, setActiveTab] = useState(0);

  const { data } = useGetBusinessPhotosQuery();
  const [addBusinessPhoto] = useAddBusinessPhotoMutation();
  const [deleteBusinessPhoto] = useDeleteBusinessPhotoMutation();
  const { pickAndUpload } = useImageUpload();
  const [uploading, setUploading] = useState(false);

  const photos: any[] = data?.data ?? [];
  const category = PHOTO_TABS[activeTab].toLowerCase();
  const tabPhotos = photos.filter((p) => p.category === category);

  async function handleAdd() {
    setUploading(true);
    try {
      const url = await pickAndUpload();
      if (!url) return;
      await addBusinessPhoto({ url, category }).unwrap();
    } catch (err: any) {
      Alert.alert("Upload failed", err?.data?.message ?? "Please try again.");
    } finally {
      setUploading(false);
    }
  }

  function confirmDelete(p: any) {
    Alert.alert("Delete photo", "Remove this photo from your gallery?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            await deleteBusinessPhoto(p.id).unwrap();
          } catch (err: any) {
            Alert.alert("Could not delete", err?.data?.message ?? "Please try again.");
          }
        },
      },
    ]);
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
              Photo Management
            </Text>
            <Text style={{ fontSize: 10, fontFamily: font.bodyMedium, color: headerGradient.subText }}>
              {photos.length} photo{photos.length === 1 ? "" : "s"} uploaded
            </Text>
          </View>
        </TouchableOpacity>
      </GradientHeader>

      {/* ── Photo category tabs ── */}
      <Reveal delay={motion.stagger}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: space.lg, gap: 6, paddingTop: 12, paddingBottom: 4 }}
        >
          {PHOTO_TABS.map((f, i) => {
            const count = photos.filter((p) => p.category === f.toLowerCase()).length;
            return (
              <TouchableOpacity
                key={f}
                onPress={() => setActiveTab(i)}
                style={{
                  paddingHorizontal: 12,
                  paddingVertical: 5,
                  borderRadius: radius.pill,
                  borderWidth: 1,
                  borderColor: activeTab === i ? t.accent : t.line,
                  backgroundColor: activeTab === i ? t.accent : t.surface,
                }}
              >
                <Text
                  style={{
                    fontSize: 10,
                    fontFamily: font.bodySemi,
                    color: activeTab === i ? t.onAccent : t.muted,
                  }}
                >
                  {f}{count > 0 ? ` · ${count}` : ""}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </Reveal>

      <Reveal delay={motion.stagger * 1.5}>
        <Text
          style={{
            paddingHorizontal: space.lg, paddingTop: 8, paddingBottom: 4,
            fontSize: 10, fontFamily: font.bodyMedium, color: t.muted,
          }}
        >
          {PHOTO_TABS[activeTab]} ({tabPhotos.length} photo{tabPhotos.length === 1 ? "" : "s"})
        </Text>
        <PhotoGrid photos={tabPhotos} onAdd={handleAdd} onDelete={confirmDelete} uploading={uploading} />
      </Reveal>

      {/* ── Upload zone ── */}
      <Reveal delay={motion.stagger * 2}>
        <PressableScale
          onPress={handleAdd}
          style={{
            marginHorizontal: space.lg,
            marginTop: 8,
            marginBottom: 24,
            borderWidth: 2,
            borderStyle: "dashed",
            borderColor: t.accent,
            borderRadius: radius.md,
            padding: 14,
            alignItems: "center",
            backgroundColor: t.accentDim,
          }}
        >
          <Icon name="camera" size={24} color={t.accent} />
          <Text style={{ fontSize: 12, fontFamily: font.bodySemi, color: t.text, marginTop: 4 }}>
            Add a photo to {PHOTO_TABS[activeTab]}
          </Text>
          <Text style={{ fontSize: 10, fontFamily: font.bodyMedium, color: t.muted, marginVertical: 4 }}>
            JPG, PNG, WebP · Max 10MB
          </Text>
          <View
            style={{
              backgroundColor: t.accent,
              borderRadius: radius.sm,
              paddingHorizontal: 16,
              paddingVertical: 7,
            }}
          >
            <Text style={{ fontSize: 11, fontFamily: font.bodyBold, color: t.onAccent }}>
              {uploading ? "Uploading…" : "Choose photo"}
            </Text>
          </View>
        </PressableScale>
      </Reveal>
    </ScrollView>
  );
}
