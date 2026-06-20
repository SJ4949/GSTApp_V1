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

export default function PaymentDetailsScreen() {
  const router = useRouter();
  const [gst, setGst] = useState("29ABCDE1234F1Z5");
  const [pan, setPan] = useState("ABCDE1234F");

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.navy }} edges={["top", "bottom"]}>
      <StatusBar style="light" backgroundColor={C.navy} />
      <ScrollView
        style={{ flex: 1, backgroundColor: C.cream }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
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
                Payment Details
              </Text>
              <Text style={{ fontSize: 10, color: "rgba(255,255,255,0.48)" }}>
                UPI, bank account & GST
              </Text>
            </View>
          </View>
        </View>

        <View
          style={{ paddingHorizontal: 16, paddingBottom: 24, paddingTop: 14 }}
        >
          {/* Bank Account section */}
          <Text style={secDiv}>Bank Account</Text>
          <View style={{ borderRadius: 16, padding: 0, marginBottom: 0 }}>
            <View
              style={{
                backgroundColor: C.navy,
                borderRadius: 16,
                padding: 16,
                marginBottom: 12,
              }}
            >
              <View
                style={{
                  position: "absolute",
                  top: -20,
                  right: -20,
                  width: 80,
                  height: 80,
                  borderRadius: 40,
                  backgroundColor: "rgba(232,160,74,0.1)",
                }}
              />
              <Text
                style={{
                  fontSize: 10,
                  fontWeight: "600",
                  color: "rgba(255,255,255,0.5)",
                  marginBottom: 4,
                }}
              >
                State Bank of India
              </Text>
              <Text
                style={{
                  fontSize: 14,
                  fontWeight: "600",
                  color: "#fff",
                  marginBottom: 8,
                }}
              >
                Himalayan Ventures Pvt Ltd
              </Text>
              <Text
                style={{
                  fontSize: 12,
                  color: "rgba(255,255,255,0.7)",
                  letterSpacing: 2,
                  marginBottom: 8,
                }}
              >
                •••• •••• •••• 8823
              </Text>
              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                }}
              >
                <View>
                  <Text style={{ fontSize: 9, color: "rgba(255,255,255,0.4)" }}>
                    IFSC
                  </Text>
                  <Text
                    style={{ fontSize: 11, color: "#fff", fontWeight: "500" }}
                  >
                    SBIN0001234
                  </Text>
                </View>
                <View>
                  <Text style={{ fontSize: 9, color: "rgba(255,255,255,0.4)" }}>
                    Account Type
                  </Text>
                  <Text
                    style={{ fontSize: 11, color: "#fff", fontWeight: "500" }}
                  >
                    Current
                  </Text>
                </View>
              </View>
            </View>
          </View>

          <View style={{ flexDirection: "row", gap: 8, marginBottom: 12 }}>
            <TouchableOpacity
              onPress={() =>
                Alert.alert("OTP Required", "Enter OTP to edit bank details.")
              }
              style={{
                flex: 1,
                borderWidth: 1.5,
                borderColor: C.border,
                borderRadius: 10,
                padding: 10,
                alignItems: "center",
              }}
            >
              <Text
                style={{ fontSize: 10, fontWeight: "500", color: "#5A5050" }}
              >
                Edit Account
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() =>
                Alert.alert(
                  "Remove",
                  "Are you sure you want to remove this account?",
                  [
                    { text: "Cancel" },
                    { text: "Remove", style: "destructive" },
                  ],
                )
              }
              style={{
                flex: 1,
                backgroundColor: C.redBg,
                borderWidth: 1,
                borderColor: "#F0B8B4",
                borderRadius: 10,
                padding: 10,
                alignItems: "center",
              }}
            >
              <Text style={{ fontSize: 10, fontWeight: "600", color: C.red }}>
                Remove
              </Text>
            </TouchableOpacity>
          </View>

          <View
            style={{
              backgroundColor: C.amberLight,
              borderLeftWidth: 3,
              borderLeftColor: C.amber,
              borderRadius: 8,
              padding: 10,
              flexDirection: "row",
              gap: 8,
              marginBottom: 14,
            }}
          >
            <Text style={{ fontSize: 13 }}>🔒</Text>
            <Text
              style={{
                fontSize: 10,
                color: "#8B6A3A",
                flex: 1,
                lineHeight: 15,
              }}
            >
              Editing bank details requires OTP verification. Changes apply to
              future payouts only.
            </Text>
          </View>

          {/* UPI */}
          <Text style={secDiv}>UPI</Text>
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
              marginBottom: 14,
            }}
          >
            <Text style={{ fontSize: 18 }}>📲</Text>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 12, fontWeight: "500", color: C.text }}>
                himalayanventures@okaxis
              </Text>
              <Text style={{ fontSize: 10, color: C.muted }}>
                Primary UPI ID
              </Text>
            </View>
            <TouchableOpacity
              onPress={() =>
                Alert.alert("Edit UPI", "Enter your new UPI ID.", [
                  { text: "OK" },
                ])
              }
            >
              <Text style={{ fontSize: 11, color: C.amber, fontWeight: "600" }}>
                Edit
              </Text>
            </TouchableOpacity>
          </View>

          {/* GST / Tax */}
          <Text style={secDiv}>GST / Tax Info</Text>
          <View style={{ marginBottom: 11 }}>
            <Text style={lblStyle}>
              GST Number{" "}
              <Text
                style={{
                  color: "#B8AFA6",
                  fontWeight: "400",
                  textTransform: "none",
                }}
              >
                (if applicable)
              </Text>
            </Text>
            <TextInput
              value={gst}
              onChangeText={setGst}
              style={inpStyle}
              autoCapitalize="characters"
            />
          </View>
          <View style={{ marginBottom: 14 }}>
            <Text style={lblStyle}>
              PAN Number <Text style={{ color: C.amber }}>*</Text>
            </Text>
            <TextInput
              value={pan}
              onChangeText={setPan}
              style={inpStyle}
              autoCapitalize="characters"
            />
          </View>

          <TouchableOpacity
            style={{
              backgroundColor: C.navy,
              borderRadius: 10,
              padding: 12,
              alignItems: "center",
              marginBottom: 8,
            }}
            onPress={() =>
              Alert.alert(
                "Download",
                "TDS Certificate for FY 2025–26 will be downloaded.",
              )
            }
          >
            <Text style={{ fontSize: 11, fontWeight: "600", color: "#fff" }}>
              📄 Download TDS Certificate (FY 2025–26)
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const secDiv = {
  fontSize: 10,
  fontWeight: "600" as const,
  letterSpacing: 0.7,
  textTransform: "uppercase" as const,
  color: C.muted,
  marginBottom: 8,
  marginTop: 4,
  paddingBottom: 4,
  borderBottomWidth: 1,
  borderBottomColor: C.border,
} as any;
const lblStyle = {
  fontSize: 10,
  fontWeight: "600" as const,
  letterSpacing: 0.7,
  textTransform: "uppercase" as const,
  color: C.muted,
  marginBottom: 4,
};
const inpStyle = {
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
