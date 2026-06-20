import * as ImagePicker from "expo-image-picker";
import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useState } from "react";
import {
  Alert,
  Dimensions,
  Image,
  Modal,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { P } from "./tokens";

const { width } = Dimensions.get("window");
const GAP = 2;
const COLS = 3;
const CELL = (width - 32 - GAP * (COLS - 1)) / COLS;

type Photo = {
  id: string;
  emoji: string;
  bg: string;
  uri?: string;
  destination: string | null;
  tripId: string | null;
};

const INITIAL_PHOTOS: Photo[] = [
  { id: "p1", emoji: "🏔️", bg: "#1a3a5c", destination: "Manali 2025", tripId: "c1" },
  { id: "p2", emoji: "🌿", bg: "#1a6b3c", destination: "Triund Trek", tripId: "c3" },
  { id: "p3", emoji: "🌅", bg: "#D45040", destination: "Goa May", tripId: "c2" },
  { id: "p4", emoji: "🏜️", bg: "#E8A04A", destination: null, tripId: null },
  { id: "p5", emoji: "🕌", bg: "#EEEDFE", destination: null, tripId: null },
  { id: "p6", emoji: "🌊", bg: "#E0F4F4", destination: "Goa May", tripId: "c2" },
  { id: "p7", emoji: "⛺", bg: "#2d4a1e", destination: "Triund Trek", tripId: "c3" },
  { id: "p8", emoji: "🌸", bg: "#f4d6e2", destination: null, tripId: null },
  { id: "p9", emoji: "🦋", bg: "#EEEDFE", destination: "Manali 2025", tripId: "c1" },
];

const PHOTO_EMOJIS = ["📸", "🌄", "🏞️", "🌃", "🎑", "🏙️", "🌉", "🗻", "🏕️", "🌺", "🎭", "🍜"];
const BG_COLORS = ["#1a3a5c", "#1a6b3c", "#D45040", "#E8A04A", "#7C6FFF", "#0D7377", "#C0392B", "#2d4a1e", "#4a2d5c"];

const TRIPS = [
  { id: "c1", name: "Manali 2025", emoji: "🏔️", bg: "#1a3a5c" },
  { id: "c2", name: "Goa May", emoji: "🌅", bg: "#D45040" },
  { id: "c3", name: "Triund Trek", emoji: "🌿", bg: "#1a6b3c" },
];

const FILTER_TABS = ["All", "Tagged", "Untagged"];

export default function MyPhotosScreen() {
  const [photos, setPhotos] = useState<Photo[]>(INITIAL_PHOTOS);
  const [activeFilter, setActiveFilter] = useState(0);
  const [selectedPhoto, setSelectedPhoto] = useState<Photo | null>(null);
  const [showAddMenu, setShowAddMenu] = useState(false);
  const [showTagPicker, setShowTagPicker] = useState(false);
  const [pendingPhoto, setPendingPhoto] = useState<Photo | null>(null);

  const filtered = photos.filter((p) => {
    if (activeFilter === 1) return p.tripId !== null;
    if (activeFilter === 2) return p.tripId === null;
    return true;
  });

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
      ? ImagePicker.launchCameraAsync({ quality: 0.8, allowsEditing: true, aspect: [1, 1] })
      : ImagePicker.launchImageLibraryAsync({ quality: 0.8, allowsEditing: true, aspect: [1, 1] }));

    if (!result.canceled && result.assets.length > 0) {
      const uri = result.assets[0].uri;
      const idx = photos.length % PHOTO_EMOJIS.length;
      const newPhoto: Photo = {
        id: `p${Date.now()}`,
        emoji: PHOTO_EMOJIS[idx],
        bg: BG_COLORS[idx % BG_COLORS.length],
        uri,
        destination: null,
        tripId: null,
      };
      setPendingPhoto(newPhoto);
      setShowTagPicker(true);
    }
  };

  const confirmAddPhoto = (tripId: string | null) => {
    if (!pendingPhoto) return;
    const trip = TRIPS.find((t) => t.id === tripId);
    const newPhoto: Photo = {
      ...pendingPhoto,
      destination: trip?.name ?? null,
      tripId,
    };
    setPhotos((prev) => [newPhoto, ...prev]);
    setPendingPhoto(null);
    setShowTagPicker(false);
  };

  const deletePhoto = (id: string) => {
    Alert.alert("Delete photo?", "This cannot be undone.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => {
          setPhotos((prev) => prev.filter((p) => p.id !== id));
          setSelectedPhoto(null);
        },
      },
    ]);
  };

  const tagDestination = (photoId: string, tripId: string) => {
    const trip = TRIPS.find((t) => t.id === tripId);
    const updated = { destination: trip?.name ?? null, tripId };
    setPhotos((prev) =>
      prev.map((p) => (p.id === photoId ? { ...p, ...updated } : p))
    );
    setSelectedPhoto((prev) => (prev ? { ...prev, ...updated } : null));
    setShowTagPicker(false);
  };

  const removeTag = (photoId: string) => {
    setPhotos((prev) =>
      prev.map((p) => (p.id === photoId ? { ...p, destination: null, tripId: null } : p))
    );
    setSelectedPhoto((prev) => (prev ? { ...prev, destination: null, tripId: null } : null));
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#fff" }} edges={["top", "bottom"]}>
      <StatusBar style="dark" />

      {/* Header */}
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          paddingHorizontal: 16,
          paddingVertical: 12,
          borderBottomWidth: 1,
          borderBottomColor: P.border,
        }}
      >
        <TouchableOpacity
          onPress={() => router.back()}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Text style={{ fontSize: 20, color: P.navy }}>←</Text>
        </TouchableOpacity>
        <View style={{ flex: 1, marginLeft: 12 }}>
          <Text style={{ fontSize: 15, fontWeight: "700", color: P.navy }}>
            My Photos
          </Text>
          <Text style={{ fontSize: 10, color: P.muted }}>{photos.length} photos</Text>
        </View>
        <TouchableOpacity
          onPress={() => setShowAddMenu(true)}
          style={{
            width: 32,
            height: 32,
            borderRadius: 16,
            backgroundColor: P.coral,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Text style={{ fontSize: 20, color: "#fff", lineHeight: 28 }}>+</Text>
        </TouchableOpacity>
      </View>

      {/* Filter tabs */}
      <View
        style={{ flexDirection: "row", paddingHorizontal: 16, paddingVertical: 10, gap: 8 }}
      >
        {FILTER_TABS.map((tab, i) => (
          <TouchableOpacity
            key={tab}
            onPress={() => setActiveFilter(i)}
            style={{
              paddingHorizontal: 14,
              paddingVertical: 5,
              borderRadius: 20,
              backgroundColor: i === activeFilter ? P.coral : "#fff",
              borderWidth: 1,
              borderColor: i === activeFilter ? P.coral : P.border,
            }}
          >
            <Text
              style={{
                fontSize: 11,
                fontWeight: i === activeFilter ? "600" : "400",
                color: i === activeFilter ? "#fff" : P.muted,
              }}
            >
              {tab}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Photo grid */}
      <ScrollView showsVerticalScrollIndicator={false}>
        {filtered.length === 0 ? (
          <View
            style={{
              alignItems: "center",
              justifyContent: "center",
              paddingTop: 80,
              paddingHorizontal: 32,
            }}
          >
            <Text style={{ fontSize: 40, marginBottom: 12 }}>📸</Text>
            <Text
              style={{
                fontSize: 14,
                fontWeight: "600",
                color: P.navy,
                marginBottom: 6,
                textAlign: "center",
              }}
            >
              No photos here yet
            </Text>
            <Text
              style={{ fontSize: 12, color: P.muted, textAlign: "center", marginBottom: 20 }}
            >
              Tap + to add your first travel photo.
            </Text>
            <TouchableOpacity
              onPress={() => setShowAddMenu(true)}
              style={{
                backgroundColor: P.coral,
                borderRadius: 10,
                paddingHorizontal: 24,
                paddingVertical: 10,
              }}
            >
              <Text style={{ fontSize: 12, fontWeight: "700", color: "#fff" }}>
                + Add Photo
              </Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View
            style={{
              paddingHorizontal: 16,
              flexDirection: "row",
              flexWrap: "wrap",
              gap: GAP,
              paddingBottom: 32,
            }}
          >
            {filtered.map((photo) => (
              <TouchableOpacity
                key={photo.id}
                onPress={() => setSelectedPhoto(photo)}
                activeOpacity={0.85}
                style={{
                  width: CELL,
                  height: CELL,
                  borderRadius: 8,
                  backgroundColor: photo.bg,
                  overflow: "hidden",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {photo.uri ? (
                  <Image
                    source={{ uri: photo.uri }}
                    style={{ width: "100%", height: "100%" }}
                    resizeMode="cover"
                  />
                ) : (
                  <Text style={{ fontSize: 24 }}>{photo.emoji}</Text>
                )}
                {photo.destination && (
                  <View
                    style={{
                      position: "absolute",
                      bottom: 4,
                      left: 4,
                      right: 4,
                      backgroundColor: "rgba(0,0,0,0.55)",
                      borderRadius: 4,
                      paddingHorizontal: 4,
                      paddingVertical: 2,
                    }}
                  >
                    <Text
                      style={{ fontSize: 8, color: "#fff", fontWeight: "500" }}
                      numberOfLines={1}
                    >
                      📍 {photo.destination}
                    </Text>
                  </View>
                )}
              </TouchableOpacity>
            ))}
          </View>
        )}
      </ScrollView>

      {/* Photo detail bottom sheet */}
      <Modal
        visible={!!selectedPhoto}
        transparent
        animationType="slide"
        onRequestClose={() => setSelectedPhoto(null)}
      >
        <View
          style={{
            flex: 1,
            backgroundColor: "rgba(0,0,0,0.6)",
            justifyContent: "flex-end",
          }}
        >
          <TouchableOpacity
            style={{ flex: 1 }}
            activeOpacity={1}
            onPress={() => setSelectedPhoto(null)}
          />
          <View
            style={{
              backgroundColor: "#fff",
              borderTopLeftRadius: 20,
              borderTopRightRadius: 20,
              paddingBottom: 32,
            }}
          >
            <View
              style={{
                height: 220,
                backgroundColor: selectedPhoto?.bg,
                alignItems: "center",
                justifyContent: "center",
                borderTopLeftRadius: 20,
                borderTopRightRadius: 20,
                overflow: "hidden",
              }}
            >
              {selectedPhoto?.uri ? (
                <Image
                  source={{ uri: selectedPhoto.uri }}
                  style={{ width: "100%", height: "100%" }}
                  resizeMode="cover"
                />
              ) : (
                <Text style={{ fontSize: 72 }}>{selectedPhoto?.emoji}</Text>
              )}
            </View>
            <View style={{ paddingHorizontal: 20, paddingTop: 16 }}>
              {selectedPhoto?.destination ? (
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 8,
                    marginBottom: 16,
                    paddingVertical: 10,
                    paddingHorizontal: 14,
                    borderRadius: 10,
                    backgroundColor: P.coralBg,
                  }}
                >
                  <Text style={{ fontSize: 14 }}>📍</Text>
                  <Text
                    style={{
                      fontSize: 13,
                      fontWeight: "600",
                      color: P.navy,
                      flex: 1,
                    }}
                  >
                    {selectedPhoto.destination}
                  </Text>
                  <TouchableOpacity onPress={() => removeTag(selectedPhoto.id)}>
                    <Text style={{ fontSize: 11, color: P.coral }}>Remove</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <TouchableOpacity
                  onPress={() => setShowTagPicker(true)}
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 8,
                    marginBottom: 16,
                    paddingVertical: 12,
                    paddingHorizontal: 14,
                    borderRadius: 10,
                    borderWidth: 1.5,
                    borderColor: P.border,
                    borderStyle: "dashed",
                  }}
                >
                  <Text style={{ fontSize: 14 }}>📍</Text>
                  <Text style={{ fontSize: 12, color: P.muted }}>
                    Add destination · tag to a trip
                  </Text>
                </TouchableOpacity>
              )}
              <TouchableOpacity
                onPress={() => selectedPhoto && deletePhoto(selectedPhoto.id)}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 8,
                  paddingVertical: 12,
                  borderRadius: 10,
                  backgroundColor: P.redBg,
                  marginBottom: 8,
                }}
              >
                <Text style={{ fontSize: 13 }}>🗑️</Text>
                <Text style={{ fontSize: 13, fontWeight: "600", color: P.red }}>
                  Delete photo
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => setSelectedPhoto(null)}
                style={{ alignItems: "center", paddingVertical: 10 }}
              >
                <Text style={{ fontSize: 13, color: P.muted }}>Close</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Add photo source picker */}
      <Modal
        visible={showAddMenu}
        transparent
        animationType="slide"
        onRequestClose={() => setShowAddMenu(false)}
      >
        <TouchableOpacity
          style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.4)" }}
          activeOpacity={1}
          onPress={() => setShowAddMenu(false)}
        />
        <View
          style={{
            backgroundColor: "#fff",
            borderTopLeftRadius: 20,
            borderTopRightRadius: 20,
            paddingHorizontal: 20,
            paddingTop: 20,
            paddingBottom: 40,
          }}
        >
          <Text style={{ fontSize: 14, fontWeight: "700", color: P.navy, marginBottom: 16 }}>
            Add Photo
          </Text>
          <TouchableOpacity
            onPress={() => pickImage(true)}
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 14,
              paddingVertical: 14,
              borderBottomWidth: 1,
              borderBottomColor: P.border,
            }}
          >
            <View
              style={{
                width: 40,
                height: 40,
                borderRadius: 20,
                backgroundColor: P.coralBg,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Text style={{ fontSize: 18 }}>📷</Text>
            </View>
            <View>
              <Text style={{ fontSize: 13, fontWeight: "600", color: P.navy }}>
                Take a photo
              </Text>
              <Text style={{ fontSize: 11, color: P.muted }}>Open camera</Text>
            </View>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => pickImage(false)}
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 14,
              paddingVertical: 14,
            }}
          >
            <View
              style={{
                width: 40,
                height: 40,
                borderRadius: 20,
                backgroundColor: P.lilacBg,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Text style={{ fontSize: 18 }}>🖼️</Text>
            </View>
            <View>
              <Text style={{ fontSize: 13, fontWeight: "600", color: P.navy }}>
                Choose from gallery
              </Text>
              <Text style={{ fontSize: 11, color: P.muted }}>Select from your device</Text>
            </View>
          </TouchableOpacity>
        </View>
      </Modal>

      {/* Tag to trip picker */}
      <Modal
        visible={showTagPicker}
        transparent
        animationType="slide"
        onRequestClose={() => {
          setShowTagPicker(false);
          if (pendingPhoto) {
            confirmAddPhoto(null);
          }
        }}
      >
        <TouchableOpacity
          style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.4)" }}
          activeOpacity={1}
          onPress={() => {
            setShowTagPicker(false);
            if (pendingPhoto) confirmAddPhoto(null);
          }}
        />
        <View
          style={{
            backgroundColor: "#fff",
            borderTopLeftRadius: 20,
            borderTopRightRadius: 20,
            paddingHorizontal: 20,
            paddingTop: 20,
            paddingBottom: 40,
          }}
        >
          <Text style={{ fontSize: 14, fontWeight: "700", color: P.navy, marginBottom: 4 }}>
            Tag a destination
          </Text>
          <Text style={{ fontSize: 11, color: P.muted, marginBottom: 16 }}>
            Photos tagged to the same trip form a collection
          </Text>
          {TRIPS.map((trip) => (
            <TouchableOpacity
              key={trip.id}
              onPress={() => {
                if (pendingPhoto) {
                  confirmAddPhoto(trip.id);
                } else if (selectedPhoto) {
                  tagDestination(selectedPhoto.id, trip.id);
                }
              }}
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 12,
                paddingVertical: 12,
                borderBottomWidth: 1,
                borderBottomColor: P.border,
              }}
            >
              <View
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 10,
                  backgroundColor: trip.bg,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Text style={{ fontSize: 20 }}>{trip.emoji}</Text>
              </View>
              <Text style={{ fontSize: 13, fontWeight: "500", color: P.navy }}>
                {trip.name}
              </Text>
            </TouchableOpacity>
          ))}
          {pendingPhoto && (
            <TouchableOpacity
              onPress={() => confirmAddPhoto(null)}
              style={{ paddingVertical: 14, alignItems: "center" }}
            >
              <Text style={{ fontSize: 12, color: P.muted }}>
                Skip — add without tagging
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </Modal>
    </SafeAreaView>
  );
}
