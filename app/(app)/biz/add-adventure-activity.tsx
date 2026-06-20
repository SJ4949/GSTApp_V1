import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { KeyboardAvoidingView, Platform, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
    AdventureActivityFormProvider,
    useAAForm,
} from "./adventure-activity/form/AdventureActivityFormik";
import StepActivityDetails from "./adventure-activity/steps/StepActivityDetails";
import StepActivityManager from "./adventure-activity/steps/StepActivityManager";
import StepCancellationPolicy from "./adventure-activity/steps/StepCancellationPolicy";
import StepOperatingRegions from "./adventure-activity/steps/StepOperatingRegions";
import StepOperatorDocuments from "./adventure-activity/steps/StepOperatorDocuments";
import StepOperatorTypeId from "./adventure-activity/steps/StepOperatorTypeId";
import StepPricingSlots from "./adventure-activity/steps/StepPricingSlots";
import StepProfileContact from "./adventure-activity/steps/StepProfileContact";
import StepReviewSubmit from "./adventure-activity/steps/StepReviewSubmit";
import StepSafetyCompliance from "./adventure-activity/steps/StepSafetyCompliance";
import type { AdventureActivityFormValues } from "./adventure-activity/types";

// ── Violet colour tokens ──────────────────────────────────────────────────
const VIOLET = "#3A1A6B";
const VIOLET_MID = "#5B2D9E";
const VIOLET_ACCENT = "#8B5CF6";

const TOTAL_STEPS = 10;

const STEPS = [
  {
    label: "What kind of adventure operator are you?",
    description: "Your type shapes your profile & compliance needs",
  },
  {
    label: "Profile & contact details",
    description: "Shown publicly on every activity listing page",
  },
  {
    label: "Operating regions",
    description: "Where adventurers meet you and where activities happen",
  },
  {
    label: "Your activities",
    description: "Add all activities you offer. Each gets its own listing.",
  },
  {
    label: "Activity details",
    description: "Fill in details for the selected activity",
  },
  {
    label: "Safety & compliance",
    description: "Mandatory — reviewed before approval, shown to participants",
  },
  {
    label: "Operator documents",
    description: "Identity, certifications, permits & business documents",
  },
  {
    label: "Pricing & time slots",
    description: "Set rates and recurring session schedule",
  },
  {
    label: "Cancellation & weather policy",
    description: "Shown to participants before they confirm booking",
  },
  {
    label: "Review & go live",
    description: "Preview your operator profile before submitting for review",
  },
];

