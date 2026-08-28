import { useCreateDraftMutation, useSubmitDraftMutation } from "@/store/apiSlice";
import { useLocalSearchParams, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { StepColors, useStepColors } from "@/theme/stepColors";

// Frontend category id → backend listingType
const CAT_TO_LISTING_TYPE: Record<string, string> = {
  hotel:     "hotel",
  travel:    "travel_agent",
  trek:      "trek_guide",
  adventure: "adventure_activity",
  cab:       "taxi_driver",
  ride:      "ride_rental",
  gear:      "gear_apparel",
};

const CAT_LABEL: Record<string, string> = {
  hotel: "Hotels & Homestays", travel: "Travel Agents", trek: "Trek Guides",
  adventure: "Adventure Activities", cab: "Cab / Taxi", ride: "Ride Rentals",
  gear: "Gear & Apparel",
};

const PLAN_LABEL: Record<string, string> = { free: "Free Plan", standard: "Standard", premium: "Premium" };

function StepDots({ current, total }: { current: number; total: number }) {
  const C = useStepColors();
  return (
    <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, paddingVertical: 10 }}>
      {Array.from({ length: total }).map((_, i) => (
        <View key={i} style={{
          height: 8, borderRadius: 4,
          backgroundColor: i < current ? C.green : i === current ? C.amber : C.border,
          width: i === current ? 24 : 8,
        }} />
      ))}
    </View>
  );
}

