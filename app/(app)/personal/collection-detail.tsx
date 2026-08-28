// A single trip collection: cover, grid, and the same deck viewer the roll
// uses — so a print behaves identically wherever you tap it.
//
// Upload, remove-from-collection and navigation are unchanged.

import CachedImage from "@/components/CachedImage";
import { ContourBackdrop } from "@/components/ui/ContourBackdrop";
import { Icon } from "@/components/ui/Icon";
import { PhotoStack, StackPhoto } from "@/components/ui/PhotoStack";
import { PressableScale } from "@/components/ui/PressableScale";
import { Reveal } from "@/components/ui/Reveal";
import { Sheet, SheetRow } from "@/components/ui/Sheet";
import { uploadImageUri } from "@/lib/uploadImage";
import {
  useAddUserPhotoMutation,
  useGetUserPhotosQuery,
  useUpdateUserPhotoMutation,
} from "@/store/apiSlice";
import { selectCurrentToken } from "@/store/authSlice";
import { useAppSelector } from "@/store/hooks";
import { font, motion, radius, space, useTheme } from "@/theme";
import * as ImagePicker from "expo-image-picker";
import { router, useLocalSearchParams } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFieldColors } from "./tokens";

const { width } = Dimensions.get("window");
const GAP = 3;
const CELL = (width - 32 - GAP * 2) / 3;
const COVER_H = 168;

function fmtDay(iso?: string) {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString("en-IN", { month: "short", day: "numeric" });
}

