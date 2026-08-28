import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { Alert, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { StepColors, useStepColors } from "@/theme/stepColors";

const CHECKLIST = [
  { ok: true, label: "Basic Details completed" },
  { ok: true, label: "6 photos uploaded" },
  {
    ok: false,
    label: "Documents: 2 of 3 uploaded — FSSAI pending",
    warn: true,
  },
  { ok: true, label: "Pricing & policies set" },
  { ok: true, label: "Terms accepted" },
];

export default function ListingCreateStep5() {
  const C = useStepColors();
  const router = useRouter();

  function handleSubmit() {
    Alert.alert(
      "🚀 Listing Submitted!",
      "Your listing is under review. Admin will approve within 24–48h. You'll be notified once it's live.",
      [
        {
          text: "View Listings",
          onPress: () => router.replace("/(app)/(tabs)/listings" as any),
        },
      ],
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
                Review & Submit
              </Text>
              <Text style={{ fontSize: 10, color: "rgba(255,255,255,0.48)" }}>
                🏨 Hotels & Homestays — Step 5 of 5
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
                width: "100%",
                backgroundColor: C.green,
                borderRadius: 2,
              }}
            />
          </View>
          <Text
            style={{
              fontSize: 9,
              color: C.green,
              textAlign: "right",
              marginTop: 3,
              fontWeight: "600",
            }}
          >
            All steps complete!
          </Text>
        </View>

        <View
          style={{ paddingHorizontal: 16, paddingBottom: 24, paddingTop: 8 }}
        >
          {/* AI Health Score */}
          <View
            style={{
              backgroundColor: C.tealBg,
              borderWidth: 1,
              borderColor: C.teal,
              borderRadius: 12,
              padding: 12,
              flexDirection: "row",
              alignItems: "center",
              gap: 12,
              marginBottom: 14,
            }}
          >
            <View
              style={{
                width: 48,
                height: 48,
                borderRadius: 24,
                borderWidth: 3,
                borderColor: C.green,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Text style={{ fontSize: 16, fontWeight: "700", color: C.green }}>
                82
              </Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text
                style={{
                  fontSize: 12,
                  fontWeight: "600",
                  color: C.teal,
                  marginBottom: 2,
                }}
              >
                Listing Health: Good
              </Text>
              <Text style={{ fontSize: 10, color: C.teal }}>
                Add 2 more photos to reach 90+ score
              </Text>
            </View>
          </View>

          {/* Checklist */}
          <Text style={secDiv(C)}>Submission Checklist</Text>
          <View
            style={{
              backgroundColor: C.surface,
              borderWidth: 1.5,
              borderColor: C.border,
              borderRadius: 12,
              overflow: "hidden",
              marginBottom: 12,
            }}
          >
            {CHECKLIST.map((item, i) => (
              <View
                key={i}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 9,
                  padding: 12,
                  borderBottomWidth: i < CHECKLIST.length - 1 ? 1 : 0,
                  borderBottomColor: C.border,
                }}
              >
                <Text
                  style={{
                    fontSize: 14,
                    color: item.ok ? (item.warn ? C.amber : C.green) : C.muted,
                  }}
                >
                  {item.ok ? (item.warn ? "⚠️" : "✅") : "⬜"}
                </Text>
                <Text style={{ fontSize: 11, color: C.text, flex: 1 }}>
                  {item.label}
                </Text>
              </View>
            ))}
          </View>

          <View
            style={{
              backgroundColor: C.amberLight,
              borderLeftWidth: 3,
              borderLeftColor: C.amber,
              borderRadius: 10,
              padding: 10,
              flexDirection: "row",
              gap: 8,
              marginBottom: 16,
            }}
          >
            <Text style={{ fontSize: 13 }}>ℹ️</Text>
            <Text
              style={{
                fontSize: 10,
                color: C.amber,
                flex: 1,
                lineHeight: 15,
              }}
            >
              You can submit now and upload the missing FSSAI document within 7
              days. Your listing will go live once all documents are approved by
              admin (24–48h).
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
              onPress={handleSubmit}
              style={{
                flex: 1,
                backgroundColor: C.green,
                borderRadius: 10,
                padding: 12,
                alignItems: "center",
              }}
            >
              <Text style={{ fontSize: 12, fontWeight: "600", color: "#fff" }}>
                Submit for Review 🚀
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const secDiv = (C: StepColors) => ({
  fontSize: 10,
  fontWeight: "600" as const,
  letterSpacing: 0.7,
  textTransform: "uppercase" as const,
  color: C.muted,
  marginBottom: 8,
  paddingBottom: 4,
  borderBottomWidth: 1,
  borderBottomColor: C.border,
});
