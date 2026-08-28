import { WizardChrome } from "@/components/ui/WizardChrome";
import { useRouter } from "expo-router";
import { useState } from "react";
import { Alert } from "react-native";
import { useCreateDraftMutation } from "@/store/apiSlice";
import { useSubmitListing } from "./form/useSubmitListing";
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
  const { currentStep, totalSteps, goNext, goBack, isSubmitting, values,
    errors,
  } = useRRForm();
  const [createDraft] = useCreateDraftMutation();
  const [savingDraft, setSavingDraft] = useState(false);

  const saveDraft = async () => {
    if (savingDraft) return;
    setSavingDraft(true);
    try {
      await createDraft({
        listingType: "ride_rental",
        formData: {
          ...values,
          title: values.brandName || values.legalName,
          city: values.city,
          state: values.state,
        },
        currentStep,
      }).unwrap();
      Alert.alert("Draft Saved", "You can resume this listing anytime from your drafts.");
    } catch (err: any) {
      Alert.alert("Could not save draft", err?.data?.message ?? "Please try again.");
    } finally {
      setSavingDraft(false);
    }
  };
  return (
    <WizardChrome
      kind="Rental Onboarding"
      steps={STEPS}
      currentStep={currentStep}
      totalSteps={totalSteps}
      goNext={goNext}
      goBack={goBack}
      errors={errors}
      isSubmitting={isSubmitting}
      onSaveDraft={saveDraft}
      savingDraft={savingDraft}
    >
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
    </WizardChrome>
  );
}

export default function AddRideRentalScreen() {
  const router = useRouter();
  const submitListing = useSubmitListing("ride_rental");

  const handleSubmit = async (values: RideRentalFormValues) => {
    const fleetPhotos = [
      ...(values.fleet ?? []).flatMap((v) => v.photos ?? []),
      ...(values.vehicleDetails?.photos ?? []),
    ];
    await submitListing({
      formData: {
        ...values,
        title: values.brandName || values.legalName,
        city: values.city,
        state: values.state,
      },
      photos: fleetPhotos.length
        ? fleetPhotos
        : values.profilePhoto
          ? [values.profilePhoto]
          : [],
      currentStep: TOTAL_STEPS,
      onDone: () => router.back(),
    });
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
