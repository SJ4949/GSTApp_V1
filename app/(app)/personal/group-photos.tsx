import { useLocalSearchParams } from "expo-router";
import { StatusBar } from "expo-status-bar";
import * as ImagePicker from "expo-image-picker";
import React, { useMemo, useState } from "react";
import { ActivityIndicator, Alert, Dimensions, Modal, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  useAddGroupPhotoMutation,
  useDeleteGroupPhotoMutation,
  useGetGroupByIdQuery,
  useGetGroupPhotosQuery,
  useLikeGroupPhotoMutation,
} from "@/store/apiSlice";
import { useAppSelector } from "@/store/hooks";
import { selectCurrentUser, selectCurrentToken } from "@/store/authSlice";
import { uploadImageUri } from "@/lib/uploadImage";
import { useFieldColors } from "./tokens";
import CachedImage from "@/components/CachedImage";
import { FieldHeader, HeaderAction } from "@/components/ui/FieldHeader";
import { Icon } from "@/components/ui/Icon";
import { PhotoStack, StackPhoto } from "@/components/ui/PhotoStack";
import { PressableScale } from "@/components/ui/PressableScale";
import { Reveal } from "@/components/ui/Reveal";
import { font, motion, radius, space, useTheme } from "@/theme";

const fmtDate = (d?: string) => {
  if (!d) return "";
  try {
    return new Date(d).toLocaleDateString("en-IN", { month: "short", day: "numeric" });
  } catch {
    return "";
  }
};

const firstName = (name?: string) => (name ?? "Traveler").trim().split(/\s+/)[0];

const { width } = Dimensions.get("window");

