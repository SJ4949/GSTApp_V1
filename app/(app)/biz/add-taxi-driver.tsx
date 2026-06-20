import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { KeyboardAvoidingView, Platform, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
    TaxiDriverFormProvider,
    useTaxiDriverForm,
} from "./taxi-driver/form/TaxiDriverFormik";
import StepAvailability from "./taxi-driver/steps/StepAvailability";
import StepDriverDocs from "./taxi-driver/steps/StepDriverDocs";
import StepDriverTypeId from "./taxi-driver/steps/StepDriverTypeId";
import StepFaresPricing from "./taxi-driver/steps/StepFaresPricing";
import StepPersonalDetails from "./taxi-driver/steps/StepPersonalDetails";
import StepPoliciesSafety from "./taxi-driver/steps/StepPoliciesSafety";
import StepReviewSubmit from "./taxi-driver/steps/StepReviewSubmit";
import StepServiceArea from "./taxi-driver/steps/StepServiceArea";
import StepVehicleDetails from "./taxi-driver/steps/StepVehicleDetails";
import StepVehicleDocs from "./taxi-driver/steps/StepVehicleDocs";
import type { TaxiDriverFormValues } from "./taxi-driver/types";

// ── Royal blue colour tokens ───────────────────────────────────────────────
const ROYAL = "#1A3C8F";
const ROYAL_ACCENT = "#4A7FE8";
const ROYAL_MID = "#2352C4";

// ── Step metadata ─────────────────────────────────────────────────────────
const TOTAL_STEPS = 10;

const STEPS = [
  {
    label: "What kind of driver are you?",
    description: "Your type shapes your profile and document requirements",
  },
  {
    label: "Personal & contact details",
    description: "Shown on booking confirmations and public profile",
  },
  {
    label: "Vehicle details",
    description:
      "Add your primary vehicle. Fleet operators can add more later.",
  },
  {
    label: "Vehicle documents",
    description: "All mandatory — expired documents block listing activation",
  },
  {
    label: "Driver documents",
    description: "Identity, licence, and background verification",
  },
  {
    label: "Service area & coverage",
    description: "Where you pick up and where you can go",
  },
  {
    label: "Fares & pricing",
    description: "Set your rates — passengers see these before booking",
  },
  {
    label: "Availability & schedule",
    description: "When you're available — passengers filter by this",
  },
  {
    label: "Policies & safety",
    description: "Shown to passengers before booking",
  },
  {
    label: "Review & go live",
    description: "Preview your public driver profile before submitting",
  },
];

// ── Inner navigator ───────────────────────────────────────────────────────

function StepNavigator() {
  const { currentStep, totalSteps, goNext, goBack, isSubmitting } =
    useTaxiDriverForm();

  const step = STEPS[currentStep - 1];
  const isFirstStep = currentStep === 1;
  const isLastStep = currentStep === totalSteps;

  return (
    <>
      <SafeAreaView style={{ flex: 1, backgroundColor: ROYAL }} edges={["top", "bottom"]}>
        <StatusBar style="light" animated />

        <View
          style={{
            backgroundColor: ROYAL,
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
                          ? ROYAL_ACCENT // active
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
              color: ROYAL_ACCENT,
              letterSpacing: 0.8,
              textTransform: "uppercase",
              marginBottom: 5,
            }}
          >
            Driver Onboarding · Step {currentStep} of {totalSteps}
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
          <View style={{ flex: 1, backgroundColor: "#F7F6F2" }}>
            {currentStep === 1 && <StepDriverTypeId />}
            {currentStep === 2 && <StepPersonalDetails />}
            {currentStep === 3 && <StepVehicleDetails />}
            {currentStep === 4 && <StepVehicleDocs />}
            {currentStep === 5 && <StepDriverDocs />}
            {currentStep === 6 && <StepServiceArea />}
            {currentStep === 7 && <StepFaresPricing />}
            {currentStep === 8 && <StepAvailability />}
            {currentStep === 9 && <StepPoliciesSafety />}
            {currentStep === 10 && <StepReviewSubmit />}
          </View>

          {/* ── Footer nav ── */}
          <SafeAreaView
            edges={["bottom"]}
            style={{
              backgroundColor: "#fff",
              borderTopWidth: 1,
              borderTopColor: "#DDDAD0",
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
                    backgroundColor: isSubmitting ? "#8BA8E8" : ROYAL_MID,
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
                    {isSubmitting ? "Submitting…" : "Submit for Verification 🚀"}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={{
                    height: 48,
                    borderRadius: 38,
                    borderWidth: 1.5,
                    borderColor: "#DDDAD0",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Text
                    style={{
                      color: "#5A5550",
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
                  backgroundColor: ROYAL_MID,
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
                    borderColor: "#DDDAD0",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Text
                    style={{
                      color: "#5A5550",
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
                    backgroundColor: isSubmitting ? "#8BA8E8" : ROYAL_MID,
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

export default function AddTaxiDriverScreen() {
  const router = useRouter();

  const handleSubmit = async (values: TaxiDriverFormValues) => {
    console.log("✅ Taxi driver listing submitted:", values);
    // await api.createTaxiDriverListing(values);
    router.back();
  };

  return (
    <TaxiDriverFormProvider
      totalSteps={TOTAL_STEPS}
      onSubmit={handleSubmit}
      onBack={() => router.back()}
    >
      <StepNavigator />
    </TaxiDriverFormProvider>
  );
}
