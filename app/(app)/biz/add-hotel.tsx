import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { KeyboardAvoidingView, Platform, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ListingFormProvider, useListingForm } from "./form/ListingFormik";
import StepAccommodationUnits from "./steps/StepAccommodationUnits";
import StepRoomType from "./steps/StepAddRoomType";
import StepCancellationPolicy from "./steps/StepCancellationPolicy";
import StepContactDetails from "./steps/StepContactDetails";
import StepDormBedConfig from "./steps/StepDormBedConfig";
import StepFinanceLegal from "./steps/StepFinanceLegal";
import StepGuestPreferences from "./steps/StepGuestPreferences";
import StepHostelPolicies from "./steps/StepHostelPolicies";
import StepPhotosMedia from "./steps/StepPhotoMedia";
import StepPricingAvailability from "./steps/StepPricingAvailability";
import StepPropertyDetails from "./steps/StepPropertyDetails";
import StepReviewPublish from "./steps/StepReviewPublish";
import StepWhatAreYouListing from "./steps/StepWhatAreYouListing";
import type { ListingFormValues } from "./types";

// Hotel: 10 steps | Hostel: 12 steps (adds 5: AccomUnits, 5A: DormBedConfig, 8H: HostelPolicies)
const HOTEL_STEPS = [
  {
    label: "What are you listing?",
    description: "Choose your property type to get started",
  },
  {
    label: "Property Details",
    description: "Tell guests what makes your place special",
  },
  {
    label: "Contact Details",
    description: "How guests & our team will reach you",
  },
  {
    label: "Photos & Media",
    description: "Properties with 15+ photos get 3× more bookings",
  },
  {
    label: "Add Room Type",
    description: "Define each room category available at your property",
  },
  {
    label: "Pricing & Availability",
    description: "Set rates, discounts & booking rules",
  },
  {
    label: "Cancellation Policy",
    description: "Shown to guests before booking",
  },
  {
    label: "Guest Preferences",
    description: "Define who can book and what IDs are expected",
  },
  {
    label: "Financial & Legal",
    description: "Required for Verified ✓ badge & payouts",
  },
  { label: "Review & Publish", description: "Final review before going live" },
];

const HOSTEL_STEPS = [
  {
    label: "What are you listing?",
    description: "Choose your property type to get started",
  },
  {
    label: "Property Details",
    description: "Tell guests what makes your hostel unique",
  },
  {
    label: "Contact Details",
    description: "How guests & our team will reach you",
  },
  {
    label: "Photos & Media",
    description: "Show dorms, lounge, kitchen & bathrooms",
  },
  {
    label: "Accommodation Units",
    description: "Add dormitories & private rooms",
  },
  {
    label: "Dorm / Bed Config",
    description: "Configure beds, gender policy & per-bed amenities",
  },
  {
    label: "Pricing & Availability",
    description: "Set per-bed & per-room rates & discounts",
  },
  {
    label: "Cancellation Policy",
    description: "Shown to guests before booking",
  },
  {
    label: "Hostel House Rules",
    description: "Curfew, kitchen, lockers & guest conduct",
  },
  {
    label: "Guest Preferences",
    description: "Define who can book and what IDs are expected",
  },
  {
    label: "Financial & Legal",
    description: "Required for Verified ✓ badge & payouts",
  },
  { label: "Review & Publish", description: "Final review before going live" },
];

// ── Inner navigator — has access to form context ──────────────