function StepNavigator() {
  const { currentStep, totalSteps, goNext, goBack, isSubmitting } = useAAForm();
  const step = STEPS[currentStep - 1];
  const isFirstStep = currentStep === 1;
  const isLastStep = currentStep === totalSteps;

  return (
    <>
      <SafeAreaView
        style={{ flex: 1, backgroundColor: VIOLET }}
        edges={["top", "bottom"]}
      >
        <StatusBar style="light" />

        <View
          style={{
            backgroundColor: VIOLET,
            paddingHorizontal: 20,
            paddingTop: 10,
            paddingBottom: 22,
          }}
        >
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 12,
              marginBottom: 14,
            }}
          >
            <TouchableOpacity
              onPress={goBack}
              style={{
                width: 32,
                height: 32,
                borderRadius: 16,
                backgroundColor: "rgba(255,255,255,0.15)",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Feather name="chevron-left" size={18} color="#fff" />
            </TouchableOpacity>
            {/* 10 progress segments */}
            <View style={{ flex: 1, flexDirection: "row", gap: 3 }}>
              {Array.from({ length: totalSteps }).map((_, i) => (
                <View
                  key={i}
                  style={{
                    flex: 1,
                    height: 3,
                    borderRadius: 2,
                    backgroundColor:
                      i + 1 < currentStep
                        ? "rgba(255,255,255,0.55)"
                        : i + 1 === currentStep
                          ? VIOLET_ACCENT
                          : "rgba(255,255,255,0.18)",
                  }}
                />
              ))}
            </View>
          </View>
          <Text
            style={{
              fontSize: 10,
              fontWeight: "600",
              color: VIOLET_ACCENT,
              letterSpacing: 0.8,
              textTransform: "uppercase",
              marginBottom: 5,
            }}
          >
            Adventure Onboarding · Step {currentStep} of {totalSteps}
          </Text>
          <Text
            style={{
              fontSize: 20,
              fontWeight: "700",
              color: "#fff",
              lineHeight: 26,
              marginBottom: 4,
            }}
          >
            {step.label}
          </Text>
          <Text style={{ fontSize: 11, color: "rgba(255,255,255,0.5)" }}>
            {step.description}
          </Text>
        </View>

        {/* ── Step body + Footer (keyboard-aware) ── */}
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          keyboardVerticalOffset={0}
        >
          <View style={{ flex: 1, backgroundColor: "#F7F5FC" }}>
            {currentStep === 1 && <StepOperatorTypeId />}
            {currentStep === 2 && <StepProfileContact />}
            {currentStep === 3 && <StepOperatingRegions />}
            {currentStep === 4 && <StepActivityManager />}
            {currentStep === 5 && <StepActivityDetails />}
            {currentStep === 6 && <StepSafetyCompliance />}
            {currentStep === 7 && <StepOperatorDocuments />}
            {currentStep === 8 && <StepPricingSlots />}
            {currentStep === 9 && <StepCancellationPolicy />}
            {currentStep === 10 && <StepReviewSubmit />}
          </View>

          {/* ── Footer nav ── */}
          <SafeAreaView
            edges={["bottom"]}
            style={{
              backgroundColor: "#fff",
              borderTopWidth: 1,
              borderTopColor: "#DDD5EE",
              paddingHorizontal: 16,
              paddingTop: 12,
            }}
          >
            {isLastStep ? (
              <View style={{ gap: 8 }}>
                <TouchableOpacity
                  onPress={goNext}
                  disabled={isSubmitting}
                  style={{
                    height: 52,
                    borderRadius: 38,
                    backgroundColor: isSubmitting ? "#9B7DC8" : VIOLET_MID,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Text
                    style={{ color: "#fff", fontWeight: "700", fontSize: 15 }}
                  >
                    {isSubmitting ? "Submitting…" : "Submit for Review 🚀"}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={{
                    height: 48,
                    borderRadius: 38,
                    borderWidth: 1.5,
                    borderColor: "#DDD5EE",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Text
                    style={{ color: "#5A5060", fontWeight: "600", fontSize: 14 }}
                  >
                    Save as Draft
                  </Text>
                </TouchableOpacity>
              </View>
            ) : isFirstStep ? (
              <TouchableOpacity
                onPress={goNext}
                style={{
                  height: 52,
                  borderRadius: 38,
                  backgroundColor: VIOLET_MID,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Text style={{ color: "#fff", fontWeight: "700", fontSize: 16 }}>
                  Continue
                </Text>
              </TouchableOpacity>
            ) : (
              <View style={{ flexDirection: "row", gap: 12 }}>
                <TouchableOpacity
                  onPress={goBack}
                  style={{
                    flex: 1,
                    height: 52,
                    borderRadius: 38,
                    borderWidth: 1.5,
                    borderColor: "#DDD5EE",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Text
                    style={{ color: "#5A5060", fontWeight: "700", fontSize: 14 }}
                  >
                    Back
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={goNext}
                  disabled={isSubmitting}
                  style={{
                    flex: 1,
                    height: 52,
                    borderRadius: 38,
                    backgroundColor: isSubmitting ? "#9B7DC8" : VIOLET_MID,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Text
                    style={{ color: "#fff", fontWeight: "700", fontSize: 14 }}
                  >
                    {isSubmitting ? "Saving…" : "Save & Next"}
                  </Text>
                </TouchableOpacity>
              </View>
            )}
          </SafeAreaView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </>
  );
}

export default function AddAdventureActivityScreen() {
  const router = useRouter();

  const handleSubmit = async (values: AdventureActivityFormValues) => {
    console.log("✅ Adventure activity operator submitted:", values);
    // await api.createAdventureActivityListing(values);
    router.back();
  };

  return (
    <AdventureActivityFormProvider
      totalSteps={TOTAL_STEPS}
      onSubmit={handleSubmit}
      onBack={() => router.back()}
    >
      <StepNavigator />
    </AdventureActivityFormProvider>
  );
}
