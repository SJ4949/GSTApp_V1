import { DataIcon } from "@/components/ui/DataIcon";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useState } from "react";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { StepColors, useStepColors } from "@/theme/stepColors";

const REQUIRED_DOCS = [
  {
    id: "pan",
    icon: "idcard",
    name: "PAN Card / Business PAN",
    status: "uploaded",
    size: "2.1 MB",
  },
  {
    id: "gst",
    icon: "gst",
    name: "GST Registration Certificate",
    status: "uploaded",
    size: "1.8 MB",
  },
  {
    id: "fssai",
    icon: "restaurant",
    name: "FSSAI License",
    status: "pending",
    size: "",
  },
];

export default function ListingCreateStep3() {
  const C = useStepColors();
  const router = useRouter();
  const [docs, setDocs] = useState(REQUIRED_DOCS);

  function upload(id: string) {
    setDocs((p) =>
      p.map((d) =>
        d.id === id ? { ...d, status: "uploaded", size: "1.5 MB" } : d,
      ),
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.cream }} edges={["top", "bottom"]}>
      <StatusBar style="dark" backgroundColor={C.navy} />
      <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
        <View
          style={{
            backgroundColor: C.ink,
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
                Documents
              </Text>
              <Text style={{ fontSize: 10, color: "rgba(255,255,255,0.48)" }}>
                🏨 Hotels & Homestays — Step 3 of 5
              </Text>
            </View>
          </View>
        </View>

        <View
          style={{ paddingHorizontal: 16, paddingTop: 10, paddingBottom: 4 }}
        >
          <View
            style={{
              height: 4,
              backgroundColor: C.border,
              borderRadius: 2,
              overflow: "hidden",
            }}
          >
            <View
              style={{
                height: "100%",
                width: "60%",
                backgroundColor: C.amber,
                borderRadius: 2,
              }}
            />
          </View>
          <Text
            style={{
              fontSize: 9,
              color: C.muted,
              textAlign: "right",
              marginTop: 3,
            }}
          >
            Step 3 of 5: Documents
          </Text>
        </View>

        <View
          style={{ paddingHorizontal: 16, paddingBottom: 24, paddingTop: 8 }}
        >
          <View
            style={{
              backgroundColor: C.amberLight,
              borderLeftWidth: 3,
              borderLeftColor: C.amber,
              borderRadius: 10,
              padding: 10,
              flexDirection: "row",
              gap: 8,
              marginBottom: 14,
            }}
          >
            <Text style={{ fontSize: 13 }}>📋</Text>
            <Text
              style={{
                fontSize: 10,
                color: C.amber,
                flex: 1,
                lineHeight: 15,
              }}
            >
              Upload all required documents. Your listing goes live only after
              admin verification (24–48h).
            </Text>
          </View>

          {docs.map((doc) => {
            const uploaded = doc.status === "uploaded";
            return (
              <TouchableOpacity
                key={doc.id}
                onPress={() => !uploaded && upload(doc.id)}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 9,
                  backgroundColor: C.surface,
                  borderWidth: 1.5,
                  borderColor: uploaded ? C.green : C.border,
                  borderRadius: 10,
                  padding: 12,
                  marginBottom: 8,
                }}
              >
                <View
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 9,
                    backgroundColor: uploaded ? C.greenBg : C.cream2,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <DataIcon glyph={doc.icon} size={17} color={C.blue} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text
                    style={{ fontSize: 11, fontWeight: "500", color: C.text }}
                  >
                    {doc.name}
                  </Text>
                  {uploaded ? (
                    <Text style={{ fontSize: 9, color: C.green }}>
                      {doc.size} · Uploaded ✓
                    </Text>
                  ) : (
                    <Text
                      style={{
                        fontSize: 10,
                        fontWeight: "600",
                        color: C.amber,
                      }}
                    >
                      Tap to upload
                    </Text>
                  )}
                </View>
                {uploaded ? (
                  <TouchableOpacity
                    onPress={() =>
                      setDocs((p) =>
                        p.map((d) =>
                          d.id === doc.id
                            ? { ...d, status: "pending", size: "" }
                            : d,
                        ),
                      )
                    }
                  >
                    <Text style={{ fontSize: 10, color: C.red }}>Remove</Text>
                  </TouchableOpacity>
                ) : (
                  <Text style={{ fontSize: 14, color: C.muted }}>+</Text>
                )}
              </TouchableOpacity>
            );
          })}

          <View
            style={{
              backgroundColor: C.blueBg,
              borderRadius: 10,
              padding: 10,
              flexDirection: "row",
              gap: 8,
              marginBottom: 16,
              marginTop: 4,
            }}
          >
            <Text style={{ fontSize: 13 }}>ℹ️</Text>
            <Text
              style={{ fontSize: 10, color: C.blue, flex: 1, lineHeight: 15 }}
            >
              You can submit your listing and upload missing documents within 7
              days. Listing will go live once all docs are approved.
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
                style={{ fontSize: 12, fontWeight: "500", color: C.muted }}
              >
                Back
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() =>
                router.push("/(app)/biz/listing-create/step4" as any)
              }
              style={{
                flex: 1,
                backgroundColor: C.amber,
                borderRadius: 10,
                padding: 12,
                alignItems: "center",
              }}
            >
              <Text style={{ fontSize: 12, fontWeight: "600", color: "#fff" }}>
                Continue
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