function StepNavigator() {
  const { currentStep, totalSteps, goNext, goBack, isSubmitting, values } =
    useListingForm();

  const isHostel = values.propertyType === "Hostel";
  const STEPS = isHostel ? HOSTEL_STEPS : HOTEL_STEPS;
  const step = STEPS[currentStep - 1];
  const isFirstStep = currentStep === 1;
  const isLastStep = currentStep === totalSteps;

  const accentAmber = "#E8A04A";
  const accentTeal = "#0A6B6E";
  const accent = isHostel ? accentTeal : accentAmber;
  const accentLight = isHostel
    ? "rgba(10,107,110,0.15)"
    : "rgba(232,160,74,0.15)";
  const progressFilled = isHostel ? "#0A6B6E" : "#f97316";
  const headerBg = isHostel ? "#0A4B4E" : "#1e293b";

  return (
    <>
      <SafeAreaView
        className="flex-1"
        style={{ backgroundColor: headerBg }}
        edges={["top", "bottom"]}
      >
        <StatusBar style="light" backgroundColor={headerBg} />

        <View
          className="px-[20px] pt-[10px] pb-[20px]"
          style={{ backgroundColor: headerBg }}
        >
          <View className="flex-row items-center gap-[12px] mb-[14px]">
            <TouchableOpacity
              onPress={goBack}
              className="w-[32px] h-[32px] rounded-full items-center justify-center"
              style={{ backgroundColor: "rgba(255,255,255,0.15)" }}
            >
              <Feather name="chevron-left" size={18} color="#ffffff" />
            </TouchableOpacity>

            {/* Progress bar */}
            <View className="flex-1 flex-row gap-[4px]">
              {Array.from({ length: totalSteps }).map((_, i) => (
                <View
                  key={i}
                  className="flex-1 h-[3px] rounded-full"
                  style={{
                    backgroundColor:
                      i < currentStep
                        ? progressFilled
                        : "rgba(255,255,255,0.25)",
                  }}
                />
              ))}
            </View>
          </View>

          <Text
            className="text-[12px] font-bold uppercase tracking-widest mb-[6px]"
            style={{ color: isHostel ? "#4DD0D3" : "#f97316" }}
          >
            {isHostel ? "🛏 Hostel Listing" : "🏨 Hotel Listing"} · Step{" "}
            {currentStep} of {totalSteps}
          </Text>
          <Text className="text-white text-[24px] font-extrabold leading-[30px]">
            {step?.label ?? ""}
          </Text>
          <Text className="text-slate-400 text-[13px] mt-[4px]">
            {step?.description ?? ""}
          </Text>
        </View>

        {/* ── Step Body + Footer (keyboard-aware) ── */}
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          keyboardVerticalOffset={0}
        >
          <View className="flex-1 bg-slate-50">
            {/* Shared steps — same for both hotel & hostel */}
            {currentStep === 1 && <StepWhatAreYouListing />}
            {currentStep === 2 && <StepPropertyDetails />}
            {currentStep === 3 && <StepContactDetails />}
            {currentStep === 4 && <StepPhotosMedia />}

            {/* Hotel step 5: rooms */}
            {!isHostel && currentStep === 5 && <StepRoomType />}
            {/* Hotel step 6: pricing */}
            {!isHostel && currentStep === 6 && <StepPricingAvailability />}
            {/* Hotel step 7: cancellation */}
            {!isHostel && currentStep === 7 && <StepCancellationPolicy />}
            {/* Hotel step 8: guest prefs */}
            {!isHostel && currentStep === 8 && <StepGuestPreferences />}
            {/* Hotel step 9: finance */}
            {!isHostel && currentStep === 9 && <StepFinanceLegal />}

            {/* Hostel step 5: accommodation units */}
            {isHostel && currentStep === 5 && <StepAccommodationUnits />}
            {/* Hostel step 6: dorm bed config (Step 5A) */}
            {isHostel && currentStep === 6 && <StepDormBedConfig />}
            {/* Hostel step 7: pricing */}
            {isHostel && currentStep === 7 && <StepPricingAvailability />}
            {/* Hostel step 8: cancellation */}
            {isHostel && currentStep === 8 && <StepCancellationPolicy />}
            {/* Hostel step 9: hostel house rules */}
            {isHostel && currentStep === 9 && <StepHostelPolicies />}
            {/* Hostel step 10: guest prefs */}
            {isHostel && currentStep === 10 && <StepGuestPreferences />}
            {/* Hostel step 11: finance */}
            {isHostel && currentStep === 11 && <StepFinanceLegal />}
            {/* Hostel step 12: review & publish */}
            {isHostel && currentStep === 12 && <StepReviewPublish />}

            {/* Hotel step 10: review & publish */}
            {!isHostel && currentStep === 10 && <StepReviewPublish />}
          </View>

          {/* ── Footer ── */}
          <SafeAreaView
            edges={["bottom"]}
            className="bg-white border-t border-slate-200 px-[16px] pt-[12px]"
          >
            {isFirstStep ? (
              <TouchableOpacity
                onPress={goNext}
                className="h-[52px] rounded-[38px] items-center justify-center"
                style={{ backgroundColor: accent }}
              >
                <Text className="text-white font-bold text-[16px]">
                  Get Started →
                </Text>
              </TouchableOpacity>
            ) : (
              <View className="flex-row gap-[12px]">
                <TouchableOpacity
                  onPress={goBack}
                  className="flex-1 h-[52px] rounded-[38px] border border-slate-300 items-center justify-center"
                >
                  <Text className="text-slate-600 font-bold text-[15px]">
                    Back
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={goNext}
                  disabled={isSubmitting}
                  className="flex-1 h-[52px] rounded-[38px] items-center justify-center"
                  style={{ backgroundColor: isSubmitting ? "#cbd5e1" : accent }}
                >
                  <Text className="text-white font-bold text-[15px]">
                    {isSubmitting
                      ? "Publishing..."
                      : isLastStep
                        ? "Publish 🎉"
                        : "Save & Next"}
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

// ── Root — provides Formik context & dynamic step count ───────

export default function AddHotelScreen() {
  const router = useRouter();

  return (
    <ListingFormProvider
      // We start with Hotel (10 steps). The Navigator reads values.propertyType
      // to decide which components to show. After step 1 selects Hostel,
      // the inner navigator shows 12 hostel steps. We pass 12 as max; the
      // provider only submits when currentStep === totalSteps which is
      // handled dynamically inside goNext via the computed step count.
      totalSteps={12}
      onSubmit={async (values: ListingFormValues) => {
        console.log("✅ Listing submitted:", values);
        router.back();
      }}
      onBack={() => router.back()}
    >
      <StepNavigatorWrapper />
    </ListingFormProvider>
  );
}

// Wrapper to read propertyType before rendering navigator so totalSteps is correct
function StepNavigatorWrapper() {
  const { values, currentStep, goNext, goBack, isSubmitting } =
    useListingForm();
  const isHostel = values.propertyType === "Hostel";
  const computedTotal = isHostel ? HOSTEL_STEPS.length : HOTEL_STEPS.length;

  return <StepNavigator />;
}
