// My Photos — the grid, and the deck viewer behind it.
//
// Tapping a photo no longer opens a bottom sheet with a thumbnail on it; it
// opens the whole roll as a stack of prints you leaf through (PhotoStack),
// with this screen's actions — tag, delete — attached to whichever print is
// on top. Upload queueing, tagging and collection creation are unchanged.

import CachedImage from "@/components/CachedImage";
import { Icon } from "@/components/ui/Icon";
import { PhotoStack, StackPhoto } from "@/components/ui/PhotoStack";
import { PressableScale } from "@/components/ui/PressableScale";
import { Sheet, SheetRow } from "@/components/ui/Sheet";
import { Reveal } from "@/components/ui/Reveal";
import { FieldHeader, HeaderAction } from "@/components/ui/FieldHeader";
import { uploadImageUri } from "@/lib/uploadImage";
import {
  useAddUserPhotoMutation,
  useCreatePhotoTripMutation,
  useDeleteUserPhotoMutation,
  useGetUserPhotosQuery,
  useUpdateUserPhotoMutation,
} from "@/store/apiSlice";
import { selectCurrentToken, selectCurrentUser } from "@/store/authSlice";
import { useAppSelector } from "@/store/hooks";
import { font, motion, radius, space, useTheme } from "@/theme";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as ImagePicker from "expo-image-picker";
import { useFocusEffect } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  Image,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFieldColors } from "./tokens";

const { width } = Dimensions.get("window");
const GAP = 3;
const COLS = 3;
const CELL = (width - 32 - GAP * (COLS - 1)) / COLS;

const FILTER_TABS = ["All", "Tagged", "Untagged"];

/** Cover marks for a collection — icons now, not emoji. */
const COLLECTION_MARKS = [
  "camera", "trek_guide", "water", "sun", "tree", "boat",
  "globe", "tent", "cityview", "flower", "snow", "eco",
] as const;

// A photo not yet uploaded — kept locally and retried until it lands on the server.
type PendingPhoto = { id: string; uri: string; tripId: string | null; destination: string | null };

// Unified grid item (server-persisted or pending upload).
type DisplayPhoto = {
  key: string;
  serverId?: string;
  pendingId?: string;
  url?: string;
  uri?: string;
  destination: string | null;
  tripId: string | null;
  uploading?: boolean;
};

