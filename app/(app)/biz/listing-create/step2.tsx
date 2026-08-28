import { Icon } from "@/components/ui/Icon";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useState } from "react";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { StepColors, useStepColors } from "@/theme/stepColors";

const DEMO_PHOTOS = ["🏔️", "🛏️", "🚿", "🌅", "🍽️", "🌲"];

export default function ListingCreateStep2() {
  const C = useStepColors();
  const router = useRouter();
  const [photos, setPhotos] = useState(DEMO_PHOTOS.slice(0, 3));

  function addPhoto() {
    if (photos.length < 20) setPhotos((p) => [...p, "📷"]);
  }
  function removePhoto(i: number) {
    setPhotos((p) => p.filter((_, idx) => idx !== i));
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
                Photos
              </Text>
              <Text style={{ fontSize: 10, color: "rgba(255,255,255,0.48)" }}>
                🏨 Hotels & Homestays — Step 2 of 5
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
                width: "40%",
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
            Step 2 of 5: Photos
          </Text>
        </View>

        <View
          style={{ paddingHorizontal: 16, paddingBottom: 24, paddingTop: 8 }}
        >
          <View
            style={{
              backgroundColor: C.blueBg,
              borderRadius: 10,
              padding: 10,
              flexDirection: "row",
              gap: 8,
              marginBottom: 12,
            }}
          >
            <Text style={{ fontSize: 13 }}>📸</Text>
            <Text
              style={{ fontSize: 10, color: C.blue, flex: 1, lineHeight: 15 }}
            >
              Add at least 5 photos. First photo is the cover. Max 20 photos.
              Min 1280×720px recommended.
            </Text>
          </View>

          {/* Photo grid */}
          <View
            style={{
              flexDirection: "row",
              flexWrap: "wrap",
              gap: 8,
              marginBottom: 12,
            }}
          >
            {photos.map((emoji, i) => (
              <View
                key={i}
                style={{
                  width: "30%",
                  aspectRatio: 1,
                  borderRadius: 10,
                  backgroundColor: C.cream2,
                  alignItems: "center",
                  justifyContent: "center",
                  position: "relative",
                }}
              >
                <Text style={{ fontSize: 36 }}>{emoji}</Text>
                {i === 0 && (
                  <View
                    style={{
                      position: "absolute",
                      top: 4,
                      left: 4,
                      backgroundColor: C.amber,
                      borderRadius: 4,
                      paddingHorizontal: 5,
                      paddingVertical: 2,
                    }}
                  >
                    <Text
                      style={{ fontSize: 7, fontWeight: "700", color: "#fff" }}
                    >
                      COVER
                    </Text>
                  </View>
                )}
                <TouchableOpacity
                  onPress={() => removePhoto(i)}
                  style={{
                    position: "absolute",
                    top: 4,
                    right: 4,
                    width: 18,
                    height: 18,
                    borderRadius: 9,
                    backgroundColor: "rgba(0,0,0,0.5)",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Icon name="close" size={10} color={C.muted} weight="bold" />
                </TouchableOpacity>
              </View>
            ))}
            {photos.length < 20 && (
              <TouchableOpacity
                onPress={addPhoto}
                style={{
                  width: "30%",
                  aspectRatio: 1,
                  borderRadius: 10,
                  borderWidth: 2,
                  borderColor: C.border,
                  borderStyle: "dashed",
                  backgroundColor: C.cream2,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Text style={{ fontSize: 26, color: C.muted }}>+</Text>
                <Text style={{ fontSize: 9, color: C.muted, marginTop: 2 }}>
                  Add photo
                </Text>
              </TouchableOpacity>
            )}
          </View>

          <Text style={{ fontSize: 10, color: C.muted, marginBottom: 16 }}>
            {photos.length} of 20 photos added
          </Text>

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
                router.push("/(app)/biz/listing-create/step3" as any)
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