export default function GroupPhotosScreen() {
  const C = useFieldColors();
  const { groupId } = useLocalSearchParams<{ groupId?: string }>();
  const me = useAppSelector(selectCurrentUser);
  const myUserId = me?.id ?? "";
  const token = useAppSelector(selectCurrentToken);

  const { data: groupData } = useGetGroupByIdQuery(groupId ?? "", { skip: !groupId });
  const group = groupData?.data ?? groupData;
  const { data: photosData, isLoading, refetch } = useGetGroupPhotosQuery(groupId ?? "", { skip: !groupId });

  const [addPhoto] = useAddGroupPhotoMutation();
  const [deletePhoto] = useDeleteGroupPhotoMutation();
  const [likePhoto] = useLikeGroupPhotoMutation();

  const { t } = useTheme();
  const [activePhotoTab, setActivePhotoTab] = useState(0);
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [viewerIndex, setViewerIndex] = useState<number | null>(null);

  const photos: any[] = useMemo(
    () => (Array.isArray(photosData?.data) ? photosData.data : []),
    [photosData],
  );

  // Build dynamic uploader filter tabs from the actual photos.
  const owners = useMemo(() => {
    const map = new Map<string, string>();
    photos.forEach((p) => {
      const nm = firstName(p.uploader?.name ?? p.uploader?.username);
      if (p.uploaderId) map.set(p.uploaderId, nm);
    });
    return Array.from(map.entries()).map(([id, name]) => ({ id, name }));
  }, [photos]);

  const tabs = useMemo(
    () => [{ id: "", name: `All (${photos.length})` }, ...owners.map((o) => ({ id: o.id, name: o.name }))],
    [owners, photos.length],
  );

  const filtered = useMemo(() => {
    const ownerId = tabs[activePhotoTab]?.id;
    if (!ownerId) return photos;
    return photos.filter((p) => p.uploaderId === ownerId);
  }, [photos, tabs, activePhotoTab]);

  const stackPhotos: StackPhoto[] = filtered.map((ph) => ({
    key: ph.id,
    url: ph.url,
    caption: firstName(ph.uploader?.name ?? ph.uploader?.username),
    note: [fmtDate(ph.createdAt), `${ph.likes ?? 0} ${(ph.likes ?? 0) === 1 ? "like" : "likes"}`]
      .filter(Boolean)
      .join(" · "),
  }));

  const confirmDelete = async () => {
    if (!deleteTarget || !groupId) return;
    try {
      await deletePhoto({ groupId, photoId: deleteTarget }).unwrap();
      refetch();
    } catch (e: any) {
      Alert.alert("Delete failed", e?.data?.error ?? "Please try again.");
    } finally {
      setDeleteTarget(null);
    }
  };

  const handleLike = async (photoId: string) => {
    if (!groupId) return;
    try {
      await likePhoto({ groupId, photoId }).unwrap();
    } catch {
      /* non-blocking */
    }
  };

  const handleUpload = async () => {
    if (!groupId) return;
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permission needed", "Please allow photo access to upload.");
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsMultipleSelection: true,
      quality: 0.8,
    });
    if (result.canceled) return;

    setUploading(true);
    try {
      for (const asset of result.assets) {
        const url = await uploadImageUri(asset.uri, token ?? "");
        await addPhoto({ groupId, url }).unwrap();
      }
      refetch();
    } catch {
      Alert.alert("Upload failed", "Couldn't upload right now — please try again when you're back online.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.cream }} edges={["top", "bottom"]}>
      <StatusBar style="auto" />

      <FieldHeader
        title="Group photos"
        sub={`${group?.name ?? "Group"} · ${photos.length} photo${photos.length === 1 ? "" : "s"}`}
        right={
          uploading ? (
            <View
              style={{
                width: 34, height: 34, borderRadius: 17, backgroundColor: C.coralBg,
                alignItems: "center", justifyContent: "center",
              }}
            >
              <ActivityIndicator size="small" color={C.coral} />
            </View>
          ) : (
            <HeaderAction icon="add" tone="solid" onPress={handleUpload} />
          )
        }
      />

      {/* Whose photos — the tabs are built from who actually uploaded */}
      {tabs.length > 1 && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={{ flexGrow: 0 }}
          contentContainerStyle={{ paddingHorizontal: space.lg, paddingVertical: 10, gap: 7, alignItems: "center" }}
        >
          {tabs.map((tab, i) => {
            const on = i === activePhotoTab;
            return (
              <TouchableOpacity
                key={tab.id || "all"}
                activeOpacity={0.8}
                onPress={() => setActivePhotoTab(i)}
                style={{
                  paddingHorizontal: 12, paddingVertical: 6, borderRadius: radius.pill,
                  backgroundColor: on ? C.coralBg : C.white,
                  borderWidth: 1, borderColor: on ? C.coral : C.border,
                }}
              >
                <Text
                  style={{
                    fontSize: 11,
                    fontFamily: on ? font.bodyBold : font.bodySemi,
                    color: on ? C.coralDark : C.muted,
                  }}
                >
                  {tab.name}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      )}

      {isLoading ? (
        <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
          <ActivityIndicator color={C.coral} />
        </View>
      ) : photos.length === 0 ? (
        <Reveal>
          <View style={{ alignItems: "center", paddingTop: 60, paddingHorizontal: 32 }}>
            <View
              style={{
                width: 58, height: 58, borderRadius: 29, backgroundColor: C.coralBg,
                alignItems: "center", justifyContent: "center", marginBottom: 13,
              }}
            >
              <Icon name="camera" size={26} color={C.coral} />
            </View>
            <Text style={{ fontSize: 15, fontFamily: font.bodyBold, color: C.navy, marginBottom: 5 }}>
              No photos yet
            </Text>
            <Text
              style={{
                fontSize: 12, lineHeight: 18, fontFamily: font.bodyMedium,
                color: C.muted, textAlign: "center", marginBottom: 20,
              }}
            >
              Be the first to share a memory from this trip.
            </Text>
            <PressableScale
              onPress={handleUpload}
              disabled={uploading}
              style={{
                flexDirection: "row", alignItems: "center", gap: 7,
                backgroundColor: C.coral, borderRadius: radius.pill,
                paddingHorizontal: 20, paddingVertical: 11,
              }}
            >
              <Icon name="add" size={15} color={t.onAccent} weight="bold" />
              <Text style={{ fontSize: 12.5, fontFamily: font.bodyBold, color: t.onAccent }}>
                Upload a photo
              </Text>
            </PressableScale>
          </View>
        </Reveal>
      ) : (
        <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
          <View style={{ paddingHorizontal: space.lg, paddingTop: 4, flexDirection: "row", flexWrap: "wrap", gap: 7 }}>
            {filtered.map((ph, idx) => {
              const isYou = ph.uploaderId === myUserId;
              // The newest shot gets the full width — a contact sheet with a lead.
              const wide = idx === 0;
              const ownerName = firstName(ph.uploader?.name ?? ph.uploader?.username);
              return (
                <Reveal key={ph.id} delay={motion.stagger * Math.min(idx, 8) * 0.3} duration={300}>
                  <TouchableOpacity
                    activeOpacity={0.88}
                    onPress={() => setViewerIndex(idx)}
                    style={{
                      width: wide ? width - space.lg * 2 : (width - space.lg * 2 - 7) / 2,
                      height: wide ? 170 : 124,
                      backgroundColor: t.imagePlaceholder,
                      borderRadius: radius.lg, overflow: "hidden",
                      alignItems: "center", justifyContent: "center",
                    }}
                  >
                    {ph.url ? (
                      <CachedImage uri={ph.url} style={{ width: "100%", height: "100%", position: "absolute" }} />
                    ) : (
                      <Icon name="image" size={wide ? 34 : 26} color={t.faint} />
                    )}

                    {isYou && (
                      <TouchableOpacity
                        onPress={() => setDeleteTarget(ph.id)}
                        hitSlop={8}
                        style={{
                          position: "absolute", top: 7, right: 7,
                          width: 26, height: 26, borderRadius: 13,
                          backgroundColor: "rgba(10,18,14,0.55)",
                          alignItems: "center", justifyContent: "center",
                        }}
                      >
                        <Icon name="trash" size={12} color="#FFFFFF" weight="fill" />
                      </TouchableOpacity>
                    )}

                    <View
                      style={{
                        position: "absolute", bottom: 0, left: 0, right: 0,
                        backgroundColor: "rgba(10,18,14,0.5)", paddingHorizontal: 9, paddingVertical: 7,
                        flexDirection: "row", justifyContent: "space-between", alignItems: "center",
                      }}
                    >
                      <Text style={{ fontSize: 9.5, fontFamily: font.bodyBold, color: "rgba(255,255,255,0.9)" }}>
                        {isYou ? "You" : ownerName}
                      </Text>
                      <TouchableOpacity
                        onPress={() => handleLike(ph.id)}
                        hitSlop={8}
                        style={{ flexDirection: "row", alignItems: "center", gap: 4 }}
                      >
                        <Icon name="heart" size={11} color="#F27757" weight="fill" />
                        <Text
                          style={{
                            fontSize: 9.5, fontFamily: font.bodyBold,
                            color: "rgba(255,255,255,0.9)", fontVariant: ["tabular-nums"],
                          }}
                        >
                          {ph.likes ?? 0}
                        </Text>
                      </TouchableOpacity>
                    </View>
                  </TouchableOpacity>
                </Reveal>
              );
            })}
          </View>
          <View style={{ height: 24 }} />
        </ScrollView>
      )}

      {/* The group's roll, as a deck */}
      <PhotoStack
        visible={viewerIndex !== null}
        photos={stackPhotos}
        startIndex={viewerIndex ?? 0}
        onClose={() => setViewerIndex(null)}
        onIndexChange={setViewerIndex}
        actions={(_photo, i) => {
          const ph = filtered[i];
          if (!ph) return null;
          return (
            <View style={{ flexDirection: "row", gap: 8 }}>
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => handleLike(ph.id)}
                style={{
                  flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6,
                  paddingVertical: 11, borderRadius: radius.pill,
                  backgroundColor: "rgba(255,255,255,0.14)",
                }}
              >
                <Icon name="heart" size={14} color="#F27757" weight="fill" />
                <Text style={{ fontSize: 11.5, fontFamily: font.bodyBold, color: "#FFFFFF" }}>
                  Like · {ph.likes ?? 0}
                </Text>
              </TouchableOpacity>
              {ph.uploaderId === myUserId && (
                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={() => setDeleteTarget(ph.id)}
                  style={{
                    width: 46, alignItems: "center", justifyContent: "center",
                    borderRadius: radius.pill, backgroundColor: "rgba(242,112,90,0.22)",
                  }}
                >
                  <Icon name="trash" size={15} color="#F2705A" weight="fill" />
                </TouchableOpacity>
              )}
            </View>
          );
        }}
      />

      {/* Delete confirmation */}
      <Modal visible={!!deleteTarget} transparent animationType="fade" onRequestClose={() => setDeleteTarget(null)}>
        <View
          style={{
            flex: 1, backgroundColor: "rgba(10,18,14,0.55)",
            alignItems: "center", justifyContent: "center", padding: 30,
          }}
        >
          <View
            style={{
              backgroundColor: t.surface, borderRadius: radius.xxl, padding: 20, width: "100%",
              borderWidth: 1, borderColor: t.line,
            }}
          >
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 6 }}>
              <Icon name="warning" size={17} color={C.red} weight="fill" />
              <Text style={{ fontSize: 15, fontFamily: font.bodyBold, color: C.navy }}>Delete photo?</Text>
            </View>
            <Text style={{ fontSize: 12, lineHeight: 18, fontFamily: font.bodyMedium, color: C.muted, marginBottom: 18 }}>
              This photo will be permanently removed from the group. This cannot be undone.
            </Text>
            <View style={{ flexDirection: "row", gap: 9 }}>
              <TouchableOpacity
                onPress={() => setDeleteTarget(null)}
                activeOpacity={0.8}
                style={{
                  flex: 1, paddingVertical: 12, borderRadius: radius.md,
                  backgroundColor: C.cream2, borderWidth: 1, borderColor: C.border, alignItems: "center",
                }}
              >
                <Text style={{ fontSize: 12.5, fontFamily: font.bodyBold, color: C.muted }}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={confirmDelete}
                activeOpacity={0.85}
                style={{
                  flex: 1, paddingVertical: 12, borderRadius: radius.md,
                  backgroundColor: C.red, alignItems: "center",
                }}
              >
                <Text style={{ fontSize: 12.5, fontFamily: font.bodyBold, color: "#FFFFFF" }}>Delete</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
