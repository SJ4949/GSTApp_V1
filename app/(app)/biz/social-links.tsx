import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React from "react";
import { Alert, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { C } from "../dashboard/tokens";

const SOCIAL = [
  {
    id: "website",
    icon: "🌐",
    bg: "#F0F0F0",
    label: "Website",
    value: "himalayanventures.in",
    added: true,
  },
  {
    id: "instagram",
    icon: "📸",
    bg: "#FCE4EC",
    label: "Instagram",
    value: "@himalayanventures",
    added: true,
  },
  {
    id: "facebook",
    icon: "📘",
    bg: "#E3F2FD",
    label: "Facebook",
    value: "fb.com/himalayanventures",
    added: true,
  },
  {
    id: "youtube",
    icon: "🎥",
    bg: "#E0F7FA",
    label: "YouTube Channel",
    value: "",
    added: false,
  },
  {
    id: "linkedin",
    icon: "💼",
    bg: "#F3E5F5",
    label: "LinkedIn Page",
    value: "",
    added: false,
  },
];

export default function SocialLinksScreen() {
  const router = useRouter();
  const added = SOCIAL.filter((s) => s.added).length;

  function handleEdit(id: string) {
    Alert.alert("Edit Link", "Enter the new URL for this social link.", [
      { text: "OK" },
    ]);
  }
  function handleSave() {
    Alert.alert("Saved", "Social links updated.", [
      { text: "OK", onPress: () => router.back() },
    ]);
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.navy }} edges={["top", "bottom"]}>
      <StatusBar style="light" backgroundColor={C.navy} />
      <ScrollView
        style={{ flex: 1, backgroundColor: C.cream }}
        showsVerticalScrollIndicator={false}
      >
        <View
          style={{
            backgroundColor: C.navy,
            paddingHorizontal: 16,
            paddingTop: 12,
            paddingBottom: 18,
          }}
        >
          <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
            <TouchableOpacity
              onPress={() => router.back()}
              style={{
                width: 30,
                height: 30,
                borderRadius: 15,
                backgroundColor: "rgba(255,255,255,0.12)",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Text style={{ fontSize: 16, color: "#fff" }}>←</Text>
            </TouchableOpacity>
            <View>
              <Text style={{ fontSize: 17, fontWeight: "700", color: "#fff" }}>
                Social Links
              </Text>
              <Text style={{ fontSize: 10, color: "rgba(255,255,255,0.48)" }}>
                Website, Instagram, Facebook & more
              </Text>
            </View>
          </View>
        </View>

        <View
          style={{ paddingHorizontal: 16, paddingBottom: 24, paddingTop: 14 }}
        >
          <View
            style={{
              backgroundColor: C.greenBg,
              borderRadius: 10,
              padding: 10,
              flexDirection: "row",
              gap: 8,
              marginBottom: 12,
            }}
          >
            <Text style={{ fontSize: 13 }}>✅</Text>
            <Text
              style={{ fontSize: 10, color: C.green, lineHeight: 15, flex: 1 }}
            >
              {added} of 5 social links added. These appear on your public
              listing profile.
            </Text>
          </View>

          {SOCIAL.map((s) => (
            <View
              key={s.id}
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 9,
                backgroundColor: "#fff",
                borderWidth: 1.5,
                borderColor: C.border,
                borderRadius: 10,
                padding: 10,
                marginBottom: 8,
              }}
            >
              <View
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 9,
                  backgroundColor: s.bg,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Text style={{ fontSize: 15 }}>{s.icon}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text
                  style={{
                    fontSize: 10,
                    fontWeight: "600",
                    color: C.muted,
                    textTransform: "uppercase",
                    letterSpacing: 0.5,
                  }}
                >
                  {s.label}
                </Text>
                <Text
                  style={{
                    fontSize: 12,
                    fontWeight: "500",
                    color: s.added ? C.text : "#B8AFA6",
                  }}
                >
                  {s.added ? s.value : "Not added"}
                </Text>
              </View>
              <TouchableOpacity onPress={() => handleEdit(s.id)}>
                <Text
                  style={{ fontSize: 11, color: C.amber, fontWeight: "600" }}
                >
                  {s.added ? "Edit" : "+ Add"}
                </Text>
              </TouchableOpacity>
            </View>
          ))}

          <View
            style={{
              backgroundColor: C.amberLight,
              borderLeftWidth: 3,
              borderLeftColor: C.amber,
              borderRadius: 8,
              padding: 10,
              flexDirection: "row",
              gap: 8,
              marginBottom: 16,
            }}
          >
            <Text style={{ fontSize: 13 }}>💡</Text>
            <Text
              style={{
                fontSize: 10,
                color: "#8B6A3A",
                flex: 1,
                lineHeight: 15,
              }}
            >
              Businesses with Instagram links get 28% more profile visits on
              average.
            </Text>
          </View>

          <View style={{ flexDirection: "row", gap: 8 }}>
            <TouchableOpacity
              onPress={() => router.back()}
              style={{
                flex: 1,
                borderWidth: 1.5,
                borderColor: C.border,
                borderRadius: 10,
                padding: 12,
                alignItems: "center",
              }}
            >
              <Text
                style={{ fontSize: 12, fontWeight: "500", color: "#5A5050" }}
              >
                Cancel
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handleSave}
              style={{
                flex: 1,
                backgroundColor: C.amber,
                borderRadius: 10,
                padding: 12,
                alignItems: "center",
              }}
            >
              <Text style={{ fontSize: 12, fontWeight: "600", color: "#fff" }}>
                Save
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
