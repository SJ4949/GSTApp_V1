import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import * as ImagePicker from "expo-image-picker";
import React, { useState } from "react";
import { Image, Modal, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { P } from "./tokens";

const INITIAL_PHOTOS = [
  {
    id: "p1",
    emoji: "🏔️",
    heroBg: "#1a3a5c",
    owner: "Aarav",
    date: "Jun 14",
    isYou: true,
    likes: 12,
    span: 2,
  },
  {
    id: "p2",
    emoji: "🌅",
    heroBg: P.coralDark,
    owner: "Neha",
    date: "Jun 15",
    isYou: false,
    likes: 8,
    span: 1,
  },
  {
    id: "p3",
    emoji: "🌲",
    heroBg: "#1B5E20",
    owner: "Karan",
    date: "Jun 15",
    isYou: false,
    likes: 6,
    span: 1,
  },
  {
    id: "p4",
    emoji: "🛕",
    heroBg: P.lilacDark,
    owner: "Aarav",
    date: "Jun 16",
    isYou: true,
    likes: 14,
    span: 1,
  },
  {
    id: "p5",
    emoji: "🏂",
    heroBg: "#F4A33A",
    owner: "Neha",
    date: "Jun 17",
    isYou: false,
    likes: 10,
    span: 1,
  },
];

const PHOTO_FILTER_TABS = ["All (47)", "Aarav (18)", "Neha (16)", "Karan (13)", "Videos"];
const FILTER_OWNERS = ["", "Aarav", "Neha", "Karan", ""];

type Photo = {
  id: string;
  emoji?: string;
  uri?: string;
  heroBg: string;
  owner: string;
  date: string;
  isYou: boolean;
  likes: number;
  span: number;
};

export default function GroupPhotosScreen() {
  const [activePhotoTab, setActivePhotoTab] = useState(0);
  const [photos, setPhotos] = useState<Photo[]>(INITIAL_PHOTOS);
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);

  const confirmDelete = () => {
    if (deleteTarget) {
      setPhotos((prev) => prev.filter((p) => p.id !== deleteTarget));
      setDeleteTarget(null);
    }
  };

  const handleUpload = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") return;
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsMultipleSelection: true,
      quality: 0.8,
    });
    if (result.canceled) return;
    const newPhotos: Photo[] = result.assets.map((asset, i) => ({
      id: `u_${Date.now()}_${i}`,
      uri: asset.uri,
      heroBg: P.lilacBg,
      owner: "Aarav",
      date: "Just now",
      isYou: true,
      likes: 0,
      span: 1,
    }));
    setPhotos((prev) => [...newPhotos, ...prev]);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#fff" }} edges={["top", "bottom"]}>
      <StatusBar style="dark" backgroundColor={P.navy} />
      <View
        style={{
          backgroundColor: P.navy,
          paddingHorizontal: 16,
          paddingVertical: 12,
        }}
      >
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 10,
            marginBottom: 10,
          }}
        >
          <TouchableOpacity onPress={() => router.back()}>
            <Text style={{ fontSize: 20, color: "#fff" }}>←</Text>
          </TouchableOpacity>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 14, fontWeight: "700", color: "#fff" }}>
              Group Photos
            </Text>
            <Text style={{ fontSize: 10, color: "rgba(255,255,255,0.6)" }}>
              Manali Explorers · 47 photos
            </Text>
          </View>
          <TouchableOpacity
            onPress={handleUpload}
            style={{
              backgroundColor: P.amber,
              borderRadius: 8,
              paddingHorizontal: 10,
              paddingVertical: 5,
            }}
          >
            <Text style={{ fontSize: 10, fontWeight: "700", color: "#fff" }}>
              + Upload
            </Text>
          </TouchableOpacity>
        </View>
        <View
          style={{
            backgroundColor: "rgba(255,255,255,0.08)",
            borderRadius: 10,
            padding: 10,
          }}
        >
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              marginBottom: 6,
            }}
          >
            <Text style={{ fontSize: 10, color: "rgba(255,255,255,0.6)" }}>
              Group storage
            </Text>
            <Text style={{ fontSize: 10, color: P.amber, fontWeight: "600" }}>
              1.8 GB of 2 GB
            </Text>
          </View>
          <View
            style={{
              height: 5,
              backgroundColor: "rgba(255,255,255,0.1)",
              borderRadius: 3,
              overflow: "hidden",
              marginBottom: 6,
            }}
          >
            <View
              style={{
                width: "90%",
                height: "100%",
                backgroundColor: P.amber,
                borderRadius: 3,
              }}
            />
          </View>
          <View
            style={{ flexDirection: "row", justifyContent: "space-between" }}
          >
            <Text style={{ fontSize: 9, color: "rgba(255,255,255,0.4)" }}>
              Aarav paid · 30 days remaining
            </Text>
            <Text style={{ fontSize: 9, color: P.amber, fontWeight: "500" }}>
              Upgrade storage →
            </Text>
          </View>
        </View>
      </View>
      {/* Filter tabs */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0 }} contentContainerStyle={{ paddingHorizontal: 14, paddingVertical: 6, gap: 7, alignItems: "center" }}>
        {PHOTO_FILTER_TABS.map((tab, i) => (
          <TouchableOpacity key={tab} onPress={() => setActivePhotoTab(i)}
            style={{ paddingHorizontal: 11, paddingVertical: 4, borderRadius: 20,
              backgroundColor: i === activePhotoTab ? P.coral : "#fff",
              borderWidth: 1, borderColor: i === activePhotoTab ? P.coral : P.border }}>
            <Text style={{ fontSize: 10, fontWeight: i === activePhotoTab ? "600" : "400",
              color: i === activePhotoTab ? "#fff" : P.muted }}>{tab}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <View
        style={{
          marginHorizontal: 12,
          marginBottom: 2,
          backgroundColor: P.greenBg,
          borderWidth: 1,
          borderColor: "#B8E0CF",
          borderRadius: 10,
          padding: 9,
          flexDirection: "row",
          gap: 8,
        }}
      >
        <Text style={{ fontSize: 14 }}>✅</Text>
        <Text style={{ fontSize: 10, color: P.green, lineHeight: 15, flex: 1 }}>
          Aarav paid for 2 GB group storage pack (₹49 · 30 days). All members
          can upload high-quality photos.
        </Text>
      </View>
      <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
        <View
          style={{
            padding: 12,
            flexDirection: "row",
            flexWrap: "wrap",
            gap: 6,
          }}
        >
          {photos.filter((ph) => {
            const owner = FILTER_OWNERS[activePhotoTab];
            if (!owner) return true;
            return ph.owner === owner;
          }).map((ph) => (
            <TouchableOpacity
              key={ph.id}
              style={{
                width: ph.span === 2 ? "100%" : "47.5%",
                height: ph.span === 2 ? 160 : 120,
                backgroundColor: ph.heroBg,
                borderRadius: 12,
                overflow: "hidden",
                alignItems: "center",
                justifyContent: "center",
                position: "relative",
              }}
              activeOpacity={0.85}
            >
              {ph.uri ? (
                <Image source={{ uri: ph.uri }} style={{ width: "100%", height: "100%", position: "absolute" }} resizeMode="cover" />
              ) : (
                <Text style={{ fontSize: ph.span === 2 ? 64 : 44 }}>{ph.emoji}</Text>
              )}
              {ph.isYou && (
                <TouchableOpacity
                  onPress={() => setDeleteTarget(ph.id)}
                  style={{
                    position: "absolute",
                    top: 6,
                    right: 6,
                    backgroundColor: "rgba(0,0,0,0.55)",
                    borderRadius: 14,
                    width: 26,
                    height: 26,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Text style={{ fontSize: 12, color: "#fff" }}>🗑</Text>
                </TouchableOpacity>
              )}
              <View
                style={{
                  position: "absolute",
                  bottom: 0,
                  left: 0,
                  right: 0,
                  backgroundColor: "rgba(0,0,0,0.45)",
                  padding: 7,
                  flexDirection: "row",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <View>
                  <Text style={{ fontSize: 9, color: "rgba(255,255,255,0.85)", fontWeight: "600" }}>
                    {ph.owner}
                  </Text>
                  {ph.isYou && (
                    <Text style={{ fontSize: 8, color: "rgba(255,255,255,0.55)" }}>You</Text>
                  )}
                </View>
                <Text style={{ fontSize: 9, color: "rgba(255,255,255,0.85)" }}>
                  ❤️ {ph.likes}
                </Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>
        <View
          style={{
            marginHorizontal: 12,
            marginBottom: 20,
            backgroundColor: "#fff",
            borderWidth: 1.5,
            borderColor: P.border,
            borderRadius: 12,
            padding: 11,
            flexDirection: "row",
            alignItems: "center",
            gap: 10,
          }}
        >
          <Text style={{ fontSize: 22 }}>📦</Text>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 11, fontWeight: "600", color: P.text }}>
              Almost full! Upgrade group storage
            </Text>
            <Text style={{ fontSize: 10, color: P.muted }}>
              5 GB for ₹49 · Split cost across members
            </Text>
          </View>
          <TouchableOpacity
            style={{
              backgroundColor: P.coral,
              borderRadius: 8,
              paddingHorizontal: 10,
              paddingVertical: 6,
            }}
          >
            <Text style={{ fontSize: 10, fontWeight: "700", color: "#fff" }}>
              ₹49 →
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
      {/* Delete confirmation modal */}
      <Modal visible={!!deleteTarget} transparent animationType="fade" onRequestClose={() => setDeleteTarget(null)}>
        <View style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.5)", alignItems: "center", justifyContent: "center", padding: 30 }}>
          <View style={{ backgroundColor: "#fff", borderRadius: 16, padding: 20, width: "100%" }}>
            <Text style={{ fontSize: 14, fontWeight: "700", color: P.navy, marginBottom: 6 }}>Delete Photo?</Text>
            <Text style={{ fontSize: 12, color: P.muted, marginBottom: 18, lineHeight: 17 }}>
              This photo will be permanently removed from the group. This cannot be undone.
            </Text>
            <View style={{ flexDirection: "row", gap: 10 }}>
              <TouchableOpacity
                onPress={() => setDeleteTarget(null)}
                style={{ flex: 1, padding: 11, borderRadius: 10, backgroundColor: P.cream2, alignItems: "center" }}
              >
                <Text style={{ fontSize: 12, fontWeight: "600", color: P.muted }}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={confirmDelete}
                style={{ flex: 1, padding: 11, borderRadius: 10, backgroundColor: P.red, alignItems: "center" }}
              >
                <Text style={{ fontSize: 12, fontWeight: "700", color: "#fff" }}>Delete</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
