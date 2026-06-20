import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { KeyboardAvoidingView, Platform, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
    TrekGuideFormProvider,
    useTrekGuideForm,
} from "./trek-guide/form/TrekGuideFormik";
import StepCancellationPolicy from "./trek-guide/steps/StepCancellationPolicy";
import StepGuideTypeId from "./trek-guide/steps/StepGuideTypeId";
import StepInclusionsPhotos from "./trek-guide/steps/StepInclusionsPhotos";
import StepItinerary from "./trek-guide/steps/StepItinerary";
import StepPricingAvailability from "./trek-guide/steps/StepPricingAvailability";
import StepProfileContact from "./trek-guide/steps/StepProfileContact";
import StepReviewSubmit from "./trek-guide/steps/StepReviewSubmit";
import StepSafetyDetails from "./trek-guide/steps/StepSafetyDetails";
import StepTrekDetails from "./trek-guide/steps/StepTrekDetails";
import StepVerificationDocs from "./trek-guide/steps/StepVerificationDocs";
import type { TrekGuideFormValues } from "./trek-guide/types";

// ── Forest green colour tokens ────────────────────────────────────────────

const FOREST = "#1E5631";
const FOREST_ACCENT = "#4CAF75";
const FOREST_MID = "#2D7A47";

// ── Step metadata ─────────────────────────────────────────────────────────

const TOTAL_STEPS = 10;

const STEPS = [
  {
    label: "What kind of trek professional are you?",
    description: "Your type shapes your profile and verification needs",
  },
  {
    label: "Profile & contact details",
    description: "Your public guide profile shown to trekkers",
  },
  {
    label: "Trek details",
    description: "Add your first trek. You can list multiple treks.",
  },
  {
    label: "Day-wise itinerary",
    description: "Build a detailed day-by-day trek plan",
  },
  {
    label: "What's included & trek photos",
    description: "Be specific so trekkers know what to pack",
  },
  {
    label: "Safety details",
    description: "Required section — shown prominently to trekkers",
  },
  {
    label: "Pricing & available dates",
    description: "Set rates and departure slots",
  },
  {
    label: "Cancellation & policies",
    description: "Shown to trekkers before they book",
  },
  {
    label: "Identity & verification",
    description: "Unlocks Verified Guide badge and higher search ranking",
  },
  {
    label: "Review & go live",
    description: "Preview your guide profile before submitting",
  },
];

// ── Inner navigator ───────────────────────────────────────────────────────

