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

type ContactField = {
  id: string;
  icon: string;
  type: string;
  value: string;
  editable: boolean;
  warn?: boolean;
};

export default function ContactDetailsScreen() {
  const router = useRouter();
  const [contacts, setContacts] = useState<ContactField[]>([
    {
      id: "phone",
      icon: "📱",
      type: "Primary Phone",
      value: "+91 98765 43210",
      editable: true,
      warn: true,
    },
    {
      id: "email",
      icon: "📧",
      type: "Business Email",
      value: "hello@himalayanventures.in",
      editable: true,
    },
    {
      id: "whatsapp",
      icon: "💬",
      type: "WhatsApp Number",
      value: "+91 98765 43210",
      editable: true,
    },
    {
      id: "website",
      icon: "🌐",
      type: "Website URL",
      value: "",
      editable: true,
    },
  ]);
  const [street, setStreet] = useState("The Ridge, Cart Road");
  const [city, setCity] = useState("Shimla");
  const [state, setState] = useState("Himachal Pradesh");
  const [pin, setPin] = useState("171001");

  function handleEdit(id: string) {
    const field = contacts.find((c) => c.id === id);
    Alert.alert(
      `Edit ${field?.type}`,
      field?.warn
        ? "Changing phone will trigger OTP re-verification."
        : "Enter the new value.",
      [{ text: "OK" }],
    );
  }

  function handleSave() {
    Alert.alert("Saved", "Contact details updated.", [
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
        <NavHeader
          title="Contact Details"
          sub="Phone, email, WhatsApp, website"
        />

        <View style={{ paddingHorizontal: 16, paddingBottom: 24 }}>
          {/* Contact rows */}
          {contacts.map((c) => (
            <View key={c.id}>
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 10,
                  backgroundColor: "#fff",
                  borderWidth: 1.5,
                  borderColor: C.border,
                  borderRadius: 10,
                  padding: 11,
                  marginBottom: c.warn ? 4 : 8,
                }}
              >
                <View
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: 9,
                    backgroundColor: C.cream2,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Text style={{ fontSize: 14 }}>{c.icon}</Text>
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
                    {c.type}
                  </Text>
                  <Text
                    style={{
                      fontSize: 12,
                      fontWeight: "500",
                      color: c.value ? C.text : "#B8AFA6",
                    }}
                  >
                    {c.value || `Add ${c.type.toLowerCase()}`}
                  </Text>
                </View>
                <TouchableOpacity onPress={() => handleEdit(c.id)}>
                  <Text
                    style={{ fontSize: 11, color: C.amber, fontWeight: "600" }}
                  >
                    {c.value ? "Edit" : "Add"}
                  </Text>
                </TouchableOpacity>
              </View>
              {c.warn && (
                <View
                  style={{
                    backgroundColor: C.amberLight,
                    borderLeftWidth: 3,
                    borderLeftColor: C.amber,
                    borderRadius: 8,
                    padding: 8,
                    flexDirection: "row",
                    gap: 6,
                    marginBottom: 8,
                  }}
                >
                  <Text style={{ fontSize: 12 }}>⚠️</Text>
                  <Text style={{ fontSize: 10, color: "#8B6A3A", flex: 1 }}>
                    Changing phone triggers OTP re-verification.
                  </Text>
                </View>
              )}
            </View>
          ))}

          {/* Divider */}
          <Text
            style={{
              fontSize: 10,
              fontWeight: "600",
              letterSpacing: 0.7,
              textTransform: "uppercase",
              color: C.muted,
              marginTop: 12,
              marginBottom: 8,
              paddingBottom: 4,
              borderBottomWidth: 1,
              borderBottomColor: C.border,
            }}
          >
            Business Address
          </Text>

          {/* Address fields */}
          <View style={{ marginBottom: 11 }}>
            <Text style={labelStyle}>
              Street / Area <Text style={{ color: C.amber }}>*</Text>
            </Text>
            <TextInput
              value={street}
              onChangeText={setStreet}
              style={inputStyle}
            />
          </View>
          <View style={{ flexDirection: "row", gap: 8, marginBottom: 11 }}>
            <View style={{ flex: 1 }}>
              <Text style={labelStyle}>City</Text>
              <TextInput
                value={city}
                onChangeText={setCity}
                style={inputStyle}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={labelStyle}>State</Text>
              <TextInput
                value={state}
                onChangeText={setState}
                style={inputStyle}
              />
            </View>
          </View>
          <View style={{ flexDirection: "row", gap: 8, marginBottom: 16 }}>
            <View style={{ flex: 1 }}>
              <Text style={labelStyle}>PIN Code</Text>
              <TextInput
                value={pin}
                onChangeText={setPin}
                style={inputStyle}
                keyboardType="number-pad"
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={labelStyle}>Country</Text>
              <View style={[inputStyle, { justifyContent: "center" }]}>
                <Text style={{ fontSize: 12, color: C.text }}>India 🇮🇳</Text>
              </View>
            </View>
          </View>

          {/* Action buttons */}
          <View style={{ flexDirection: "row", gap: 8 }}>
            <TouchableOpacity onPress={() => router.back()} style={ghostBtn}>
              <Text
                style={{ fontSize: 12, fontWeight: "500", color: "#5A5050" }}
              >
                Cancel
              </Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={handleSave} style={amberBtn}>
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

function NavHeader({ title, sub }: { title: string; sub: string }) {
  const router = useRouter();
  return (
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
            {title}
          </Text>
          <Text style={{ fontSize: 10, color: "rgba(255,255,255,0.48)" }}>
            {sub}
          </Text>
        </View>
      </View>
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
const ghostBtn = {
  flex: 1,
  borderWidth: 1.5,
  borderColor: C.border,
  borderRadius: 10,
  padding: 12,
  alignItems: "center" as const,
};
const amberBtn = {
  flex: 1,
  backgroundColor: C.amber,
  borderRadius: 10,
  padding: 12,
  alignItems: "center" as const,
};
