import React from "react";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { C } from "../tokens";

const DOC_SECTIONS = [
  {
    title: "🏨 Hotels & Homestays",
    count: "3 of 4 uploaded",
    docs: [
      {
        icon: "🏢",
        name: "GST Certificate",
        sub: "Uploaded Jun 2025 · Expires Dec 2025",
        status: "✓ Verified",
        statusColor: C.green,
        urgent: false,
      },
      {
        icon: "🏨",
        name: "Hotel / Tourism Licence",
        sub: "Uploaded Apr 2025 · Valid",
        status: "✓ Verified",
        statusColor: C.green,
        urgent: false,
      },
      {
        icon: "🔥",
        name: "Fire Safety Certificate",
        sub: "Expires Aug 10, 2025 · 28 days left",
        status: "⚠ Renew",
        statusColor: C.amber,
        urgent: true,
      },
      {
        icon: "🪪",
        name: "Owner ID Proof",
        sub: "Not uploaded yet · Required",
        status: "Upload",
        statusColor: "#B8AFA6",
        urgent: false,
      },
    ],
  },
  {
    title: "🏕️ Trek Guides",
    count: "2 of 2 uploaded",
    docs: [
      {
        icon: "🏔️",
        name: "IMF Certified Guide ID",
        sub: "Uploaded Jan 2025 · Valid",
        status: "✓ Verified",
        statusColor: C.green,
        urgent: false,
      },
      {
        icon: "🏥",
        name: "First Aid Certification",
        sub: "Uploaded Mar 2025 · Valid",
        status: "✓ Verified",
        statusColor: C.green,
        urgent: false,
      },
    ],
  },
  {
    title: "🚕 Cab / Taxi",
    count: "1 of 3 · Under Review",
    docs: [
      {
        icon: "🚗",
        name: "Commercial RC Document",
        sub: "Uploaded Jul 1, 2025 · Under review",
        status: "⏳ Review",
        statusColor: C.blue,
        urgent: false,
        review: true,
      },
      {
        icon: "📋",
        name: "Route / Area Permit",
        sub: "Not uploaded · Required",
        status: "Upload",
        statusColor: "#B8AFA6",
        urgent: false,
      },
      {
        icon: "🪪",
        name: "Driver's Commercial Licence",
        sub: "Not uploaded · Required",
        status: "Upload",
        statusColor: "#B8AFA6",
        urgent: false,
      },
    ],
  },
];

export default function DocumentsScreen() {
  return (
    <View style={{ flex: 1, backgroundColor: C.cream }}>
      <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
        {/* Upload progress */}
        <View
          style={{
            marginHorizontal: 16,
            marginTop: 12,
            marginBottom: 10,
            backgroundColor: "#fff",
            borderWidth: 1.5,
            borderColor: C.border,
            borderRadius: 12,
            padding: 11,
          }}
        >
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 6,
            }}
          >
            <Text style={{ fontSize: 11, fontWeight: "600", color: C.navy }}>
              Upload Progress
            </Text>
            <Text style={{ fontSize: 12, fontWeight: "700", color: C.amber }}>
              8 of 11 uploaded
            </Text>
          </View>
          <View
            style={{
              backgroundColor: C.border,
              borderRadius: 20,
              height: 6,
              overflow: "hidden",
              marginBottom: 4,
            }}
          >
            <View
              style={{
                width: "73%",
                height: "100%",
                backgroundColor: C.amber,
                borderRadius: 20,
              }}
            />
          </View>
          <Text style={{ fontSize: 9, color: C.muted }}>
            3 documents missing — listing visibility may be limited
          </Text>
        </View>

        {/* Expiry alert */}
        <View
          style={{
            marginHorizontal: 16,
            marginBottom: 10,
            backgroundColor: C.amberLight,
            borderLeftWidth: 3,
            borderLeftColor: C.amber,
            borderRadius: 10,
            padding: 10,
            flexDirection: "row",
            gap: 8,
          }}
        >
          <Text style={{ fontSize: 13 }}>⚠️</Text>
          <Text
            style={{ fontSize: 10, color: "#8B6A3A", lineHeight: 15, flex: 1 }}
          >
            <Text style={{ fontWeight: "700" }}>
              1 document expiring in 28 days
            </Text>{" "}
            — Fire Safety Certificate. Upload renewal to avoid listing
            suspension.
          </Text>
        </View>

        {DOC_SECTIONS.map((sec) => (
          <View key={sec.title}>
            <View
              style={{
                marginHorizontal: 16,
                marginBottom: 6,
                backgroundColor: C.cream2,
                borderRadius: 8,
                padding: 8,
                flexDirection: "row",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <Text style={{ fontSize: 11, fontWeight: "600", color: C.navy }}>
                {sec.title}
              </Text>
              <Text style={{ fontSize: 10, color: C.muted }}>{sec.count}</Text>
            </View>
            <View style={{ paddingHorizontal: 16 }}>
              {sec.docs.map((d, i) => (
                <TouchableOpacity
                  key={i}
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 10,
                    backgroundColor: d.urgent
                      ? C.amberLight
                      : d.review
                        ? C.blueBg
                        : "#fff",
                    borderWidth: 1.5,
                    borderColor: d.urgent
                      ? C.amber
                      : d.review
                        ? C.blue
                        : C.border,
                    borderRadius: 10,
                    padding: 10,
                    marginBottom: 8,
                  }}
                >
                  <View
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: 9,
                      backgroundColor: C.cream2,
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Text style={{ fontSize: 17 }}>{d.icon}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text
                      style={{ fontSize: 11, fontWeight: "500", color: C.text }}
                    >
                      {d.name}
                    </Text>
                    <Text style={{ fontSize: 10, color: C.muted }}>
                      {d.sub}
                    </Text>
                  </View>
                  <Text
                    style={{
                      fontSize: 10,
                      fontWeight: "600",
                      color: d.statusColor,
                    }}
                  >
                    {d.status}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        ))}
        <View style={{ height: 24 }} />
      </ScrollView>
    </View>
  );
}