function StepNavigator() {
  const { currentStep, totalSteps, goNext, goBack, isSubmitting } =
    useTrekGuideForm();

  const step = STEPS[currentStep - 1];
  const isFirstStep = currentStep === 1;
  const isLastStep = currentStep === totalSteps;

  return (
    <>
      <SafeAreaView
        style={{ flex: 1, backgroundColor: FOREST }}
        edges={["top", "bottom"]}
      >
        <StatusBar style="light" animated />

        {/* ── Header ── */}
        <View
          style={{
            backgroundColor: FOREST,
            paddingHorizontal: 20,
            paddingTop: 10,
            paddingBottom: 22,
          }}
        >
          {/* Back + progress bar row */}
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

            {/* Progress bar — 10 segments */}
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
                        ? "rgba(255,255,255,0.55)" // done
                        : i + 1 === currentStep
                          ? FOREST_ACCENT // active
                          : "rgba(255,255,255,0.18)", // upcoming
                  }}
                />
              ))}
            </View>
          </View>

          {/* Step tag */}
          <Text
            style={{
              fontSize: 10,
              fontWeight: "600",
              color: FOREST_ACCENT,
              letterSpacing: 0.8,
              textTransform: "uppercase",
              marginBottom: 5,
            }}
          >
            Guide Listing · Step {currentStep} of {totalSteps}
          </Text>

          {/* Title */}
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

          {/* Subtitle */}
          <Text
            style={{
              fontSize: 11,
              color: "rgba(255,255,255,0.5)",
            }}
          >
            {step.description}
          </Text>
        </View>

        {/* ── Step body + Footer (keyboard-aware) ── */}
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          keyboardVerticalOffset={0}
        >
          {/* ── Step body ── */}
          <View style={{ flex: 1, backgroundColor: "#F7F5F1" }}>
            {currentStep === 1 && <StepGuideTypeId />}
            {currentStep === 2 && <StepProfileContact />}
            {currentStep === 3 && <StepTrekDetails />}
            {currentStep === 4 && <StepItinerary />}
            {currentStep === 5 && <StepInclusionsPhotos />}
            {currentStep === 6 && <StepSafetyDetails />}
            {currentStep === 7 && <StepPricingAvailability />}
            {currentStep === 8 && <StepCancellationPolicy />}
            {currentStep === 9 && <StepVerificationDocs />}
            {currentStep === 10 && <StepReviewSubmit />}
          </View>

          {/* ── Footer nav ── */}
          <SafeAreaView
            edges={["bottom"]}
            style={{
              backgroundColor: "#fff",
              borderTopWidth: 1,
              borderTopColor: "#DDD5C8",
              paddingHorizontal: 16,
              paddingTop: 12,
            }}
          >
            {isLastStep ? (
              // Step 10: vertical stack — Submit + Save as Draft
              <View style={{ gap: 8 }}>
                <TouchableOpacity
                  onPress={goNext}
                  disabled={isSubmitting}
                  style={{
                    height: 52,
                    borderRadius: 38,
                    backgroundColor: isSubmitting ? "#A8C0B0" : FOREST_MID,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Text
                    style={{
                      color: "#fff",
                      fontWeight: "700",
                      fontSize: 15,
                    }}
                  >
                    {isSubmitting ? "Submitting…" : "Submit for Review 🚀"}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={{
                    height: 48,
                    borderRadius: 38,
                    borderWidth: 1.5,
                    borderColor: "#DDD5C8",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Text
                    style={{
                      color: "#5A5050",
                      fontWeight: "600",
                      fontSize: 14,
                    }}
                  >
                    Save as Draft
                  </Text>
                </TouchableOpacity>
              </View>
            ) : isFirstStep ? (
              // Step 1: full-width Continue button
              <TouchableOpacity
                onPress={goNext}
                style={{
                  height: 52,
                  borderRadius: 38,
                  backgroundColor: FOREST_MID,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Text style={{ color: "#fff", fontWeight: "700", fontSize: 16 }}>
                  Continue
                </Text>
              </TouchableOpacity>
            ) : (
              // Steps 2–9: Back + Save & Next
              <View style={{ flexDirection: "row", gap: 12 }}>
                <TouchableOpacity
                  onPress={goBack}
                  style={{
                    flex: 1,
                    height: 52,
                    borderRadius: 38,
                    borderWidth: 1.5,
                    borderColor: "#DDD5C8",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Text
                    style={{
                      color: "#5A5050",
                      fontWeight: "700",
                      fontSize: 14,
                    }}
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
                    backgroundColor: isSubmitting ? "#A8C0B0" : FOREST_MID,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Text
                    style={{
                      color: "#fff",
                      fontWeight: "700",
                      fontSize: 14,
                    }}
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

// ── Root — provides Formik context ───────────────────────────────────────

export default function AddTrekGuideScreen() {
  const router = useRouter();

  const handleSubmit = async (values: TrekGuideFormValues) => {
    console.log("✅ Trek guide listing submitted:", values);
    // await api.createTrekGuideListing(values);
    router.back();
  };

  return (
    <TrekGuideFormProvider
      totalSteps={TOTAL_STEPS}
      onSubmit={handleSubmit}
      onBack={() => router.back()}
    >
      <StepNavigator />
    </TrekGuideFormProvider>
  );
}
