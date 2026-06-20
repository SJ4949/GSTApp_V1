import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useState } from "react";
import {
  Alert,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { C } from "../dashboard/tokens";

const CATEGORY_TAGS = [
  { id: "hotel", label: "🏨 Hotel" },
  { id: "trek", label: "🏕️ Trek Guide" },
  { id: "cab", label: "🚕 Cab / Taxi" },
  { id: "adventure", label: "🪂 Adventure" },
  { id: "travel", label: "✈️ Travel Agent" },
];

export default function ProfileEditScreen() {
  const router = useRouter();
  const [businessName, setBusinessName] = useState("Himalayan Ventures");
  const [tagline, setTagline] = useState("");
  const [bio, setBio] = useState(
    "Award-winning trek guide & adventure operator based in Shimla since 2018. We specialize in high-altitude treks and Spiti valley expeditions.",
  );
  const [gst, setGst] = useState("");
  const [selectedTags, setSelectedTags] = useState<string[]>([
    "hotel",
    "trek",
    "cab",
  ]);

  function toggleTag(id: string) {
    setSelectedTags((prev) =>
      prev.includes(id) ? prev.filter((t) => t !== id) : [...prev, id],
    );
  }

  function handleSave() {
    Alert.alert("Saved", "Business profile updated successfully.", [
      { text: "OK", onPress: () => router.back() },
    ]);
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.navy }} edges={["top", "bottom"]}>
      <StatusBar style="light" backgroundColor={C.navy} />
      <ScrollView
        style={{ flex: 1, backgroundColor: C.cream }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Header */}
        <View
          style={{
            backgroundColor: C.navy,
            paddingHorizontal: 16,
            paddingTop: 12,
            paddingBottom: 18,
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
                Business Profile
              </Text>
              <Text style={{ fontSize: 10, color: "rgba(255,255,255,0.48)" }}>
                Edit name, bio, logo & cover
              </Text>
            </View>
          </View>

          {/* Cover image strip */}
          <TouchableOpacity
            style={{
              height: 80,
              backgroundColor: "#2E4A63",
              borderRadius: 12,
              alignItems: "center",
              justifyContent: "center",
              position: "relative",
            }}
          >
            <Text style={{ fontSize: 12, color: "rgba(255,255,255,0.4)" }}>
              📷 Change cover image
            </Text>
            <View
              style={{
                position: "absolute",
                bottom: 8,
                right: 8,
                backgroundColor: "rgba(255,255,255,0.15)",
                borderRadius: 6,
                paddingHorizontal: 7,
                paddingVertical: 3,
              }}
            >
              <Text style={{ fontSize: 9, color: "#fff" }}>1280×480px min</Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* Avatar */}
        <View
          style={{
            alignItems: "center",
            marginTop: -22,
            marginBottom: 10,
            zIndex: 2,
          }}
        >
          <View style={{ position: "relative" }}>
            <View
              style={{
                width: 44,
                height: 44,
                borderRadius: 22,
                backgroundColor: C.navy,
                borderWidth: 3,
                borderColor: "#fff",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Text style={{ fontSize: 14, fontWeight: "700", color: "#fff" }}>
                HV
              </Text>
            </View>
            <TouchableOpacity
              style={{
                position: "absolute",
                bottom: 0,
                right: 0,
                width: 16,
                height: 16,
                backgroundColor: C.amber,
                borderRadius: 8,
                borderWidth: 2,
                borderColor: "#fff",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Text style={{ fontSize: 7 }}>✏️</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Form */}
        <View style={{ paddingHorizontal: 16, paddingBottom: 24 }}>
          <FieldGroup label="Business Name" required>
            <TextInput
              value={businessName}
              onChangeText={setBusinessName}
              style={inputStyle}
              placeholder="e.g. Himalayan Ventures"
              placeholderTextColor={C.muted}
            />
          </FieldGroup>

          <FieldGroup label="Tagline" optional>
            <TextInput
              value={tagline}
              onChangeText={setTagline}
              style={inputStyle}
              placeholder="Your business in one line…"
              placeholderTextColor={C.muted}
            />
          </FieldGroup>

          <FieldGroup label="About / Bio" required>
            <TextInput
              value={bio}
              onChangeText={setBio}
              style={[inputStyle, { minHeight: 80, textAlignVertical: "top" }]}
              multiline
              placeholder="Describe your business…"
              placeholderTextColor={C.muted}
            />
          </FieldGroup>

          {/* Category Tags */}
          <View style={{ marginBottom: 11 }}>
            <Text style={labelStyle}>Category Tags</Text>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
              {CATEGORY_TAGS.map((tag) => {
                const on = selectedTags.includes(tag.id);
                return (
                  <TouchableOpacity
                    key={tag.id}
                    onPress={() => toggleTag(tag.id)}
                    style={{
                      paddingHorizontal: 10,
                      paddingVertical: 5,
                      borderRadius: 20,
                      borderWidth: 1,
                      borderColor: on ? C.navy : C.border,
                      backgroundColor: on ? C.navy : "#fff",
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 10,
                        color: on ? "#fff" : C.text,
                        fontWeight: on ? "600" : "400",
                      }}
                    >
                      {tag.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          <FieldGroup label="GST Number" optional>
            <TextInput
              value={gst}
              onChangeText={setGst}
              style={inputStyle}
              placeholder="29XXXXX1234Z1XX"
              placeholderTextColor={C.muted}
              autoCapitalize="characters"
            />
          </FieldGroup>

          {/* Info alert */}
          <View
            style={{
              backgroundColor: C.blueBg,
              borderRadius: 10,
              padding: 10,
              flexDirection: "row",
              gap: 8,
              marginBottom: 10,
            }}
          >
            <Text style={{ fontSize: 13 }}>ℹ️</Text>
            <Text
              style={{ fontSize: 10, color: C.blue, lineHeight: 15, flex: 1 }}
            >
              Changes to business name require re-verification. Admin will
              review within 24–48h.
            </Text>
          </View>

          {/* Buttons */}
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
                Save Changes
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function FieldGroup({
  label,
  required,
  optional,
  children,
}: {
  label: string;
  required?: boolean;
  optional?: boolean;
  children: React.ReactNode;
}) {
  return (
    <View style={{ marginBottom: 11 }}>
      <Text style={labelStyle}>
        {label}
        {required && <Text style={{ color: C.amber }}> *</Text>}
        {optional && (
          <Text
            style={{
              color: "#B8AFA6",
              fontWeight: "400",
              textTransform: "none",
              letterSpacing: 0,
            }}
          >
            {" "}
            (optional)
          </Text>
        )}
      </Text>
      {children}
    </View>
  );
}

const labelStyle = {
  fontSize: 10,
  fontWeight: "600" as const,
  letterSpacing: 0.7,
  textTransform: "uppercase" as const,
  color: C.muted,
  marginBottom: 4,
};

const inputStyle = {
  backgroundColor: "#fff",
  borderWidth: 1.5,
  borderColor: C.border,
  borderRadius: 10,
  paddingHorizontal: 12,
  paddingVertical: 9,
  fontSize: 12,
  color: C.text,
  minHeight: 36,
};