export default function BizSignupStep5() {
  const C = useStepColors();
  const router = useRouter();
  const { bizName, categories: categoriesJson, plan, street, city, state, pin, areas: areasJson } =
    useLocalSearchParams<{
      bizName: string; categories: string; plan: string;
      street: string; city: string; state: string; pin: string; areas: string;
    }>();

  const [gst, setGst] = useState("");
  const [pan, setPan] = useState("");
  const [createDraft] = useCreateDraftMutation();
  const [submitDraft] = useSubmitDraftMutation();
  const [loading, setLoading] = useState(false);

  const cats: string[] = (() => { try { return JSON.parse(categoriesJson ?? "[]"); } catch { return []; } })();
  const areas: string[] = (() => { try { return JSON.parse(areasJson ?? "[]"); } catch { return []; } })();
  const primaryListingType = CAT_TO_LISTING_TYPE[cats[0]] ?? "hotel";
  const catLabels = cats.map((c) => CAT_LABEL[c] ?? c).join(" · ") || "Not set";
  const location = [city, state].filter(Boolean).join(", ") || "Not provided";

  async function handleCreate() {
    setLoading(true);
    try {
      const formData: Record<string, any> = {
        businessName: bizName,
        categories: cats.map((c) => CAT_TO_LISTING_TYPE[c] ?? c),
        plan: plan ?? "free",
        city: city ?? "",
        state: state ?? "",
        street: street ?? "",
        pin: pin ?? "",
        areas,
        title: bizName,
      };
      if (gst.trim()) formData.gst = gst.trim().toUpperCase();
      if (pan.trim()) formData.pan = pan.trim().toUpperCase();

      const draftResult = await createDraft({
        listingType: primaryListingType,
        formData,
        currentStep: 1,
      }).unwrap();

      const draftId = draftResult?.data?.id ?? draftResult?.id;
      if (!draftId) throw new Error("Draft ID missing");

      await submitDraft(draftId).unwrap();

      Alert.alert(
        "🎉 Account Created!",
        "Welcome to GST Travel. Your first listing is under review. Let's add more!",
        [{ text: "Get Started", onPress: () => router.replace("/(app)/(tabs)/home" as any) }],
      );
    } catch (err: any) {
      const msg = err?.data?.message ?? err?.data?.error ?? "Something went wrong. Please try again.";
      Alert.alert("Error", msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.surface }} edges={["top", "bottom"]}>
      <StatusBar style="dark" backgroundColor={C.navy} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
        <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
          <View style={{ backgroundColor: C.ink, paddingHorizontal: 20, paddingTop: 30, paddingBottom: 24, alignItems: "center" }}>
            <Text style={{ fontSize: 32, marginBottom: 8 }}>✅</Text>
            <Text style={{ fontSize: 22, fontWeight: "700", color: "#fff", marginBottom: 4 }}>Almost Done!</Text>
            <Text style={{ fontSize: 11, color: "rgba(255,255,255,0.5)" }}>Optional tax details (add later)</Text>
          </View>

          <StepDots current={4} total={5} />
          <Text style={{ fontSize: 10, fontWeight: "600", color: C.muted, textAlign: "center", textTransform: "uppercase", letterSpacing: 0.8, marginBottom: 12 }}>
            Step 5 of 5 — Review & Submit
          </Text>

          <View style={{ paddingHorizontal: 16, paddingBottom: 24 }}>
            <View style={{
              backgroundColor: C.amberLight, borderLeftWidth: 3, borderLeftColor: C.amber,
              borderRadius: 10, padding: 10, flexDirection: "row", gap: 8, marginBottom: 16,
            }}>
              <Text style={{ fontSize: 13 }}>📋</Text>
              <Text style={{ fontSize: 10, color: C.amber, flex: 1, lineHeight: 15 }}>
                GST and PAN are required before your listing goes live. Skip now and add in Profile → Payment Details.
              </Text>
            </View>

            <View style={{ marginBottom: 11 }}>
              <Text style={lbl(C)}>GST Number <Text style={{ color: C.faint, fontWeight: "400", textTransform: "none" }}>(optional now)</Text></Text>
              <TextInput
                value={gst}
                onChangeText={setGst}
                style={inp(C)}
                placeholder="29XXXXX1234Z1XX"
                placeholderTextColor={C.muted}
                autoCapitalize="characters"
              />
            </View>
            <View style={{ marginBottom: 16 }}>
              <Text style={lbl(C)}>PAN Number <Text style={{ color: C.faint, fontWeight: "400", textTransform: "none" }}>(optional now)</Text></Text>
              <TextInput
                value={pan}
                onChangeText={setPan}
                style={inp(C)}
                placeholder="ABCDE1234F"
                placeholderTextColor={C.muted}
                autoCapitalize="characters"
              />
            </View>

            {/* Summary */}
            <Text style={secDiv(C)}>Summary</Text>
            <View style={{ backgroundColor: C.surface, borderWidth: 1.5, borderColor: C.border, borderRadius: 12, padding: 12, marginBottom: 16 }}>
              {[
                ["Business Name", bizName || "—"],
                ["Categories", catLabels],
                ["Plan", PLAN_LABEL[plan ?? "free"] ?? plan ?? "Free Plan"],
                ["Location", location],
                ...(areas.length ? [["Areas", areas.join(", ")]] : []),
              ].map(([k, v]) => (
                <View key={k} style={{ flexDirection: "row", justifyContent: "space-between", paddingVertical: 7, borderBottomWidth: 1, borderBottomColor: C.border }}>
                  <Text style={{ fontSize: 11, color: C.muted }}>{k}</Text>
                  <Text style={{ fontSize: 11, fontWeight: "500", color: k === "Plan" ? C.amber : C.text, flex: 1, textAlign: "right", marginLeft: 12 }}>{v}</Text>
                </View>
              ))}
            </View>

            <View style={{ flexDirection: "row", gap: 8 }}>
              <TouchableOpacity
                onPress={() => router.back()}
                style={{ flex: 1, borderWidth: 1.5, borderColor: C.border, borderRadius: 10, padding: 12, alignItems: "center" }}
              >
                <Text style={{ fontSize: 12, fontWeight: "500", color: C.muted }}>Back</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleCreate}
                disabled={loading}
                style={{ flex: 1, backgroundColor: loading ? C.border : C.amber, borderRadius: 10, padding: 12, alignItems: "center" }}
              >
                <Text style={{ fontSize: 12, fontWeight: "600", color: "#fff" }}>
                  {loading ? "Setting up…" : "Create Account 🎉"}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const secDiv = (C: StepColors) => ({
  fontSize: 10, fontWeight: "600" as const, letterSpacing: 0.7,
  textTransform: "uppercase" as const, color: C.muted, marginBottom: 8,
  paddingBottom: 4, borderBottomWidth: 1, borderBottomColor: C.border,
});
const lbl = (C: StepColors) => ({
  fontSize: 10, fontWeight: "600" as const, letterSpacing: 0.7,
  textTransform: "uppercase" as const, color: C.muted, marginBottom: 4,
});
const inp = (C: StepColors) => ({
  backgroundColor: C.surface, borderWidth: 1.5, borderColor: C.border,
  borderRadius: 10, paddingHorizontal: 12, paddingVertical: 9,
  fontSize: 12, color: C.text, minHeight: 36,
});
