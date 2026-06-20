import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { KeyboardAvoidingView, Platform, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
    PKG_SUB_STEP_LABELS,
    TravelAgentFormProvider,
    useTravelAgentForm,
} from "./travel-agent/form/TravelAgentFormik";
import StepAgentTypeId from "./travel-agent/steps/StepAgentTypeId";
import StepInclusionsPhotos from "./travel-agent/steps/StepInclusionsPhotos";
import StepPackageDetails from "./travel-agent/steps/StepPackageDetails";
import StepPackageTiers from "./travel-agent/steps/StepPackageTiers";
import StepPoliciesTrust from "./travel-agent/steps/StepPoliciesTrust";
import StepPricingAvailability from "./travel-agent/steps/StepPricingAvailability";
import StepProfileContact from "./travel-agent/steps/StepProfileContact";
import StepReviewSubmit from "./travel-agent/steps/StepReviewSubmit";
import StepServicesRegions from "./travel-agent/steps/StepServicesRegions";
import StepVerificationDocs from "./travel-agent/steps/StepVerificationDocs";
import type { TravelAgentFormValues } from "./travel-agent/types";

// ── Teal colour tokens ──────────────────────────────────────────────────────
const TEAL = "#0D7377";
const TEAL_ACCENT = "#4DD9DC";

const TOTAL_STEPS = 7;

const STEPS = [
  {
    label: "What kind of travel professional are you?",
    description: "This shapes your profile, badge & verification requirements",
  },
  {
    label: "Profile & contact details",
    description: "Shown publicly on your listing page",
  },
  {
    label: "Services, regions & languages",
    description: "Customers search by destination & service — be specific",
  },
  {
    label: "Create your packages",
    description:
      "Add 1 or more packages. Same destination, different tiers = separate packages.",
  },
  {
    label: "Policies & trust settings",
    description: "Cancellation rules and customer safety",
  },
  {
    label: "Identity & verification",
    description: "Unlocks Verified Agent badge and higher search ranking",
  },
  {
    label: "Review & go live",
    description: "Preview your public profile before submitting for review",
  },
];

function StepNavigator() {
  const { currentStep, totalSteps, goNext, goBack, isSubmitting, pkgSubStep } =
    useTravelAgentForm();
  const step = STEPS[currentStep - 1];
  const isPackageSubStep = currentStep === 4 && pkgSubStep > 0;
  const headerLabel = isPackageSubStep ? PKG_SUB_STEP_LABELS[pkgSubStep] : step.label;
  const headerDescription = isPackageSubStep
    ? step.description
    : step.description;
  const isFirstStep = currentStep === 1;
  const isLastStep = currentStep === totalSteps;

  return (
    <>
      <SafeAreaView style={{ flex: 1, backgroundColor: TEAL }} edges={["top", "bottom"]}>
        <StatusBar style="light" animated />
        {/* ── Header ── */}
        <View
          style={{
            backgroundColor: TEAL,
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
                        ? "rgba(255,255,255,0.55)"
                        : i + 1 === currentStep
                          ? TEAL_ACCENT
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
              color: TEAL_ACCENT,
              letterSpacing: 0.8,
              textTransform: "uppercase",
              marginBottom: 5,
            }}
          >
            Agent Listing · Step {currentStep} of {totalSteps}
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
            {headerLabel}
          </Text>
          <Text style={{ fontSize: 11, color: "rgba(255,255,255,0.5)" }}>
            {headerDescription}
          </Text>
        </View>

        {/* ── Step body + Footer (keyboard-aware) ── */}
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          keyboardVerticalOffset={0}
        >
          {/* ── Step body ── */}
          <View style={{ flex: 1, backgroundColor: "#F9F6F2" }}>
            {currentStep === 1 && <StepAgentTypeId />}
            {currentStep === 2 && <StepProfileContact />}
            {currentStep === 3 && <StepServicesRegions />}
            {currentStep === 4 && pkgSubStep === 0 && <StepPackageTiers />}
            {currentStep === 4 && pkgSubStep === 1 && <StepPackageDetails />}
            {currentStep === 4 && pkgSubStep === 2 && <StepInclusionsPhotos />}
            {currentStep === 4 && pkgSubStep === 3 && <StepPricingAvailability />}
            {currentStep === 5 && <StepPoliciesTrust />}
            {currentStep === 6 && <StepVerificationDocs />}
            {currentStep === 7 && <StepReviewSubmit />}
          </View>

          {/* ── Footer nav ── */}
          <SafeAreaView
            edges={["bottom"]}
            style={{
              backgroundColor: "#fff",
              borderTopWidth: 1,
              borderTopColor: "#E8E0D5",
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
                    backgroundColor: isSubmitting ? "#7ABCBF" : TEAL,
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
                    borderColor: "#E8E0D5",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Text
                    style={{ color: "#5A5050", fontWeight: "600", fontSize: 14 }}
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
                  backgroundColor: TEAL,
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
                    borderColor: "#E8E0D5",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Text
                    style={{ color: "#5A5050", fontWeight: "700", fontSize: 14 }}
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
                    backgroundColor: isSubmitting ? "#7ABCBF" : TEAL,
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

export default function AddTravelAgentScreen() {
  const router = useRouter();

  const handleSubmit = async (values: TravelAgentFormValues) => {
    console.log("✅ Travel agent listing submitted:", values);
    // await api.createTravelAgentListing(values);
    router.back();
  };

  return (
    <TravelAgentFormProvider
      totalSteps={TOTAL_STEPS}
      onSubmit={handleSubmit}
      onBack={() => router.back()}
    >
      <StepNavigator />
    </TravelAgentFormProvider>
  );
}