export default function MyPhotosScreen() {
  const C = useFieldColors();
  const { t } = useTheme();
  const token = useAppSelector(selectCurrentToken);
  const user = useAppSelector(selectCurrentUser);
  const storageKey = `gst_pending_photos_${user?.id ?? "anon"}`;

  const { data: photosData, refetch } = useGetUserPhotosQuery();
  const [addPhoto] = useAddUserPhotoMutation();
  const [updatePhoto] = useUpdateUserPhotoMutation();
  const [deletePhotoApi] = useDeleteUserPhotoMutation();
  const [createPhotoTrip] = useCreatePhotoTripMutation();

  const serverPhotos: any[] = photosData?.data?.photos ?? [];
  const trips: any[] = photosData?.data?.trips ?? [];

  const [pending, setPending] = useState<PendingPhoto[]>([]);
  const [activeFilter, setActiveFilter] = useState(0);
  const [viewerIndex, setViewerIndex] = useState<number | null>(null);
  const [showAddMenu, setShowAddMenu] = useState(false);
  const [showTagPicker, setShowTagPicker] = useState(false);
  const [pendingPick, setPendingPick] = useState<string | null>(null); // uri awaiting tag before queueing

  // Create collection modal
  const [showCreateCollection, setShowCreateCollection] = useState(false);
  const [newCollectionName, setNewCollectionName] = useState("");
  // No icon preselected — the user picks the marker for their collection.
  const [newCollectionMark, setNewCollectionMark] = useState<string>("");
  const [creatingCollection, setCreatingCollection] = useState(false);

  const pendingRef = useRef<PendingPhoto[]>([]);
  const uploadingRef = useRef<Set<string>>(new Set());
  useEffect(() => { pendingRef.current = pending; }, [pending]);

  // Load queued uploads persisted from a previous session.
  useEffect(() => {
    AsyncStorage.getItem(storageKey).then((s) => {
      if (s) { try { setPending(JSON.parse(s)); } catch {} }
    });
  }, [storageKey]);
  // Persist the queue whenever it changes (survives app restarts).
  useEffect(() => { AsyncStorage.setItem(storageKey, JSON.stringify(pending)); }, [pending, storageKey]);

  // Upload each queued photo: file -> /upload -> POST /photos. On failure the
  // item stays queued and is retried (below) once the network returns.
  const processQueue = useCallback(async () => {
    if (!token) return;
    for (const item of pendingRef.current) {
      if (uploadingRef.current.has(item.id)) continue;
      uploadingRef.current.add(item.id);
      try {
        const url = await uploadImageUri(item.uri, token);
        await addPhoto({ url, destination: item.destination ?? undefined, tripId: item.tripId ?? undefined }).unwrap();
        setPending((prev) => prev.filter((p) => p.id !== item.id));
        refetch();
      } catch {
        uploadingRef.current.delete(item.id);
        break; // network/server down — stop this round, retry later
      }
      uploadingRef.current.delete(item.id);
    }
  }, [token, addPhoto, refetch]);

  // Trigger upload immediately when items are queued and there's a token.
  useEffect(() => { if (pending.length > 0 && token) processQueue(); }, [pending.length, token, processQueue]);
  // Retry the queue when the screen regains focus…
  useFocusEffect(useCallback(() => { if (pending.length > 0) processQueue(); }, [pending.length, processQueue]));
  // …and on a timer while anything is still pending (picks up returning network).
  useEffect(() => {
    if (pending.length === 0) return;
    const timer = setInterval(() => processQueue(), 12000);
    return () => clearInterval(timer);
  }, [pending.length, processQueue]);

  const display: DisplayPhoto[] = [
    ...pending.map((p) => ({
      key: p.id, pendingId: p.id, uri: p.uri,
      destination: p.destination, tripId: p.tripId, uploading: true,
    })),
    ...serverPhotos.map((p) => ({
      key: p.id, serverId: p.id, url: p.url,
      destination: p.destination ?? null, tripId: p.tripId ?? null,
    })),
  ];
  const filtered = display.filter((p) => {
    if (activeFilter === 1) return p.tripId !== null;
    if (activeFilter === 2) return p.tripId === null;
    return true;
  });

  const selectedPhoto = viewerIndex !== null ? filtered[viewerIndex] ?? null : null;

  const stackPhotos: StackPhoto[] = filtered.map((p) => ({
    key: p.key,
    url: p.url,
    uri: p.uri,
    caption: p.destination ?? "Untagged",
    note: p.uploading ? "Uploading when the network returns…" : p.destination ? null : "Tap Tag to file it under a trip",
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
    if (!result.canceled && result.assets.length > 0) {
      setPendingPick(result.assets[0].uri);
      setShowTagPicker(true);
    }
  };

  // Queue the just-picked photo (optionally tagged). It shows immediately and
  // uploads in the background as soon as the network is available.
  const queuePickedPhoto = (tripId: string | null) => {
    if (!pendingPick) return;
    const trip = trips.find((tr) => tr.id === tripId);
    const item: PendingPhoto = {
      id: `pend_${Date.now()}`,
      uri: pendingPick,
      tripId,
      destination: trip?.name ?? null,
    };
    setPending((prev) => [item, ...prev]);
    setPendingPick(null);
    setShowTagPicker(false);
  };

  const deletePhoto = (photo: DisplayPhoto) => {
    Alert.alert("Delete photo?", "This cannot be undone.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          if (photo.serverId) { try { await deletePhotoApi(photo.serverId).unwrap(); } catch {} }
          if (photo.pendingId) setPending((prev) => prev.filter((p) => p.id !== photo.pendingId));
          setViewerIndex(null);
        },
      },
    ]);
  };

  const tagDestination = async (photo: DisplayPhoto, tripId: string) => {
    const trip = trips.find((tr) => tr.id === tripId);
    const dest = trip?.name ?? null;
    if (photo.serverId) {
      try { await updatePhoto({ id: photo.serverId, body: { tripId, destination: dest ?? "" } }).unwrap(); } catch {}
    } else if (photo.pendingId) {
      setPending((prev) => prev.map((p) => (p.id === photo.pendingId ? { ...p, tripId, destination: dest } : p)));
    }
    setShowTagPicker(false);
  };

  const removeTag = async (photo: DisplayPhoto) => {
    if (photo.serverId) {
      try { await updatePhoto({ id: photo.serverId, body: { tripId: "", destination: "" } }).unwrap(); } catch {}
    } else if (photo.pendingId) {
      setPending((prev) => prev.map((p) => (p.id === photo.pendingId ? { ...p, tripId: null, destination: null } : p)));
    }
  };

  const handleCreateCollection = async () => {
    const name = newCollectionName.trim();
    if (!name) return;
    if (!newCollectionMark) {
      Alert.alert("Pick an icon", "Choose an icon for this collection.");
      return;
    }
    setCreatingCollection(true);
    try {
      await createPhotoTrip({ name, emoji: newCollectionMark }).unwrap();
      refetch();
      setShowCreateCollection(false);
      setNewCollectionName("");
      setNewCollectionMark("");
    } catch {
      Alert.alert("Couldn't create collection", "Please try again.");
    } finally {
      setCreatingCollection(false);
    }
  };

  const uploadingCount = pending.length;

  /** Actions attached to whichever print is on top of the deck. */
  const stackActions = (_photo: StackPhoto, i: number) => {
    const p = filtered[i];
    if (!p) return null;
    return (
      <View style={{ flexDirection: "row", gap: 8 }}>
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => (p.destination ? removeTag(p) : setShowTagPicker(true))}
          style={{
            flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6,
            paddingVertical: 11, borderRadius: radius.pill,
            backgroundColor: "rgba(255,255,255,0.14)",
          }}
        >
          <Icon name={p.destination ? "close" : "mappin"} size={14} color="#FFFFFF" weight="fill" />
          <Text style={{ fontSize: 11.5, fontFamily: font.bodyBold, color: "#FFFFFF" }}>
            {p.destination ? "Remove tag" : "Tag a trip"}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => deletePhoto(p)}
          style={{
            width: 46, alignItems: "center", justifyContent: "center",
            borderRadius: radius.pill, backgroundColor: "rgba(242,112,90,0.22)",
          }}
        >
          <Icon name="trash" size={15} color="#F2705A" weight="fill" />
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.cream }} edges={["top", "bottom"]}>
      <StatusBar style="auto" />

      <FieldHeader
        title="My Photos"
        sub={`${display.length} ${display.length === 1 ? "photo" : "photos"}${uploadingCount > 0 ? ` · ${uploadingCount} uploading…` : ""}`}
        right={
          <View style={{ flexDirection: "row", gap: 7 }}>
            <HeaderAction
              icon="add"
              label="Collection"
              onPress={() => { setNewCollectionName(""); setNewCollectionMark("camera"); setShowCreateCollection(true); }}
            />
            <HeaderAction icon="camera" tone="solid" onPress={() => setShowAddMenu(true)} />
          </View>
        }
      />

      {/* Filters with counts */}
      <View style={{ flexDirection: "row", paddingHorizontal: space.lg, paddingVertical: 10, gap: 7 }}>
        {FILTER_TABS.map((tab, i) => {
          const on = i === activeFilter;
          const count = display.filter((p) =>
            i === 1 ? p.tripId !== null : i === 2 ? p.tripId === null : true,
          ).length;
          return (
            <TouchableOpacity
              key={tab}
              activeOpacity={0.8}
              onPress={() => setActiveFilter(i)}
              style={{
                flexDirection: "row", alignItems: "center", gap: 5,
                paddingHorizontal: 12, paddingVertical: 6, borderRadius: radius.pill,
                backgroundColor: on ? C.coralBg : C.white,
                borderWidth: 1, borderColor: on ? C.coral : C.border,
              }}
            >
              <Text style={{ fontSize: 11, fontFamily: on ? font.bodyBold : font.bodySemi, color: on ? C.coralDark : C.muted }}>
                {tab}
              </Text>
              <Text
                style={{
                  fontSize: 9.5, fontFamily: font.bodyBold,
                  color: on ? C.coralDark : t.faint, fontVariant: ["tabular-nums"],
                }}
              >
                {count}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Grid */}
      <ScrollView showsVerticalScrollIndicator={false}>
        {filtered.length === 0 ? (
          <Reveal>
            <View style={{ alignItems: "center", paddingTop: 60, paddingHorizontal: 32 }}>
              <View
                style={{
                  width: 60, height: 60, borderRadius: 30, backgroundColor: C.coralBg,
                  alignItems: "center", justifyContent: "center", marginBottom: 14,
                }}
              >
                <Icon name="camera" size={28} color={C.coral} />
              </View>
              <Text style={{ fontSize: 15, fontFamily: font.bodyBold, color: C.navy, marginBottom: 5 }}>
                {activeFilter === 0 ? "No photos yet" : `Nothing ${FILTER_TABS[activeFilter].toLowerCase()}`}
              </Text>
              <Text
                style={{ fontSize: 12, lineHeight: 18, fontFamily: font.bodyMedium, color: C.muted, textAlign: "center", marginBottom: 20 }}
              >
                {activeFilter === 0
                  ? "Add a shot from a trip and it starts your roll."
                  : "Try another filter, or tag some photos to a trip."}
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
                <Text style={{ fontSize: 12.5, fontFamily: font.bodyBold, color: t.onAccent }}>Add a photo</Text>
              </PressableScale>
            </View>
          </Reveal>
        ) : (
          <View style={{ paddingHorizontal: space.lg, flexDirection: "row", flexWrap: "wrap", gap: GAP, paddingBottom: 32 }}>
            {filtered.map((photo, i) => (
              <Reveal key={photo.key} delay={motion.stagger * Math.min(i, 9) * 0.25} duration={280}>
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
                  ) : photo.uri ? (
                    <CachedImage uri={photo.uri} style={{ width: "100%", height: "100%" }} />
                  ) : (
                    <Icon name="image" size={22} color={t.faint} />
                  )}

                  {photo.uploading && (
                    <View
                      style={{
                        position: "absolute", top: 0, left: 0, right: 0, bottom: 0,
                        backgroundColor: "rgba(10,18,14,0.45)", alignItems: "center", justifyContent: "center",
                      }}
                    >
                      <ActivityIndicator color="#FFFFFF" size="small" />
                      <Text style={{ fontSize: 8, fontFamily: font.bodyBold, color: "#FFFFFF", marginTop: 3 }}>
                        Uploading…
                      </Text>
                    </View>
                  )}

                  {photo.destination && !photo.uploading && (
                    <View
                      style={{
                        position: "absolute", bottom: 4, left: 4, right: 4,
                        flexDirection: "row", alignItems: "center", gap: 3,
                        backgroundColor: "rgba(10,18,14,0.6)", borderRadius: 5,
                        paddingHorizontal: 5, paddingVertical: 2,
                      }}
                    >
                      <Icon name="mappin" size={8} color="#FFFFFF" weight="fill" />
                      <Text style={{ flex: 1, fontSize: 8, fontFamily: font.bodyMedium, color: "#FFFFFF" }} numberOfLines={1}>
                        {photo.destination}
                      </Text>
                    </View>
                  )}
                </TouchableOpacity>
              </Reveal>
            ))}
          </View>
        )}
      </ScrollView>

      {/* The roll, as a deck of prints */}
      <PhotoStack
        visible={viewerIndex !== null}
        photos={stackPhotos}
        startIndex={viewerIndex ?? 0}
        onClose={() => setViewerIndex(null)}
        onIndexChange={setViewerIndex}
        actions={stackActions}
      />

      {/* Add photo source picker */}
      <Sheet visible={showAddMenu} onClose={() => setShowAddMenu(false)} title="Add a photo">
        <SheetRow
          icon="camera" tone="accent" title="Take a photo" sub="Open the camera"
          onPress={() => pickImage(true)}
        />
        <SheetRow
          icon="image" tone="sky" title="Choose from gallery" sub="Pick from your device"
          onPress={() => pickImage(false)} last
        />
      </Sheet>

      {/* Tag to trip picker */}
      <Sheet
        visible={showTagPicker}
        onClose={() => { setShowTagPicker(false); if (pendingPick) queuePickedPhoto(null); }}
        title="Tag a destination"
        sub="Photos tagged to the same trip form a collection"
      >
        <SheetRow
          icon="add" tone="accent" title="Create new collection" sub="Start a fresh trip"
          onPress={() => { setShowTagPicker(false); setNewCollectionName(""); setNewCollectionMark("camera"); setShowCreateCollection(true); }}
        />
        {trips.length === 0 && (
          <Text style={{ fontSize: 11.5, fontFamily: font.bodyMedium, color: C.muted, paddingVertical: 10 }}>
            No collections yet — create one above.
          </Text>
        )}
        {trips.map((trip, i) => (
          <SheetRow
            key={trip.id}
            icon="image"
            tone="quiet"
            title={trip.name}
            onPress={() => {
              if (pendingPick) queuePickedPhoto(trip.id);
              else if (selectedPhoto) tagDestination(selectedPhoto, trip.id);
            }}
            last={i === trips.length - 1 && !pendingPick}
          />
        ))}
        {pendingPick && (
          <TouchableOpacity onPress={() => queuePickedPhoto(null)} style={{ paddingVertical: 14, alignItems: "center" }}>
            <Text style={{ fontSize: 12, fontFamily: font.bodySemi, color: C.muted }}>
              Skip — add without tagging
            </Text>
          </TouchableOpacity>
        )}
      </Sheet>

      {/* Create collection */}
      <Sheet
        visible={showCreateCollection}
        onClose={() => setShowCreateCollection(false)}
        title="New collection"
        sub="Give the trip a name and a mark"
      >
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={{ marginBottom: 16 }}
          contentContainerStyle={{ gap: 8, paddingVertical: 2 }}
        >
          {COLLECTION_MARKS.map((mark) => {
            const on = mark === newCollectionMark;
            return (
              <TouchableOpacity
                key={mark}
                activeOpacity={0.8}
                onPress={() => setNewCollectionMark(mark)}
                style={{
                  width: 44, height: 44, borderRadius: radius.md,
                  alignItems: "center", justifyContent: "center",
                  backgroundColor: on ? C.coralBg : C.cream2,
                  borderWidth: on ? 2 : 1, borderColor: on ? C.coral : C.border,
                }}
              >
                <Icon name={mark} size={20} color={on ? C.coral : C.muted} weight={on ? "fill" : "duotone"} />
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        <TextInput
          value={newCollectionName}
          onChangeText={setNewCollectionName}
          placeholder="e.g. Manali 2025, Goa Trip…"
          placeholderTextColor={t.faint}
          autoFocus
          style={{
            backgroundColor: C.cream, borderRadius: radius.md,
            paddingHorizontal: 14, paddingVertical: 12,
            fontSize: 14, fontFamily: font.bodyBold, color: C.navy,
            borderWidth: 1.5, borderColor: C.border, marginBottom: 16,
          }}
        />
        <PressableScale
          onPress={handleCreateCollection}
          disabled={creatingCollection || newCollectionName.trim().length === 0 || !newCollectionMark}
          style={{
            backgroundColor: C.coral, borderRadius: radius.lg, paddingVertical: 14, alignItems: "center",
            opacity: creatingCollection || newCollectionName.trim().length === 0 || !newCollectionMark ? 0.5 : 1,
          }}
        >
          <Text style={{ fontSize: 13, fontFamily: font.bodyBold, color: t.onAccent }}>
            {creatingCollection ? "Creating…" : "Create collection"}
          </Text>
        </PressableScale>
      </Sheet>
    </SafeAreaView>
  );
}
