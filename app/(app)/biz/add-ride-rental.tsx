import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { KeyboardAvoidingView, Platform, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { BURNT, BURNT_ACCENT, BURNT_MID } from "./ride-rental/constants/colors";
import {
    RideRentalFormProvider,
    useRRForm,
} from "./ride-rental/form/RideRentalFormik";
import StepAvailabilityCalendar from "./ride-rental/steps/StepAvailabilityCalendar";
import StepCancellationPolicy from "./ride-rental/steps/StepCancellationPolicy";
import StepFleetManager from "./ride-rental/steps/StepFleetManager";
import StepOwnerDocuments from "./ride-rental/steps/StepOwnerDocuments";
import StepOwnerProfile from "./ride-rental/steps/StepOwnerProfile";
import StepOwnerTypeId from "./ride-rental/steps/StepOwnerTypeId";
import StepPricingRules from "./ride-rental/steps/StepPricingRules";
import StepReviewSubmit from "./ride-rental/steps/StepReviewSubmit";
import StepServiceArea from "./ride-rental/steps/StepServiceArea";
import StepVehicleDetails from "./ride-rental/steps/StepVehicleDetails";
import StepVehicleDocuments from "./ride-rental/steps/StepVehicleDocuments";
import type { RideRentalFormValues } from "./ride-rental/types";

const TOTAL_STEPS = 11;

const STEPS = [
  {
    label: "What kind of rental owner are you?",
    desc: "Your type shapes your profile & compliance requirements",
  },
  {
    label: "Owner & company profile",
    desc: "Shown publicly on your rental listing page",
  },
  {
    label: "Service area & regions",
    desc: "Where renters can pick up and use your vehicles",
  },
  {
    label: "Add your vehicles",
    desc: "Add 1 or more vehicles. Manage your full fleet here.",
  },
  { label: "Vehicle details", desc: "Add all specifications for this vehicle" },
  { label: "Vehicle documents", desc: "RC, insurance, PUC, commercial permit" },
  {
    label: "Owner identity & business documents",
    desc: "Unlocks Verified Owner badge and higher search ranking",
  },
  {
    label: "Pricing & rental rules",
    desc: "Set rates, km limits, deposit & usage conditions",
  },
  { label: "Availability calendar", desc: "Set open and blocked dates" },
  {
    label: "Cancellation & rental policies",
    desc: "Shown to renters before they confirm a booking",
  },
  {
    label: "Review & go live",
    desc: "Preview your listing before submitting for approval",
  },
];

function StepNavigator() {
  const { currentStep, totalSteps, goNext, goBack, isSubmitting } = useRRForm();
  const step = STEPS[currentStep - 1];
  const isFirst = currentStep === 1;
  const isLast = currentStep === totalSteps;

  return (
    <>
      <SafeAreaView style={{ flex: 1, backgroundColor: BURNT }} edges={["top", "bottom"]}>
        <StatusBar style="light" backgroundColor={BURNT} />

        <View
          style={{
            backgroundColor: BURNT,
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
            {/* 11 progress segments */}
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
                          ? BURNT_ACCENT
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
              color: BURNT_ACCENT,
              letterSpacing: 0.8,
              textTransform: "uppercase",
              marginBottom: 5,
            }}
          >
            Rental Onboarding · Step {currentStep} of {totalSteps}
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
            {step.desc}
          </Text>
        </View>

        {/* ── Step body + Footer (keyboard-aware) ── */}
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          keyboardVerticalOffset={0}
        >
          {/* ── Step body ── */}
          <View style={{ flex: 1, backgroundColor: "#FDF0E8" }}>
            {currentStep === 1 && <StepOwnerTypeId />}
            {currentStep === 2 && <StepOwnerProfile />}
            {currentStep === 3 && <StepServiceArea />}
            {currentStep === 4 && <StepFleetManager />}
            {currentStep === 5 && <StepVehicleDetails />}
            {currentStep === 6 && <StepVehicleDocuments />}
            {currentStep === 7 && <StepOwnerDocuments />}
            {currentStep === 8 && <StepPricingRules />}
            {currentStep === 9 && <StepAvailabilityCalendar />}
            {currentStep === 10 && <StepCancellationPolicy />}
            {currentStep === 11 && <StepReviewSubmit />}
          </View>

          {/* ── Footer nav ── */}
          <SafeAreaView
            edges={["bottom"]}
            style={{
              backgroundColor: "#fff",
              borderTopWidth: 1,
              borderTopColor: "#DDD7CE",
              paddingHorizontal: 16,
              paddingTop: 12,
            }}
          >
            {isLast ? (
              <View style={{ gap: 8 }}>
                <TouchableOpacity
                  onPress={goNext}
                  disabled={isSubmitting}
                  style={{
                    height: 52,
                    borderRadius: 38,
                    backgroundColor: isSubmitting ? "#C47E2A" : BURNT_MID,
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
                    borderColor: "#DDD7CE",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Text
                    style={{ color: "#5A5550", fontWeight: "600", fontSize: 14 }}
                  >
                    Save as Draft
                  </Text>
                </TouchableOpacity>
              </View>
            ) : isFirst ? (
              <TouchableOpacity
                onPress={goNext}
                style={{
                  height: 52,
                  borderRadius: 38,
                  backgroundColor: BURNT_MID,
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
                    borderColor: "#DDD7CE",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Text
                    style={{ color: "#5A5550", fontWeight: "700", fontSize: 14 }}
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
                    backgroundColor: isSubmitting ? "#C47E2A" : BURNT_MID,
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

export default function AddRideRentalScreen() {
  const router = useRouter();

  const handleSubmit = async (values: RideRentalFormValues) => {
    console.log("✅ Ride rental operator submitted:", values);
    // await api.createRideRentalListing(values);
    router.back();
  };

  return (
    <RideRentalFormProvider
      totalSteps={TOTAL_STEPS}
      onSubmit={handleSubmit}
      onBack={() => router.back()}
    >
      <StepNavigator />
    </RideRentalFormProvider>
  );
}