export default function CollectionDetailScreen() {
  const C = useFieldColors();
  const { t } = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const token = useAppSelector(selectCurrentToken);

  const { data: photosData, refetch } = useGetUserPhotosQuery();
  const [addPhoto] = useAddUserPhotoMutation();
  const [updatePhoto] = useUpdateUserPhotoMutation();

  const trips: any[] = photosData?.data?.trips ?? [];
  const serverPhotos: any[] = photosData?.data?.photos ?? [];
  const trip = trips.find((tr) => tr.id === id);
  const photos = serverPhotos.filter((p) => p.tripId === id);

  const name = trip?.name ?? "Collection";
  const cover = photos.find((p) => p.url)?.url ?? null;

  const [viewerIndex, setViewerIndex] = useState<number | null>(null);
  const [showAddMenu, setShowAddMenu] = useState(false);
  const [uploading, setUploading] = useState(false);

  const stackPhotos: StackPhoto[] = photos.map((p) => ({
    key: p.id,
    url: p.url,
    caption: name,
    note: fmtDay(p.createdAt),
  }));

  const pickImage = async (useCamera: boolean) => {
    setShowAddMenu(false);
    const { status } = await (useCamera
      ? ImagePicker.requestCameraPermissionsAsync()
      : ImagePicker.requestMediaLibraryPermissionsAsync());
    if (status !== "granted") {
      Alert.alert("Permission needed", "Please allow access to continue.");
      return;
    }
    const result = await (useCamera
      ? ImagePicker.launchCameraAsync({ quality: 0.9, allowsEditing: true, aspect: [1, 1] })
      : ImagePicker.launchImageLibraryAsync({ quality: 0.9, allowsEditing: true, aspect: [1, 1] }));
    if (result.canceled || result.assets.length === 0) return;

    setUploading(true);
    try {
      const url = await uploadImageUri(result.assets[0].uri, token ?? "");
      await addPhoto({ url, tripId: id, destination: name }).unwrap();
      refetch();
    } catch {
      Alert.alert(
        "Upload failed",
        "Couldn't upload right now — add it from My Photos to retry when you're back online.",
      );
    } finally {
      setUploading(false);
    }
  };

  const removeFromCollection = (photoId: string) => {
    Alert.alert("Remove from collection?", "The photo stays in My Photos but leaves this trip.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Remove",
        style: "destructive",
        onPress: async () => {
          try { await updatePhoto({ id: photoId, body: { tripId: "", destination: "" } }).unwrap(); } catch {}
          setViewerIndex(null);
          refetch();
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.cream }} edges={["bottom"]}>
      <StatusBar style="light" />

      {/* Cover — the collection's own first photo, or the contour ground */}
      <View style={{ height: COVER_H, backgroundColor: t.imagePlaceholder }}>
        {cover ? (
          <CachedImage
            uri={cover}
            style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, width: "100%", height: "100%" }}
          />
        ) : (
          <ContourBackdrop width={width} height={COVER_H} />
        )}
        <View
          style={{
            position: "absolute", left: 0, right: 0, bottom: 0, height: 110,
            backgroundColor: "rgba(10,18,14,0.5)",
          }}
        />

        <View
          style={{
            position: "absolute", top: 46, left: space.lg, right: space.lg,
            flexDirection: "row", alignItems: "center", justifyContent: "space-between",
          }}
        >
          <TouchableOpacity
            onPress={() => router.back()}
            activeOpacity={0.8}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            style={{
              width: 34, height: 34, borderRadius: 17,
              backgroundColor: "rgba(10,18,14,0.45)",
              alignItems: "center", justifyContent: "center",
            }}
          >
            <Icon name="back" size={16} color="#FFFFFF" weight="bold" />
          </TouchableOpacity>
          <PressableScale
            onPress={() => setShowAddMenu(true)}
            style={{
              flexDirection: "row", alignItems: "center", gap: 6,
              backgroundColor: "rgba(10,18,14,0.45)", borderRadius: radius.pill,
              paddingHorizontal: 13, paddingVertical: 8,
            }}
          >
            {uploading ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <Icon name="add" size={14} color="#FFFFFF" weight="bold" />
            )}
            <Text style={{ fontSize: 11.5, fontFamily: font.bodyBold, color: "#FFFFFF" }}>
              {uploading ? "Uploading…" : "Add"}
            </Text>
          </PressableScale>
        </View>

        <View style={{ position: "absolute", left: space.lg, right: space.lg, bottom: 14 }}>
          <Text style={{ fontSize: 21, fontFamily: font.bodyBold, color: "#FFFFFF", letterSpacing: -0.5 }}>
            {name}
          </Text>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 5, marginTop: 3 }}>
            <Icon name="camera" size={11} color="rgba(255,255,255,0.82)" weight="fill" />
            <Text
              style={{
                fontSize: 9.5, fontFamily: font.bodyBold, letterSpacing: 1.3,
                textTransform: "uppercase", color: "rgba(255,255,255,0.82)",
              }}
            >
              {photos.length} {photos.length === 1 ? "print" : "prints"}
            </Text>
          </View>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {photos.length === 0 ? (
          <Reveal>
            <View style={{ alignItems: "center", paddingTop: 56, paddingHorizontal: 32 }}>
              <View
                style={{
                  width: 58, height: 58, borderRadius: 29, backgroundColor: C.coralBg,
                  alignItems: "center", justifyContent: "center", marginBottom: 13,
                }}
              >
                <Icon name="camera" size={26} color={C.coral} />
              </View>
              <Text style={{ fontSize: 15, fontFamily: font.bodyBold, color: C.navy, marginBottom: 5 }}>
                Nothing filed here yet
              </Text>
              <Text
                style={{
                  fontSize: 12, lineHeight: 18, fontFamily: font.bodyMedium,
                  color: C.muted, textAlign: "center", marginBottom: 20,
                }}
              >
                Add a shot and it joins {name}.
              </Text>
              <PressableScale
                onPress={() => setShowAddMenu(true)}
                style={{
                  flexDirection: "row", alignItems: "center", gap: 7,
                  backgroundColor: C.coral, borderRadius: radius.pill,
                  paddingHorizontal: 20, paddingVertical: 11,
                }}
              >
                <Icon name="add" size={15} color={t.onAccent} weight="bold" />
                <Text style={{ fontSize: 12.5, fontFamily: font.bodyBold, color: t.onAccent }}>
                  Add a photo
                </Text>
              </PressableScale>
            </View>
          </Reveal>
        ) : (
          <View
            style={{
              paddingHorizontal: space.lg, paddingTop: 12, paddingBottom: 32,
              flexDirection: "row", flexWrap: "wrap", gap: GAP,
            }}
          >
            {photos.map((photo, i) => (
              <Reveal key={photo.id} delay={motion.stagger * Math.min(i, 9) * 0.25} duration={280}>
                <TouchableOpacity
                  onPress={() => setViewerIndex(i)}
                  activeOpacity={0.85}
                  style={{
                    width: CELL, height: CELL, borderRadius: radius.sm,
                    backgroundColor: t.imagePlaceholder, overflow: "hidden",
                    alignItems: "center", justifyContent: "center",
                  }}
                >
                  {photo.url ? (
                    <CachedImage uri={photo.url} style={{ width: "100%", height: "100%" }} />
                  ) : (
                    <Icon name="image" size={22} color={t.faint} />
                  )}
                  {photo.createdAt ? (
                    <View
                      style={{
                        position: "absolute", bottom: 4, right: 4,
                        backgroundColor: "rgba(10,18,14,0.55)", borderRadius: 4,
                        paddingHorizontal: 5, paddingVertical: 2,
                      }}
                    >
                      <Text style={{ fontSize: 8, fontFamily: font.bodyBold, color: "#FFFFFF" }}>
                        {fmtDay(photo.createdAt)}
                      </Text>
                    </View>
                  ) : null}
                </TouchableOpacity>
              </Reveal>
            ))}
          </View>
        )}
      </ScrollView>

      <PhotoStack
        visible={viewerIndex !== null}
        photos={stackPhotos}
        startIndex={viewerIndex ?? 0}
        onClose={() => setViewerIndex(null)}
        onIndexChange={setViewerIndex}
        actions={(_photo, i) => {
          const p = photos[i];
          if (!p) return null;
          return (
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => removeFromCollection(p.id)}
              style={{
                flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 7,
                paddingVertical: 11, borderRadius: radius.pill,
                backgroundColor: "rgba(242,112,90,0.22)",
              }}
            >
              <Icon name="trash" size={14} color="#F2705A" weight="fill" />
              <Text style={{ fontSize: 11.5, fontFamily: font.bodyBold, color: "#F2705A" }}>
                Remove from collection
              </Text>
            </TouchableOpacity>
          );
        }}
      />

      <Sheet visible={showAddMenu} onClose={() => setShowAddMenu(false)} title={`Add to ${name}`}>
        <SheetRow
          icon="camera" tone="accent" title="Take a photo" sub="Open the camera"
          onPress={() => pickImage(true)}
        />
        <SheetRow
          icon="image" tone="sky" title="Choose from gallery" sub="Pick from your device"
          onPress={() => pickImage(false)} last
        />
      </Sheet>
    </SafeAreaView>
  );
}
