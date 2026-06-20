import * as ImagePicker from "expo-image-picker";
import { router, useLocalSearchParams } from "expo-router";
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
const CELL = (width - 32 - GAP * 2) / 3;

type Photo = {
  id: string;
  emoji: string;
  bg: string;
  uri?: string;
  date: string;
};

const COLLECTION_DATA: Record<
  string,
  {
    name: string;
    emoji: string;
    bg: string;
    dates: string;
    photos: Photo[];
  }
> = {
  c1: {
    name: "Manali 2025",
    emoji: "🏔️",
    bg: "#1a3a5c",
    dates: "Jun 14–20, 2025",
    photos: [
      { id: "cp1", emoji: "🏔️", bg: "#1a3a5c", date: "Jun 14" },
      { id: "cp2", emoji: "🌨️", bg: "#4a6fa5", date: "Jun 15" },
      { id: "cp3", emoji: "🦋", bg: "#6b8cba", date: "Jun 15" },
      { id: "cp4", emoji: "⛷️", bg: "#2c4d7a", date: "Jun 16" },
      { id: "cp5", emoji: "🌲", bg: "#2d4a1e", date: "Jun 17" },
      { id: "cp6", emoji: "🌅", bg: "#d45040", date: "Jun 20" },
    ],
  },
  c2: {
    name: "Goa May",
    emoji: "🌅",
    bg: "#D45040",
    dates: "May 10–14, 2025",
    photos: [
      { id: "cp7", emoji: "🏖️", bg: "#c0392b", date: "May 10" },
      { id: "cp8", emoji: "🌊", bg: "#0D7377", date: "May 11" },
      { id: "cp9", emoji: "🐚", bg: "#E0F4F4", date: "May 12" },
      { id: "cp10", emoji: "🍹", bg: "#e8a04a", date: "May 13" },
    ],
  },
  c3: {
    name: "Triund Trek",
    emoji: "🌿",
    bg: "#1a6b3c",
    dates: "Sep 2024",
    photos: [
      { id: "cp11", emoji: "🌿", bg: "#1a6b3c", date: "Sep 8" },
      { id: "cp12", emoji: "⛺", bg: "#2d4a1e", date: "Sep 9" },
      { id: "cp13", emoji: "🦅", bg: "#4a7c5a", date: "Sep 9" },
    ],
  },
};

const PHOTO_EMOJIS = ["📸", "🌄", "🏞️", "🌃", "🎑", "🏙️", "🌉", "🗻", "🏕️", "🌺"];
const BG_COLORS = ["#1a3a5c", "#1a6b3c", "#D45040", "#E8A04A", "#7C6FFF", "#0D7377"];

export default function CollectionDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const collectionId = id ?? "c1";
  const base = COLLECTION_DATA[collectionId] ?? COLLECTION_DATA["c1"];

  const [photos, setPhotos] = useState<Photo[]>(base.photos);
  const [selectedPhoto, setSelectedPhoto] = useState<Photo | null>(null);
  const [showAddMenu, setShowAddMenu] = useState(false);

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
        id: `cp${Date.now()}`,
        emoji: PHOTO_EMOJIS[idx],
        bg: BG_COLORS[idx % BG_COLORS.length],
        uri,
        date: "Just now",
      };
      setPhotos((prev) => [newPhoto, ...prev]);
    }
  };

  const deletePhoto = (photoId: string) => {
    Alert.alert("Remove from collection?", "This photo will be removed from this collection.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Remove",
        style: "destructive",
        onPress: () => {
          setPhotos((prev) => prev.filter((p) => p.id !== photoId));
          setSelectedPhoto(null);
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#fff" }} edges={["top", "bottom"]}>
      <StatusBar style="light" />

      {/* Hero header */}
      <View
        style={{
          height: 140,
          backgroundColor: base.bg,
          alignItems: "center",
          justifyContent: "flex-end",
          paddingBottom: 16,
          paddingHorizontal: 16,
          position: "relative",
        }}
      >
        <TouchableOpacity
          onPress={() => router.back()}
          style={{ position: "absolute", top: 16, left: 16 }}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Text style={{ fontSize: 20, color: "#fff" }}>←</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => setShowAddMenu(true)}
          style={{
            position: "absolute",
            top: 12,
            right: 16,
            backgroundColor: "rgba(255,255,255,0.25)",
            borderRadius: 8,
            paddingHorizontal: 12,
            paddingVertical: 5,
          }}
        >
          <Text style={{ fontSize: 11, fontWeight: "700", color: "#fff" }}>+ Add</Text>
        </TouchableOpacity>
        <Text style={{ fontSize: 36 }}>{base.emoji}</Text>
        <Text style={{ fontSize: 17, fontWeight: "800", color: "#fff", marginTop: 4 }}>
          {base.name}
        </Text>
        <Text style={{ fontSize: 11, color: "rgba(255,255,255,0.7)", marginTop: 2 }}>
          {base.dates} · {photos.length} photos
        </Text>
      </View>

      {/* Photos grid */}
      <ScrollView showsVerticalScrollIndicator={false}>
        {photos.length === 0 ? (
          <View
            style={{
              alignItems: "center",
              justifyContent: "center",
              paddingTop: 60,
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
              No photos in this collection
            </Text>
            <Text
              style={{ fontSize: 12, color: P.muted, textAlign: "center", marginBottom: 20 }}
            >
              Add photos to this trip collection.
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
              paddingTop: 12,
              flexDirection: "row",
              flexWrap: "wrap",
              gap: GAP,
              paddingBottom: 32,
            }}
          >
            {photos.map((photo) => (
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
                  <Text style={{ fontSize: 28 }}>{photo.emoji}</Text>
                )}
                <View
                  style={{
                    position: "absolute",
                    bottom: 4,
                    right: 5,
                    backgroundColor: "rgba(0,0,0,0.45)",
                    borderRadius: 4,
                    paddingHorizontal: 4,
                    paddingVertical: 2,
                  }}
                >
                  <Text style={{ fontSize: 8, color: "#fff" }}>{photo.date}</Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </ScrollView>

      {/* Photo detail modal */}
      <Modal
        visible={!!selectedPhoto}
        transparent
        animationType="slide"
        onRequestClose={() => setSelectedPhoto(null)}
      >
        <View
          style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.6)", justifyContent: "flex-end" }}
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
                height: 240,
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
                <Text style={{ fontSize: 80 }}>{selectedPhoto?.emoji}</Text>
              )}
            </View>
            <View style={{ paddingHorizontal: 20, paddingTop: 16 }}>
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 8,
                  marginBottom: 16,
                  paddingVertical: 8,
                  paddingHorizontal: 12,
                  borderRadius: 10,
                  backgroundColor: P.greenBg,
                }}
              >
                <Text style={{ fontSize: 13 }}>📍</Text>
                <Text style={{ fontSize: 12, fontWeight: "600", color: P.navy }}>
                  {base.name} · {selectedPhoto?.date}
                </Text>
              </View>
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
                  Remove from collection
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
            Add to {base.name}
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
    </SafeAreaView>
  );
}
