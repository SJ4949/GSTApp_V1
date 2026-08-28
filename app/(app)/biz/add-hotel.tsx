import { WizardChrome } from "@/components/ui/WizardChrome";
import { useRouter } from "expo-router";
import { ListingFormProvider, useListingForm } from "./form/ListingFormik";
import { useSubmitListing } from "./form/useSubmitListing";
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
  const { currentStep, totalSteps, goNext, goBack, isSubmitting, values,
    errors,
  } =
    useListingForm();

  const isHostel = values.propertyType === "Hostel";
  const STEPS = isHostel ? HOSTEL_STEPS : HOTEL_STEPS;

  return (
    <WizardChrome
      kind={isHostel ? "Hostel Listing" : "Hotel Listing"}
      steps={STEPS}
      currentStep={currentStep}
      totalSteps={totalSteps}
      goNext={goNext}
      goBack={goBack}
      errors={errors}
      isSubmitting={isSubmitting}
      submitLabel="Publish Listing"
    >
      {/* Shared steps — same for both hotel & hostel */}
      {currentStep === 1 && <StepWhatAreYouListing />}
      {currentStep === 2 && <StepPropertyDetails />}
      {currentStep === 3 && <StepContactDetails />}
      {currentStep === 4 && <StepPhotosMedia />}

      {/* Hotel steps 5–10 */}
      {!isHostel && currentStep === 5 && <StepRoomType />}
      {!isHostel && currentStep === 6 && <StepPricingAvailability />}
      {!isHostel && currentStep === 7 && <StepCancellationPolicy />}
      {!isHostel && currentStep === 8 && <StepGuestPreferences />}
      {!isHostel && currentStep === 9 && <StepFinanceLegal />}
      {!isHostel && currentStep === 10 && <StepReviewPublish />}

      {/* Hostel steps 5–12 */}
      {isHostel && currentStep === 5 && <StepAccommodationUnits />}
      {isHostel && currentStep === 6 && <StepDormBedConfig />}
      {isHostel && currentStep === 7 && <StepPricingAvailability />}
      {isHostel && currentStep === 8 && <StepCancellationPolicy />}
      {isHostel && currentStep === 9 && <StepHostelPolicies />}
      {isHostel && currentStep === 10 && <StepGuestPreferences />}
      {isHostel && currentStep === 11 && <StepFinanceLegal />}
      {isHostel && currentStep === 12 && <StepReviewPublish />}
    </WizardChrome>
  );
}

// ── Root — provides Formik context & dynamic step count ───────

export default function AddHotelScreen() {
  const router = useRouter();
  // Canonical type is always "hotel"; propertyType in formData distinguishes hostels.
  const submitListing = useSubmitListing("hotel");

  const handleSubmit = async (values: ListingFormValues) => {
    const isHostel = values.propertyType === "Hostel";
    await submitListing({
      formData: values,
      photos: Object.values(values.photos ?? {}).flat() as any[],
      currentStep: isHostel ? 12 : 10,
      onDone: () => router.back(),
    });
  };

  return (
    <ListingFormProvider
      totalSteps={12}
      onSubmit={handleSubmit}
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
